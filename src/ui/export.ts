import type { Cell, Row, Sheet } from "write-excel-file/universal";
import {
  effectiveControl, evidenceOf, findingLevel, findingStep, findingType, isFinished, readyForQa, reportCanIssue, reportConclusion, requestedEvidence, sampleMinimum, visibleProfile, articleKey, type Control, type ControlView, type LogEntry, type Stamp, type StatusGroup, type Verdict,
} from "@/audit-engine";
import { auditLog, type AuditData } from "./store";
import { DECISION_TONE, EVIDENCE_WORD, FINDING_TONE, formatTime, LEVEL_TONE, STATUS_TONE, VERDICT_TONE, type Tone } from "./words";

/** Text and fill per tone, read from the design tokens. */
export type Palette = Record<Tone | "header", { text: string; fill: string }>;

type Column = [title: string, width: number];
const STATUSES = Object.keys(STATUS_TONE) as StatusGroup[];
const VERDICTS = Object.keys(VERDICT_TONE) as Verdict[];
const JAKARTA = 7 * 3_600_000;

/** Excel refuses files with control characters, which pasted text can hold. Always written as text, so it never runs as a formula. */
const text = (value: string): Cell => (value ? { value: value.replace(/[^\P{Cc}\n\t]/gu, "").slice(0, 32_000), type: String, wrap: true, alignVertical: "top" } : null);
const number = (value: number | null): Cell => (value === null ? null : { value, type: Number, align: "right", alignVertical: "top" });
const day = (iso: string): Cell => (iso ? { value: new Date(iso), type: Date, format: "dd/mm/yyyy", align: "left", alignVertical: "top" } : null);
/** Excel has no time zones, so the cell holds the Jakarta clock time. */
const moment = (s: Stamp | null | undefined): Cell =>
  s ? { value: new Date(new Date(s.at).getTime() + JAKARTA), type: Date, format: "dd/mm/yyyy hh:mm", align: "left", alignVertical: "top" } : null;

