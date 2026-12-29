"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  articleKey, can, evidenceOf, FACTS_TEMPLATE, findingStep, isLinked, missingItems, profileProblems, sampleMinimum, sampleProblems, verdictConflict, visibleProfile,
  type Action, type ControlView, type LogEntry, type Role, type Verdict, type WorkPatch,
} from "@/audit-engine";
import help from "../../data/help-draft.json";
import drafts from "../../data/samples-draft.json";
import { EvidenceRow } from "./evidence-row";
import { AutoField, Badge, Choices, NoteForm, Step, useSteps } from "./parts";
import { termsIn } from "./terms";
import { dispatch, history, type AuditData } from "./store";
import { formatTime, LABEL_TONE, STATUS_TONE } from "./words";

const DRAFTS = drafts.samples as Record<string, Record<string, string>>;

const READ_ONLY: Partial<Record<Role, string>> = {
  Lead: "Anda melihat sebagai Lead. Jawaban diisi konsultan atau junior. Lead memvalidasi pasal, lalu menyetujui atau mengembalikan kontrol.",
  QA: "Anda melihat sebagai QA. Isi kontrol tidak bisa diubah. Hasil pemeriksaan dicatat di halaman QA dan Rilis.",
  Admin: "Anda melihat sebagai Admin. Isi kontrol tidak bisa diubah.",
  Penandatangan: "Anda melihat sebagai Penandatangan. Isi kontrol tidak bisa diubah.",
};

interface PanelProps {
  data: AuditData;
  view: ControlView;
  role: Role;
  hideVerdict: boolean;
  onStep: (direction: 1 | -1) => void;
  /** Called after the control has been passed on. */
  onDone: () => void;
  onClose?: () => void;
  onFinding: () => void;
}

