"use client";
import { useCallback, useEffect, useState } from "react";
import {
  articleKey, can, controlPlan, evidenceOf, FACTS_TEMPLATE, findingStep, isLinked, missingItems, profileProblems, sampleMinimum, sampleProblems, verdictConflict, visibleProfile,
  type Action, type ControlView, type Design, type LogEntry, type Operation, type Role, type Verdict, type WorkPatch,
} from "@/audit-engine";
import help from "../../data/help-draft.json";
import drafts from "../../data/samples-draft.json";
import { EvidenceRow } from "./evidence-row";
import { AutoField, NoteForm, PanelHead, Select } from "./parts";
import { termsIn } from "./terms";
import { dispatch, history, type AuditData } from "./store";
import { Tag } from "./work-view";
import { CONTROL_TONE, formatTime } from "./words";

const DRAFTS = drafts.samples as Record<string, Record<string, string>>;

const READ_ONLY: Partial<Record<Role, string>> = {
  Lead: "Anda melihat sebagai Lead. Baca pasalnya, lalu setujui atau kembalikan. Jawaban diisi konsultan atau junior.",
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
  onClose: () => void;
  onFinding: () => void;
}

export function ControlPanel({ data, view, role, hideVerdict, onStep, onDone, onClose, onFinding }: PanelProps) {
  const { audit, ctx, library } = data;
  const { control, work, status, group } = view;
  const id = control.id;
  const [error, setError] = useState<string | null>(null);
  const [helping, setHelping] = useState(false);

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
    : !tester ? ""
    : missing.length ? `Belum ada: ${missing.join(", ")}.`
    : "Lengkap, siap dikirim.";
  const card = controlPlan([view], role, { evidence: ctx.evidence })[0];

  return (
    <>
      <PanelHead id="panel-title" title={control.title} onClose={onClose} meta={<><span>{id}</span><span>{control.label}</span><Tag tone={CONTROL_TONE[card.state]}>{card.state}</Tag></>} />

      <div className="panel-body" key={id}>
        {work.returned && !work.sent && <p className="alert danger"><b>{work.returned.by}:</b> {work.returned.note}</p>}
        {work.handover && (
          <div className="alert info row">
            <p className="grow"><b>Tugas junior.</b> {work.handover.note}</p>
            {can(role, "takeBack") && <button type="button" className="btn small" onClick={() => void run({ type: "takeBack", auditId: audit.id, controlId: id })}>Batalkan Tugas</button>}
          </div>
        )}
        <Question data={data} view={view} role={role} run={submit} />
        {!editable && !problem && !tester && <p className="muted small">{READ_ONLY[role]}</p>}
        <Form data={data} view={view} role={role} editable={editable} hideVerdict={hideVerdict} run={run} onFinding={onFinding} />
        <div className="folds">
          <Rule data={data} view={view} open={role === "Lead"} />
          {role === "Lead" && !issued && <LeadBox data={data} view={view} run={submit} />}
          <History auditId={audit.id} controlId={id} version={JSON.stringify(work)} />
        </div>
      </div>

      <div className="panel-foot">
        {helping && <Help view={view} role={role} auditId={audit.id} run={submit} onClose={() => setHelping(false)} />}
        {error && <p className="error" role="alert">{error}</p>}
        <p className="muted small" role="status">{hint}</p>
        <div className="row">
          {tester && <button type="button" className="btn primary" disabled={!canSend} title="Ctrl + Enter" onClick={() => void pass()}>Kirim ke Lead</button>}
          {role === "Lead" && !issued && <LeadStep view={view} auditId={audit.id} run={run} submit={submit} onDone={onDone} />}
          {tester && !issued && <button type="button" className="link quiet" aria-expanded={helping} onClick={() => setHelping(!helping)}>Minta Bantuan</button>}
          {editable && !waiting && (
            <button type="button" className="link quiet" aria-pressed={work.later} onClick={() => void run({ type: "setLater", auditId: audit.id, controlId: id, later: !work.later })}>
              {work.later ? "Batal Tandai Nanti" : "Tandai Nanti"}
            </button>
          )}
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

/** What passes and what fails, word for word from the library. It stands right above the verdict. */
function Criteria({ data, view: { control } }: { data: AuditData; view: ControlView }) {
  const { paket } = visibleProfile(data.library, data.audit.profile).answers;
  const minimum = control.minimum_by_package && (paket ? control.minimum_by_package[paket] : undefined);
  return (
    <dl className="box criteria">
      <dt>Memenuhi jika</dt><dd>{control.pass_if}</dd>
      <dt>Tidak memenuhi jika</dt><dd>{control.fail_if}</dd>
      {control.minimum_by_package && <><dt>Angka untuk {paket ?? "paket klien"}</dt><dd>{!minimum || minimum === "Tidak disebut" ? "Tidak disebut. Tanya Lead" : minimum}</dd></>}
    </dl>
  );
}

function Rule({ data, view: { control }, open }: { data: AuditData; view: ControlView; open: boolean }) {
  const { audit, library, ctx } = data;
  const key = articleKey(library, audit.profile, control);
  const validation = ctx.validations[key];
  const { paket } = visibleProfile(library, audit.profile).answers;
  const minimum = control.minimum_by_package && paket ? control.minimum_by_package[paket] : "";
  const samples = DRAFTS[key.endsWith(":non-pjp") ? `${control.id}:non-pjp` : control.id];
  const docs = control.evidence.map((code) => library.evidence.find((e) => e.code === code)!.name);
  const terms = termsIn([control.title, control.rule_summary, control.pass_if, control.fail_if, control.test_design, control.test_operation, control.common_mistake, control.example_note, minimum ?? "", ...docs].join("\n"));
  return (
    <>
      <details open={open}>
        <summary>Aturan</summary>
        <p>{control.rule_summary}</p>
        <p className="muted small">{control.legal_basis} <SourceLink data={data} source={control.source} /></p>
        <p className="muted small">Status pasal: {control.article_status}. {validation ? `Divalidasi ${validation.by}${validation.demo ? " (demo)" : ""}.` : "Belum divalidasi Lead."}</p>
      </details>
      <details>
        <summary>Contoh dan Kesalahan Umum</summary>
        <p><b>Kesalahan umum:</b> {control.common_mistake}</p>
        <p><b>Contoh fiktif:</b> {control.example_note}</p>
        {samples && (
          <div className="box">
            <Tag tone="warning">{drafts.status}</Tag>
            {Object.entries(samples).map(([verdict, text]) => <p key={verdict}><b>{verdict}:</b> {text}</p>)}
          </div>
        )}
      </details>
      {terms.length > 0 && (
        <details>
          <summary>Arti Istilah</summary>
          <dl className="terms">
            {terms.map((t) => <div key={t.term}><dt>{t.term}</dt><dd>{t.meaning}{t.check && <span className="muted"> Belum dicek ke teks resmi.</span>}</dd></div>)}
          </dl>
          <p className="muted small">{help.status}. Penjelasan ini bukan bunyi peraturan.</p>
        </details>
      )}
    </>
  );
}

function Form({ data, view, role, editable, hideVerdict, run, onFinding }: { data: AuditData; view: ControlView; role: Role; editable: boolean; hideVerdict: boolean; run: Run; onFinding: () => void }) {
  const { audit, library } = data;
  const { control, work } = view;
  const save = (patch: WorkPatch) => run({ type: "setWork", auditId: audit.id, controlId: control.id, patch });
  const options = library.answer_options;
  const verdicts = options.verdict as Verdict[];
  const fitting = work.design && work.operation ? verdicts.filter((v) => !verdictConflict(work, v) && v !== "Tidak berlaku" && !(work.operation === "Tidak diuji" && v === "Memenuhi" && audit.profile.tingkat !== "Uji desain saja")) : [];
  const tested = !!work.operation && work.operation !== "Tidak diuji";
  const finding = audit.findings[control.id];

  return (
    <>
      <section className="question" aria-labelledby="q-docs">
        <h3 id="q-docs">Dokumen klien</h3>
        {control.evidence.map((code) => <EvidenceRow key={code} data={data} code={code} role={role} editable={editable} />)}
      </section>
      <Select label="Desain: apakah aturannya sudah benar?" hint={control.test_design} options={options.design as Design[]} value={work.design} disabled={!editable} onPick={(design) => void save({ design })} />
      <Select label="Pelaksanaan: apakah benar dijalankan?" hint={control.test_operation} options={options.operation as Operation[]} value={work.operation} disabled={!editable} onPick={(operation) => void save({ operation })} />
      {control.sample_frequency && tested && <SampleFields data={data} view={view} frequency={control.sample_frequency} editable={editable} save={save} />}
      <div className="question">
        <AutoField label="Fakta: apa yang Anda temukan?" hint="Tulis yang dicek, jumlahnya, hasilnya, dan pengecualiannya." multiline value={work.facts} disabled={!editable} placeholder={FACTS_TEMPLATE} save={(facts) => save({ facts })} />
        {editable && !work.facts && <FactsHelper save={(facts) => void save({ facts })} />}
      </div>
      <Criteria data={data} view={view} />
      {!hideVerdict && (
        <div className="question">
          <Select label="Putusan: apakah kontrol ini memenuhi?" hint={fitting.length ? `Cocok dengan hasil uji: ${fitting.join(", ")}. Anda yang memutuskan.` : undefined} options={verdicts} value={work.verdict} disabled={!editable} onPick={(verdict) => void save({ verdict })} />
          {(work.verdict === "Bukti belum cukup" || work.verdict === "Tidak berlaku") && (
            <AutoField key={work.verdict} label={work.verdict === "Tidak berlaku" ? "Alasan: mengapa tidak berlaku?" : "Batasan: apa yang belum bisa dipastikan?"} value={work.reason} disabled={!editable} save={(reason) => save({ reason })} />
          )}
          {finding && <div className="box row">
            <p className="grow">{findingStep(finding) === "Draf" ? "Draf temuan dibuat otomatis." : "Kontrol ini punya temuan."}</p>
            <button type="button" className="btn small" onClick={onFinding}>Buka Temuan</button>
          </div>}
        </div>
      )}
    </>
  );
}

const FACT_PARTS = [["apa", "Apa yang dicek?"], ["jumlah", "Berapa banyak?"], ["hasil", "Apa hasilnya?"], ["pengecualian", "Pengecualian, atau tulis tidak ada"]] as const;

/** Builds the guided sentence. The result stays editable. */
function FactsHelper({ save }: { save: (facts: string) => void }) {
  const [parts, setParts] = useState({ apa: "", jumlah: "", hasil: "", pengecualian: "" });
  const full = Object.values(parts).every((p) => p.trim());
  return (
    <details className="facts-helper">
      <summary>Bantu Susun Kalimat</summary>
      <div className="two">
        {FACT_PARTS.map(([key, label]) => (
          <label className="field" key={key}><span>{label}</span>
            <input value={parts[key]} onChange={(e) => setParts({ ...parts, [key]: e.target.value })} />
          </label>
        ))}
      </div>
      <button type="button" className="btn small" disabled={!full} onClick={() => save(`Saya memeriksa ${parts.apa.trim()}, ${parts.jumlah.trim()}, hasilnya ${parts.hasil.trim()}, pengecualian ${parts.pengecualian.trim()}.`)}>Susun Kalimat</button>
    </details>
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
    <section className="question" aria-labelledby="q-sample">
      <h3 id="q-sample">Sampel: berapa yang Anda cek?</h3>
      <p className="muted small">Minimal {minimum} item ({frequency}, risiko {high ? "tinggi" : "normal"}). Anda yang memilih sampel, bukan klien.</p>
      <div className="three">{number("population", "Total data")}{number("tested", "Dicek")}{number("failed", "Gagal")}</div>
      <label className="check"><input type="checkbox" checked={sample.populationComplete} disabled={!editable} onChange={(e) => void save({ sample: { populationComplete: e.target.checked } })} /> Daftar dari klien sudah lengkap</label>
      <div className="two">
        <AutoField label="Cara memilih sampel" placeholder="Contoh: acak" value={sample.method} disabled={!editable} save={(method) => save({ sample: { method } })} />
        <AutoField label="Nomor yang dicek" placeholder="Contoh: TRX-01, TRX-07" value={sample.items} disabled={!editable} save={(items) => save({ sample: { items } })} />
      </div>
      <p className="small muted">{lacking.length ? `Belum cukup: ${lacking.join(", ")}.` : "Sampel cukup."} {library.sampling.note}</p>
    </section>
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
      <details>
        <summary>Bagi Tugas</summary>
        <p className="muted small">Tidak wajib. Tugas ini muncul paling atas bagi junior. Konsultan tetap bisa mengerjakannya.</p>
        <NoteForm label={ASSIGN} button="Serahkan" onSubmit={(note) => run({ type: "handOver", ...target, note })} />
      </details>
    )}
    <details>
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