/** The working paper as it stands now: summary, checklist, full details, documents, profile, findings, QA and release, and the history. */
export function checklistSheets({ audit, library, ctx, views }: AuditData, exported: Stamp, palette: Palette, history: LogEntry[] = []): Sheet<Blob>[] {
  const tone = (value: string, t: Tone): Cell => (value ? { value, type: String, wrap: true, alignVertical: "top", fontWeight: "bold", textColor: palette[t].text, backgroundColor: palette[t].fill } : null);
  const head = (title: string): Cell => ({ value: title, type: String, fontWeight: "bold", wrap: true, alignVertical: "center", textColor: palette.header.text, backgroundColor: palette.header.fill });
  const bold = (value: string, fontSize?: number): Cell => ({ value, type: String, fontWeight: "bold", alignVertical: "top", ...(fontSize && { fontSize }) });
  const table = (sheet: string, columns: Column[], rows: Row[], stickyColumnsCount: number): Sheet<Blob> => ({
    sheet, data: [columns.map(([title]) => head(title)), ...rows], columns: columns.map(([, width]) => ({ width })),
    stickyRowsCount: 1, stickyColumnsCount, orientation: "landscape",
    ...(rows.length && { autoFilter: { from: { row: 1, column: 1 }, to: { row: rows.length + 1, column: columns.length } } }),
  });

  const names = new Map(library.evidence.map((e) => [e.code, e.name]));
  const session = (c: Control) => library.sessions.find((s) => s.id === c.session)!.name;
  const codes = requestedEvidence(views.map((v) => v.control));
  const count = (test: (v: ControlView) => boolean, list = views) => list.filter(test).length;
  const removed = library.controls.filter((c) => audit.leadScope[c.id]?.decision === "out").map((c) => effectiveControl(library, audit.profile, c));
  const p = audit.profile;

  const facts: [string, string][] = [
    ["Audit", p.nama ?? ""], ["Jenis audit", p.jenis ?? ""], ["Peran SNAP", p.peran ?? ""], ["Periode audit", [p.awal, p.akhir].filter(Boolean).join(" sampai ")],
    ["Lead Auditor", p.lead ?? ""], ["Auditor", [p.aud1, p.aud2, p.aud3].filter(Boolean).join(", ")], ["QA independen", p.qa ?? ""],
    ["Diekspor", `${formatTime(exported.at)} WIB oleh ${exported.by}`], ["Versi pustaka", audit.libraryVersion],
    ["Catatan cakupan Lead", audit.gapsNote ?? ""],
  ];
  const summary: Row[] = [
    [bold("Kertas Kerja Audit", 14)],
    [text("Dokumen kerja internal. Jangan dikirim ke klien.")],
    [text("Isi file ini adalah keadaan saat diekspor dan tidak berubah saat aplikasi berubah.")],
    [],
    ...facts.filter(([, value]) => value).map(([name, value]): Row => [bold(name), text(value)]),
    [],
    [head("Kemajuan"), head("Jumlah")],
    [text("Kontrol dalam lingkup"), number(views.length)],
    [text("Selesai dikerjakan"), number(count((v) => isFinished(v.group)))],
    [text("Bukti diterima"), text(`${codes.filter((c) => EVIDENCE_WORD[evidenceOf(ctx.evidence, c).status].word === "Diterima").length} dari ${codes.length}`)],
    [],
    [head("Status"), head("Jumlah")],
    ...STATUSES.map((s): Row => [tone(s, STATUS_TONE[s]), number(s === "Di luar lingkup" ? removed.length : count((v) => v.group === s))]),
    [],
    [head("Putusan"), head("Jumlah")],
    ...VERDICTS.map((x): Row => [tone(x, VERDICT_TONE[x]), number(count((v) => v.work.verdict === x))]),
    [text("Belum ada putusan"), number(count((v) => !v.work.verdict))],
    [],
    [head("Sesi"), head("Selesai"), head("Jumlah")],
    ...library.sessions.map((s): Row => {
      const list = views.filter((v) => v.control.session === s.id);
      return [text(s.name), number(count((v) => isFinished(v.group), list)), number(list.length)];
    }),
  ];

  const checklist = table("Daftar Periksa", [
    ["Kode", 8], ["Sesi", 22], ["Kontrol", 48], ["Pasal", 40], ["Label", 13], ["Status", 18], ["Langkah Berikutnya", 38], ["Putusan", 18], ["Bukti Diterima", 10], ["Bukti Diperlukan", 11], ["Dikirim ke Lead", 17], ["Disetujui Oleh", 18], ["Tanggal Disetujui", 17],
  ], [
    ...views.map(({ control: c, work: w, status, group, sahCount }): Row => [
      bold(c.id), text(session(c)), text(c.title), text(c.legal_basis), text(c.label), tone(group, STATUS_TONE[group]), text(group === "Lengkap" ? "" : status.message),
      w.verdict ? tone(w.verdict, VERDICT_TONE[w.verdict]) : null, number(sahCount), number(c.evidence.length), moment(w.sent), text(w.approval?.by ?? ""), moment(w.approval),
    ]),
    ...removed.map((c): Row => [
      bold(c.id), text(session(c)), text(c.title), text(c.legal_basis), text(c.label), tone("Di luar lingkup", STATUS_TONE["Di luar lingkup"]), text(`Alasan Lead: ${audit.leadScope[c.id].reason}`),
      null, null, null, null, null, null,
    ]),
  ], 1);

  const details = table("Detail Kontrol", [
    ["Kode", 8], ["Kontrol", 36], ["Status", 18], ["Pasal", 32], ["Aturan", 48], ["Memenuhi Jika", 38], ["Tidak Memenuhi Jika", 38], ["Status Pasal", 26],
    ["Bukti", 46], ["Uji Desain", 38], ["Hasil Desain", 14], ["Uji Pelaksanaan", 38], ["Hasil Pelaksanaan", 18],
    ["Frekuensi Sampel", 16], ["Risiko", 24], ["Minimum Sampel", 10], ["Populasi", 10], ["Populasi Lengkap", 10], ["Diuji", 8], ["Gagal", 8], ["Cara Memilih", 24], ["ID Item", 28],
    ["Fakta", 60], ["Putusan", 18], ["Batasan atau Alasan", 36], ["Draf Temuan", 44], ["Catatan Pengembalian Lead", 36], ["Pertanyaan untuk Lead", 36], ["Jawaban Lead", 36],
  ], views.map(({ control: c, work: w, group }): Row => {
    const validation = ctx.validations[articleKey(library, audit.profile, c)];
    const high = audit.highRisk[c.id];
    const f = audit.findings[c.id];
    const sampled = !!c.sample_frequency;
    return [
      bold(c.id), text(c.title), tone(group, STATUS_TONE[group]), text(c.legal_basis), text(c.rule_summary), text(c.pass_if), text(c.fail_if),
      text(`${c.article_status}. ${validation ? `Divalidasi ${validation.by}${validation.demo ? " (demo)" : ""}.` : "Belum divalidasi Lead."}`),
      text(c.evidence.map((e) => `${e} ${names.get(e)} (${EVIDENCE_WORD[evidenceOf(ctx.evidence, e).status].word})`).join("\n")),
      text(c.test_design), text(w.design), text(c.test_operation), text(w.operation),
      text(c.sample_frequency ?? ""), text(high ? `Tinggi: ${high.reason}` : sampled ? "Normal" : ""),
      number(c.sample_frequency ? sampleMinimum(library, c.sample_frequency, !!high, w.sample.population) : null),
      number(w.sample.population), text(sampled && w.sample.population !== null ? (w.sample.populationComplete ? "Ya" : "Belum") : ""), number(w.sample.tested), number(w.sample.failed), text(w.sample.method), text(w.sample.items),
      text(w.facts), w.verdict ? tone(w.verdict, VERDICT_TONE[w.verdict]) : null, text(w.reason), text(f ? `${findingType(c.label)}: ${f.condition || w.facts}` : ""),
      text(w.returned?.note ?? ""), text(w.question?.text ?? ""), text(w.question?.answer ?? ""),
    ];
  }), 2);

  const documents = table("Bukti", [
    ["Kode", 10], ["Dokumen", 56], ["Status", 22], ["Tautan", 46], ["Batas", 13], ["Diminta", 17], ["Dicek Oleh", 18], ["Tanggal Dicek", 17], ["Catatan", 40], ["Dipakai di Kontrol", 28],
  ], codes.map((code): Row => {
    const e = evidenceOf(ctx.evidence, code);
    const { word, tone: t } = EVIDENCE_WORD[e.status];
    return [
      bold(code), text(names.get(code)!), tone(word, t), text(e.link), day(e.due), moment(e.requested), text(e.checked?.by ?? ""), moment(e.checked), text(e.note),
      text(views.filter((v) => v.control.evidence.includes(code)).map((v) => v.control.id).join(", ")),
    ];
  }), 2);

  const profile = table("Profil", [["Bagian", 32], ["Pertanyaan", 56], ["Jawaban", 60]],
    visibleProfile(library, p).questions.map((q): Row => [text(q.section), text(q.question), text(p[q.key] ?? "")]), 0);

  const findings = table("Temuan", [
    ["Kode", 8], ["Kontrol", 36], ["Jenis", 22], ["Pasal", 32], ["Kondisi", 48], ["Penyebab", 36], ["Dampak", 36], ["Rekomendasi", 40], ["Bukti", 20], ["Kemungkinan", 13], ["Skor Dampak", 10], ["Tingkat", 11], ["Alasan Skor", 32],
    ["Tahap", 16], ["Dirilis Oleh", 18], ["Tanggal Dirilis", 17], ["Tanggapan Klien", 40], ["Belum Ada per Tanggal", 14], ["PIC", 18], ["Target", 13], ["Status", 18], ["Bukti Perbaikan", 40], ["Verifikator", 18],
  ], views.filter((v) => audit.findings[v.control.id]).map(({ control: c }): Row => {
    const f = audit.findings[c.id];
    const level = findingLevel(f);
    return [
      bold(c.id), text(c.title), text(findingType(c.label)), text(c.legal_basis), text(f.condition), text(f.cause), text(f.impact), text(f.recommendation), text(f.evidence), number(f.likelihood), number(f.impactScore), level ? tone(level, LEVEL_TONE[level]) : null, text(f.scoreReason),
      text(findingStep(f)), text(f.released?.by ?? ""), moment(f.released), text(f.clientResponse), day(f.noResponseAsOf), text(f.pic), day(f.target), tone(f.status, FINDING_TONE[f.status]), text(f.repairEvidence), text(f.verifier),
    ];
  }), 2);

  const { issued, ruling } = audit.release;
  const conclusion = issued ? { answer: issued.conclusion, reasons: issued.reasons } : reportConclusion(ctx, audit);
  const decisions: [string, { answer: string; reasons: string[] }][] = [["Siap untuk QA", readyForQa(ctx, audit)], ["Laporan boleh terbit", reportCanIssue(ctx, audit)], ["Kesimpulan positif", conclusion]];
  const approvals: [string, Stamp | null | undefined][] = [["Lead", audit.release.lead], ["QA", audit.release.qa], ["Penandatangan", audit.release.signatory], ["Laporan terbit", issued]];
  const release: Sheet<Blob> = {
    sheet: "QA dan Rilis", showGridLines: false, columns: [{ width: 8 }, { width: 56 }, { width: 20 }, { width: 48 }, { width: 20 }, { width: 17 }],
    data: [
      [null, head("Keputusan"), head("Jawaban"), head("Alasan")],
      ...decisions.map(([name, d]): Row => [null, bold(name), tone(d.answer, DECISION_TONE[d.answer] ?? "neutral"), text(d.reasons.join("\n"))]),
      ...(ruling ? [[null, bold("Putusan Lead"), text(ruling.answer), text(ruling.reason), text(ruling.by), moment(ruling)] as Row] : []),
      [],
      [head("No"), head("Pemeriksaan QA"), head("Hasil"), head("Alasan"), head("Dicek Oleh"), head("Tanggal")],
      ...library.qa_checks.map((c): Row => {
        const a = audit.qa[c.no];
        return [number(c.no), text(c.check), text(!a ? "Belum dicek" : a.stale ? `Cek ulang (sebelumnya ${a.result})` : a.result), text(a?.reason ?? ""), text(a?.checked?.by ?? ""), moment(a?.checked)];
      }),
      [],
      [null, head("Persetujuan"), head("Status"), null, head("Oleh"), head("Tanggal")],
      ...approvals.map(([name, s]): Row => [null, bold(name), text(s ? "Sudah" : "Belum"), null, text(s?.by ?? ""), moment(s)]),
      [],
      [null, text("Hasil audit tidak menjamin penerimaan oleh regulator.")],
    ],
  };

  const changes = table("Riwayat", [["Waktu", 17], ["Oleh", 18], ["Peran", 14], ["Kontrol", 9], ["Perubahan", 34], ["Rincian", 80]],
    [...history].sort((a, b) => a.at.localeCompare(b.at)).map((e): Row => [moment(e), text(e.by), text(e.role), text(e.controlId), text(e.action), text(e.detail)]), 0);

  return [{ sheet: "Ringkasan", data: summary, columns: [{ width: 28 }, { width: 48 }, { width: 12 }], showGridLines: false }, checklist, details, documents, profile, findings, release, changes];
}