export function ControlPanel({ data, view, role, hideVerdict, onStep, onDone, onClose, onFinding }: PanelProps) {
  const { audit, ctx, library } = data;
  const { control, work, status, group } = view;
  const id = control.id;
  const [error, setError] = useState<string | null>(null);
  const [helping, setHelping] = useState(false);
  const title = useRef<HTMLHeadingElement>(null);

  const run = useCallback(async (action: Action) => {
    const message = await dispatch(role, action);
    setError(message);
    return message;
  }, [role]);
  /** For forms that show the error themselves. */
  const submit = useCallback((action: Action) => dispatch(role, action), [role]);

  const problem = profileProblems(library, audit)[0];
  const tester = role === "Konsultan" || role === "Junior";
  const issued = !!audit.release.issued;
  const editable = !problem && tester && !issued;
  const missing = missingItems(ctx, audit, control);
  const waiting = group === "Menunggu Lead" || group === "Lengkap";
  const canSend = editable && !missing.length && !waiting;

  const pass = useCallback(async () => {
    const message = await run({ type: "send", auditId: audit.id, controlId: id });
    if (message) return;
    onDone();
    title.current?.focus();
  }, [run, audit.id, id, onDone]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Enter" && (e.ctrlKey || e.metaKey) && canSend) {
        e.preventDefault();
        void pass();
      } else if (e.altKey && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
        e.preventDefault();
        onStep(e.key === "ArrowDown" ? 1 : -1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [canSend, pass, onStep]);

  const hint = issued ? "Laporan sudah terbit. Jawaban terkunci."
    : problem ? `Terkunci. ${problem.message}`
    : group === "Lengkap" ? `Disetujui ${work.approval!.by}, ${formatTime(work.approval!.at)}. Mengubah jawaban membatalkan persetujuan.`
    : group === "Menunggu Lead" ? `Sudah dikirim ke Lead. Langkah berikutnya: ${status.message.replace("Lead: ", "")}.`
    : missing.length ? `Belum ada: ${missing.join(", ")}.`
    : "Lengkap, siap dikirim.";

  return (
    <>
      <div className="panel-head">
        <div className="row nowrap top">
          <div className="grow">
            <div className="row tight">
              <span className="muted small">{id}</span>
              <Badge tone={LABEL_TONE[control.label]}>{control.label}</Badge>
              <Badge tone={STATUS_TONE[group]}>{group}</Badge>
            </div>
            <h2 id="panel-title" ref={title} tabIndex={-1}>{control.title}</h2>
          </div>
          <button type="button" className="icon" aria-label="Kontrol sebelumnya" title="Alt + ↑" onClick={() => onStep(-1)}>↑</button>
          <button type="button" className="icon" aria-label="Kontrol berikutnya" title="Alt + ↓" onClick={() => onStep(1)}>↓</button>
          {onClose && <button type="button" className="icon" aria-label="Tutup" onClick={onClose}>✕</button>}
        </div>
        <p className="muted small">{control.legal_basis} <SourceLink data={data} source={control.source} /></p>
      </div>

      <div className="panel-body" key={id} tabIndex={-1}>
        {work.returned && !work.sent && <p className="alert danger"><b>Dikembalikan {work.returned.by}.</b> {work.returned.note}</p>}
        {work.handover && (
          <div className="alert info row">
            <p className="grow"><b>Tugas junior.</b> {work.handover.note}</p>
            {can(role, "takeBack") && <button type="button" className="btn small" onClick={() => void run({ type: "takeBack", auditId: audit.id, controlId: id })}>Batalkan Tugas</button>}
          </div>
        )}
        <Question data={data} view={view} role={role} run={submit} />
        <Rule data={data} view={view} />
        {role === "Lead" && !issued && <LeadBox data={data} view={view} run={submit} />}
        {!editable && !problem && !tester && <p className="alert info">{READ_ONLY[role]}</p>}
        <Form data={data} view={view} role={role} editable={editable} missing={missing} all={!editable || !onClose} hideVerdict={hideVerdict} run={run} onFinding={onFinding} />
        <History auditId={audit.id} controlId={id} version={JSON.stringify(work)} />
      </div>

      <div className="panel-foot">
        {helping && <Help view={view} role={role} auditId={audit.id} run={submit} onClose={() => setHelping(false)} />}
        {error && <p className="error" role="alert">{error}</p>}
        <div className="row">
          {tester && <button type="button" className="btn primary" disabled={!canSend} title="Ctrl + Enter" onClick={() => void pass()}>Kirim dan Lanjut</button>}
          {role === "Lead" && !issued && <LeadStep view={view} auditId={audit.id} run={run} submit={submit} onDone={onDone} />}
          <span className="muted small grow" role="status">{hint}</span>
          {editable && !waiting && (
            <button type="button" className="link" aria-pressed={work.later} onClick={() => void run({ type: "setLater", auditId: audit.id, controlId: id, later: !work.later })}>
              {work.later ? "Batal Tandai Nanti" : "Tandai Nanti"}
            </button>
          )}
          {tester && !issued && <button type="button" className="btn" aria-expanded={helping} onClick={() => setHelping(!helping)}>Minta Bantuan</button>}
        </div>
      </div>
    </>
  );
}

const ASSIGN = "Serahkan ke junior, dengan catatan";

type Run = (action: Action) => Promise<string | null>;

function SourceLink({ data, source }: { data: AuditData; source: string | null }) {
  const url = source && data.library.sources[source]?.url;
  if (!source) return null;
  return url ? <a className="link" href={url} target="_blank" rel="noopener noreferrer">Buka Sumber</a> : <span>· Tautan sumber: Tanya Lead</span>;
}

function Rule({ data, view: { control } }: { data: AuditData; view: ControlView }) {
  const { audit, library, ctx } = data;
  const validation = ctx.validations[articleKey(library, audit.profile, control)];
  const { paket } = visibleProfile(library, audit.profile).answers;
  const minimum = control.minimum_by_package && (paket ? control.minimum_by_package[paket] : undefined);
  const variant = articleKey(library, audit.profile, control).endsWith(":non-pjp") ? `${control.id}:non-pjp` : control.id;
  const samples = DRAFTS[variant];
  const docs = control.evidence.map((code) => library.evidence.find((e) => e.code === code)!.name);
  const terms = termsIn([control.title, control.rule_summary, control.pass_if, control.fail_if, control.test_design, control.test_operation, control.common_mistake, control.example_note, minimum ?? "", ...docs].join("\n"));
  return (
    <section className="rule" aria-label="Aturan">
      <p>{control.rule_summary}</p>
      {control.minimum_by_package && <p className="box"><b>Angka untuk {paket ?? "paket klien"}:</b> {!minimum || minimum === "Tidak disebut" ? "Tidak disebut. Tanya Lead" : minimum}</p>}
      <div className="two">
        <div className="box"><b>Memenuhi jika</b><p>{control.pass_if}</p></div>
        <div className="box"><b>Tidak memenuhi jika</b><p>{control.fail_if}</p></div>
      </div>
      <p className="muted small">
        Status pasal: {control.article_status}. {validation ? `Divalidasi ${validation.by}${validation.demo ? " (demo)" : ""}.` : "Belum divalidasi Lead."}
      </p>
      {terms.length > 0 && (
        <details>
          <summary>Arti Istilah: {terms.map((t) => t.term).join(", ")}</summary>
          <dl className="terms">
            {terms.map((t) => <div key={t.term}><dt>{t.term}</dt><dd>{t.meaning}{t.check && <span className="muted"> Belum dicek ke teks resmi.</span>}</dd></div>)}
          </dl>
          <p className="muted small">{help.status}. Penjelasan ini bukan bunyi peraturan.</p>
        </details>
      )}
      <details>
        <summary>Contoh dan Kesalahan Umum</summary>
        <p><b>Kesalahan umum:</b> {control.common_mistake}</p>
        <p><b>Contoh fiktif:</b> {control.example_note}</p>
        {samples && (
          <div className="box">
            <Badge tone="warning">{drafts.status}</Badge>
            {Object.entries(samples).map(([verdict, text]) => <p key={verdict}><b>{verdict}:</b> {text}</p>)}
          </div>
        )}
      </details>
    </section>
  );
}

function Form({ data, view, role, editable, missing, all, hideVerdict, run, onFinding }: { data: AuditData; view: ControlView; role: Role; editable: boolean; missing: string[]; /** Show every step at once. */ all: boolean; hideVerdict: boolean; run: Run; onFinding: () => void }) {
  const { audit, library } = data;
  const { control, work } = view;
  const save = (patch: WorkPatch) => run({ type: "setWork", auditId: audit.id, controlId: control.id, patch });
  const options = library.answer_options;
  const verdicts = options.verdict as Verdict[];
  const fitting = work.design && work.operation ? verdicts.filter((v) => !verdictConflict(work, v) && v !== "Tidak berlaku" && !(work.operation === "Tidak diuji" && v === "Memenuhi" && audit.profile.tingkat !== "Uji desain saja")) : [];
  const tested = !!work.operation && work.operation !== "Tidak diuji";
  const needsReason = work.verdict === "Bukti belum cukup" || work.verdict === "Tidak berlaku";
  const sampled = !!control.sample_frequency && tested;
  const lacks = (part: string) => missing.some((m) => m.includes(part));
  const steps = [["Bukti", !lacks("bukti")], ["Desain", !!work.design], ["Pelaksanaan", !!work.operation], ...(sampled ? [["Sampel", !lacks("sampel")]] : []), ["Fakta", !lacks("fakta")], ["Putusan", !lacks("putusan") && !!work.verdict]] as [string, boolean][];
  const stepOf = useSteps(steps.map(([, done]) => done), { all, start: 0 });
  const step = (name: string, filled: string | null = "") => {
    const index = steps.findIndex(([n]) => n === name);
    return { title: `${index + 1}. ${name}`, done: steps[index][1], className: "question", ...stepOf(name, index, !!filled) };
  };

  return (
    <>
      <Step id="q-evidence" {...step("Bukti")}>
        <p className="muted">{editable ? "Tempel tautan ke dokumen klien, misalnya di Google Drive atau SharePoint. File tidak diunggah ke sini." : "Tautan ke dokumen klien. File disimpan di luar aplikasi ini."}</p>
        {control.evidence.map((code) => <EvidenceRow key={code} data={data} code={code} role={role} editable={editable} />)}
      </Step>
      <Step id="q-design" {...step("Desain", work.design)}>
        <p className="muted">{control.test_design}</p>
        <Choices label="Hasil desain" options={options.design} value={work.design} disabled={!editable} onPick={(design) => void save({ design: design as typeof work.design })} />
      </Step>
      <Step id="q-operation" {...step("Pelaksanaan", work.operation)}>
        <p className="muted">{control.test_operation}</p>
        <Choices label="Hasil pelaksanaan" options={options.operation} value={work.operation} disabled={!editable} onPick={(operation) => void save({ operation: operation as typeof work.operation })} />
      </Step>
      {sampled && <Step id="q-sample" {...step("Sampel")}><SampleFields data={data} view={view} frequency={control.sample_frequency!} editable={editable} save={save} /></Step>}
      <Step id="q-facts" {...step("Fakta", work.facts)}>
        {editable && !work.facts && <FactsHelper save={(facts) => void save({ facts })} />}
        <AutoField label="Fakta" hideLabel multiline value={work.facts} disabled={!editable} placeholder={FACTS_TEMPLATE} save={(facts) => save({ facts })} />
      </Step>
      {!hideVerdict && (
        <Step id="q-verdict" {...step("Putusan", work.verdict)}>
          <Choices label="Putusan" options={verdicts} value={work.verdict} disabled={!editable} onPick={(verdict) => void save({ verdict })} />
          {fitting.length > 0 && <p className="muted small">Cocok dengan hasil uji: {fitting.join(", ")}. Anda yang memutuskan.</p>}
          {needsReason && (
            <AutoField key={work.verdict} label={work.verdict === "Tidak berlaku" ? "Alasan tidak berlaku" : "Batasan: apa yang belum bisa dipastikan?"} value={work.reason} disabled={!editable} save={(reason) => save({ reason })} />
          )}
          {audit.findings[control.id] && <div className="box small row">
            <p className="grow"><b>{findingStep(audit.findings[control.id]) === "Draf" ? "Draf temuan dibuat otomatis:" : "Temuan:"}</b> {audit.findings[control.id].condition || "Kondisi mengikuti fakta di atas."}</p>
            <button type="button" className="btn small" onClick={onFinding}>Buka Temuan</button>
          </div>}
        </Step>
      )}
    </>
  );
}

const FACT_PARTS = [["apa", "Apa yang diperiksa"], ["jumlah", "Jumlah"], ["hasil", "Hasilnya"], ["pengecualian", "Pengecualian (atau tidak ada)"]] as const;

/** Builds the guided sentence. The result stays editable. */
function FactsHelper({ save }: { save: (facts: string) => void }) {
  const [parts, setParts] = useState({ apa: "", jumlah: "", hasil: "", pengecualian: "" });
  const full = Object.values(parts).every((p) => p.trim());
  return (
    <div className="box facts-helper">
      <div className="two">
        {FACT_PARTS.map(([key, label]) => (
          <label className="field" key={key}><span>{label}</span>
            <input value={parts[key]} onChange={(e) => setParts({ ...parts, [key]: e.target.value })} />
          </label>
        ))}
      </div>
      <button type="button" className="btn small" disabled={!full} onClick={() => save(`Saya memeriksa ${parts.apa.trim()}, ${parts.jumlah.trim()}, hasilnya ${parts.hasil.trim()}, pengecualian ${parts.pengecualian.trim()}.`)}>Susun Kalimat</button>
    </div>
  );
}

function SampleFields({ data, view, frequency, editable, save }: { data: AuditData; view: ControlView; frequency: string; editable: boolean; save: (patch: WorkPatch) => Promise<string | null> }) {
  const { audit, library, ctx } = data;
  const { control, work: { sample } } = view;
  const high = !!audit.highRisk[control.id];
  const row = library.sampling.table[frequency];
  const minimum = sampleMinimum(library, frequency, high, sample.population) ?? (high ? row.high_risk : row.normal);
  const lacking = sampleProblems(library, frequency, high, sample, control.evidence.some((c) => isLinked(evidenceOf(ctx.evidence, c))));
  const number = (key: "population" | "tested" | "failed", label: string) => (
    <AutoField label={label} type="number" value={sample[key]?.toString() ?? ""} disabled={!editable} save={(v) => save({ sample: { [key]: v === "" ? null : Number(v) } })} />
  );
  return (
    <>
      <p className="muted">Minimum {minimum} item ({frequency}, risiko {high ? "tinggi" : "normal"}). Anda yang memilih sampel, bukan klien.</p>
      <div className="three">{number("population", "Jumlah populasi")}{number("tested", "Diuji")}{number("failed", "Gagal")}</div>
      <label className="check"><input type="checkbox" checked={sample.populationComplete} disabled={!editable} onChange={(e) => void save({ sample: { populationComplete: e.target.checked } })} /> Populasi sudah dipastikan lengkap</label>
      <div className="two">
        <AutoField label="Cara memilih" placeholder="Contoh: acak dari daftar klien" value={sample.method} disabled={!editable} save={(method) => save({ sample: { method } })} />
        <AutoField label="ID item" placeholder="Contoh: TRX-01, TRX-07" value={sample.items} disabled={!editable} save={(items) => save({ sample: { items } })} />
      </div>
      <p className="small muted">{lacking.length ? `Belum cukup: ${lacking.join(", ")}.` : "Sampel cukup."} {library.sampling.note}</p>
    </>
  );
}

function Question({ data, view, role, run }: { data: AuditData; view: ControlView; role: Role; run: Run }) {
  const q = view.work.question;
  if (!q) return null;
  return (
    <div className="alert info">
      <p><b>Pertanyaan untuk Lead:</b> {q.text}</p>
      {q.answer ? <p><b>Jawaban Lead:</b> {q.answer}</p>
        : role === "Lead" ? <NoteForm label="Jawaban" button="Kirim Jawaban" onSubmit={(text) => run({ type: "answer", auditId: data.audit.id, controlId: view.control.id, text })} />
        : <p className="small">Menunggu jawaban Lead.</p>}
    </div>
  );
}

function Help({ view, role, auditId, run, onClose }: { view: ControlView; role: Role; auditId: string; run: Run; onClose: () => void }) {
  const target = { auditId, controlId: view.control.id };
  const close = (message: string | null) => {
    if (!message) onClose();
    return message;
  };
  return (
    <div className="two help">
      <NoteForm label="Tanya Lead" button="Kirim Pertanyaan" onSubmit={async (text) => close(await run({ type: "ask", ...target, text }))} />
      {role === "Konsultan" && !view.work.handover && !view.work.sent && (
        <NoteForm label={ASSIGN} button="Serahkan" onSubmit={async (note) => close(await run({ type: "handOver", ...target, note }))} />
      )}
    </div>
  );
}

/** The Lead's next step on this control. Only one is primary at a time. */
function LeadStep({ view, auditId, run, submit, onDone }: { view: ControlView; auditId: string; run: Run; submit: Run; onDone: () => void }) {
  const [returning, setReturning] = useState(false);
  const target = { auditId, controlId: view.control.id };
  const steps: Partial<Record<typeof view.status.code, [string, Action]>> = {
    "article-read": ["Pasal Sudah Dibaca", { type: "readArticle", ...target }],
    "article-validated": ["Validasi Pasal", { type: "validateArticle", ...target }],
    approval: ["Setujui", { type: "approve", ...target }],
  };
  const step = steps[view.status.code];
  if (returning)
    return <NoteForm label="Catatan untuk konsultan" button="Kembalikan" onCancel={() => setReturning(false)} onSubmit={async (note) => {
      const message = await submit({ type: "return", ...target, note });
      if (!message) { setReturning(false); onDone(); }
      return message;
    }} />;
  return (
    <>
      {step && <button type="button" className="btn primary" onClick={() => void run(step[1]).then((m) => { if (!m && view.status.code === "approval") onDone(); })}>{step[0]}</button>}
      {view.work.sent && <button type="button" className="btn" onClick={() => setReturning(true)}>Kembalikan</button>}
    </>
  );
}

function LeadBox({ data, view, run }: { data: AuditData; view: ControlView; run: Run }) {
  const target = { auditId: data.audit.id, controlId: view.control.id };
  const risk = data.audit.highRisk[view.control.id];
  return (
    <>
    {!view.work.handover && !view.work.sent && (
      <details className="box">
        <summary>Bagi Tugas</summary>
        <p className="muted small">Tidak wajib. Tugas ini muncul paling atas bagi junior. Konsultan tetap bisa mengerjakannya.</p>
        <NoteForm label={ASSIGN} button="Serahkan" onSubmit={(note) => run({ type: "handOver", ...target, note })} />
      </details>
    )}
    <details className="box">
      <summary>{view.control.sample_frequency || risk ? "Risiko dan Lingkup" : "Lingkup"}{risk ? " (risiko tinggi)" : ""}</summary>
      <div className="two">
        {(view.control.sample_frequency || risk) && (
          <div>
            <p className="muted small">Risiko tinggi: jumlah sampel minimum naik. Pakai jika kontrol ini lebih rawan gagal atau dampaknya besar.</p>
            {risk ? <><p>{risk.reason} ({risk.by})</p><button type="button" className="btn small" onClick={() => void run({ type: "setHighRisk", ...target, on: false, reason: "" })}>Jadikan Normal</button></>
              : <NoteForm label="Alasan risiko tinggi" button="Tandai Risiko Tinggi" onSubmit={(reason) => run({ type: "setHighRisk", ...target, on: true, reason })} />}
          </div>
        )}
        <div>
          <p className="muted small">Di luar lingkup: kontrol ini tidak diperiksa di audit ini. Pakai jika memang tidak berlaku bagi klien, bukan karena bukti sulit didapat. Bisa dibatalkan di Antrean Lead.</p>
          <NoteForm label="Alasan di luar lingkup" button="Keluarkan dari Lingkup" onSubmit={(reason) => run({ type: "setLeadScope", ...target, decision: "out", reason })} />
        </div>
      </div>
    </details>
    </>
  );
}

function History({ auditId, controlId, version }: { auditId: string; controlId: string; version: string }) {
  const [open, setOpen] = useState(false);
  const [entries, setEntries] = useState<LogEntry[]>([]);
  useEffect(() => {
    if (!open) return;
    let current = true;
    void history(auditId, controlId).then((found) => current && setEntries(found));
    return () => { current = false; };
  }, [open, auditId, controlId, version]);
  return (
    <details onToggle={(e) => setOpen(e.currentTarget.open)}>
      <summary>Riwayat Perubahan</summary>
      {entries.length ? <ul className="history">{entries.map((e, i) => <li key={i}><span className="muted small">{formatTime(e.at)} · {e.by} ({e.role})</span><br />{e.action}{e.detail && `: ${e.detail}`}</li>)}</ul> : <p className="muted">Belum ada perubahan.</p>}
    </details>
  );
}