export const exportName = (name: string, at: string) =>
  `Kertas Kerja ${(name || "Audit").replace(/[^\p{L}\p{N} ._-]+/gu, "").trim().slice(0, 80)} ${new Date(new Date(at).getTime() + JAKARTA).toISOString().slice(0, 10)}.xlsx`;

/** The build shortens colours such as fff. Excel needs all six digits. */
export const fullHex = (colour: string) => colour.trim().replace(/^#(.)(.)(.)$/, "#$1$1$2$2$3$3");

function readPalette(): Palette {
  const css = getComputedStyle(document.documentElement);
  const token = (name: string) => fullHex(css.getPropertyValue(`--${name}`));
  const soft = (name: string) => ({ text: token(name), fill: token(`${name}-soft`) });
  return {
    neutral: { text: token("ink-muted"), fill: token("canvas") }, info: { text: token("primary-hover"), fill: token("primary-soft") }, header: { text: token("on-primary"), fill: token("primary-deep") },
    success: soft("success"), warning: soft("warning"), danger: soft("danger"), violet: soft("violet"), orange: soft("orange"), teal: soft("teal"),
  };
}

/** Builds the file in the browser and downloads it. Nothing is sent anywhere. The Excel writer loads only when needed. */
export async function downloadChecklist(data: AuditData, by: string): Promise<string | null> {
  try {
    const { default: write } = await import("write-excel-file/universal");
    const exported = { by, at: new Date().toISOString() };
    const blob = await write(checklistSheets(data, exported, readPalette(), await auditLog(data.audit.id)), { fontFamily: "Arial", fontSize: 10 }).toBlob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = exportName(data.audit.profile.nama ?? "", exported.at);
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
    return null;
  } catch (error) {
    console.error(error);
    return "File Excel gagal dibuat. Coba lagi.";
  }
}
