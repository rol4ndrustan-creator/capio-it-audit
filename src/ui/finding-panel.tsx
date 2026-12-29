"use client";
import { useState } from "react";
import {
  can, findingContentProblems, findingLevel, findingProblems, findingStep, findingType, isObsolete, type Action, type ControlView, type Finding, type FindingPatch, type Role,
} from "@/audit-engine";
import { AutoField, Badge, Choices, Dialog, NoteForm } from "./parts";
import { dispatch, type AuditData } from "./store";
import { FINDING_STEP_TONE, FINDING_TONE, FINDING_WORD, formatDate, formatTime, LEVEL_TONE, LEVEL_WORD } from "./words";

const SCORES = ["1", "2", "3", "4"] as const;

export const FindingBadges = ({ finding }: { finding: Finding }) => {
  const level = findingLevel(finding);
  const step = findingStep(finding);
  return (
    <>
      {level && <Badge tone={LEVEL_TONE[level]}>{LEVEL_WORD[level]}</Badge>}
      <Badge tone={FINDING_STEP_TONE[step]}>{step}</Badge>
      {finding.released && <Badge tone={FINDING_TONE[finding.status]}>{FINDING_WORD[finding.status]}</Badge>}
    </>
  );
};

export function FindingRow({ view, finding, obsolete, onOpen }: { view: ControlView; finding: Finding; obsolete: boolean; onOpen: () => void }) {
  const level = findingLevel(finding);
  const step = findingStep(finding);
  return (
    <button type="button" className="item" onClick={onOpen}>
      <span className="muted">{view.control.id}</span>
      <span className="item-text"><b>{view.control.title}</b>
        <span className="muted small">{obsolete ? "Tidak cocok lagi dengan putusan kontrolnya" : [findingType(view.control.label), finding.pic && `PIC ${finding.pic}`, finding.target && `target ${formatDate(finding.target)}`].filter(Boolean).join(" · ")}</span>
      </span>
      <span className="wide-only">{level && <Badge tone={LEVEL_TONE[level]}>{LEVEL_WORD[level]}</Badge>}</span>
      <span className="wide-only"><Badge tone={FINDING_STEP_TONE[step]}>{step}</Badge></span>
      <span><Badge tone={FINDING_TONE[finding.status]}>{FINDING_WORD[finding.status]}</Badge></span>
    </button>
  );
}

/** One finding from draft to closed. Opens as a pop-up from the checklist and from the Lead's queue. */
export function FindingDialog({ data, view, role, onClose, onControl, onNext }: { data: AuditData; view: ControlView; role: Role; onClose: () => void; onControl?: () => void; onNext?: (id: string) => void }) {
  const finding = data.audit.findings[view.control.id];
  return (
    <Dialog labelledBy="finding-title" onClose={onClose}>
      {finding ? <FindingPanel key={view.control.id} data={data} view={view} finding={finding} role={role} onClose={onClose} onControl={onControl} onNext={onNext} />
        : <div className="panel-head row nowrap"><h2 className="grow" id="finding-title">Temuan Sudah Dihapus</h2><button type="button" className="icon" aria-label="Tutup" onClick={onClose}>✕</button></div>}
    </Dialog>
  );
}

function FindingPanel({ data, view, finding: f, role, onClose, onControl, onNext }: { data: AuditData; view: ControlView; finding: Finding; role: Role; onClose: () => void; onControl?: () => void; onNext?: (id: string) => void }) {
  const { audit } = data;
  const { control } = view;
  const [error, setError] = useState<string | null>(null);
  const [returning, setReturning] = useState(false);
  const target = { auditId: audit.id, controlId: control.id };
  const submit = (action: Action) => dispatch(role, action);
  const run = async (action: Action) => { const message = await submit(action); setError(message); return message; };
  const save = (patch: FindingPatch) => submit({ type: "setFinding", ...target, patch });

  const step = findingStep(f);
  const issued = !!audit.release.issued;
  const writer = can(role, "setFinding");
  const editable = writer && !issued;
  const obsolete = isObsolete(audit, control.id);
  const missing = findingContentProblems(f);
  const remaining = findingProblems(f);
  const level = findingLevel(f);
  const text = (key: "condition" | "cause" | "impact" | "recommendation" | "scoreReason", label: string, placeholder?: string) => (
    <AutoField label={label} multiline value={f[key]} disabled={!editable} placeholder={placeholder} save={(v) => save({ [key]: v })} />
  );
  const score = (key: "likelihood" | "impactScore", label: string) => (
    <div className="stack tight"><span className="label">{label}</span>
      <Choices label={label} options={SCORES} value={(f[key]?.toString() ?? "") as (typeof SCORES)[number] | ""} disabled={!editable} onPick={(v) => void run({ type: "setFinding", ...target, patch: { [key]: v ? Number(v) : null } })} />
    </div>
  );

  // After sending or releasing one, go straight to the next that needs the same person.
  const mine = can(role, "releaseFinding") ? ["Menunggu Lead"] : writer ? ["Draf", "Dikembalikan"] : [];
  const next = mine.includes(step) ? undefined : data.views.find((v) => { const x = audit.findings[v.control.id]; return x && v.control.id !== control.id && !isObsolete(audit, v.control.id) && mine.includes(findingStep(x)); });

  const hint = obsolete ? "Kontrol ini tidak lagi gagal."
    : step === "Dirilis" ? (f.status === "Closed terverifikasi" ? `Ditutup setelah diverifikasi ${f.verifier}.` : remaining.length ? `Belum ada: ${remaining.join(", ")}.` : "Temuan lengkap.")
    : step === "Menunggu Lead" ? (view.group === "Lengkap" ? `Dikirim ${formatTime(f.sent!.at)}.` : "Lead perlu menyetujui kontrolnya dulu, lalu merilis temuan ini.")
    : missing.length ? `Belum ada: ${missing.join(", ")}.` : "Lengkap, siap dikirim ke Lead.";

  return (
    <>
      <div className="panel-head">
        <div className="row nowrap top">
          <div className="grow">
            <div className="row tight"><span className="muted small">Temuan {control.id}</span><FindingBadges finding={f} /></div>
            <h2 id="finding-title">{control.title}</h2>
          </div>
          <button type="button" className="icon" aria-label="Tutup" onClick={onClose}>✕</button>
        </div>
        <p className="muted small">{findingType(control.label)} · {control.legal_basis} {onControl && <button type="button" className="link" onClick={onControl}>Buka Kontrol</button>}</p>
      </div>

      <div className="panel-body" tabIndex={-1}>
        {f.returned && <p className="alert danger"><b>Dikembalikan {f.returned.by}.</b> {f.returned.note}</p>}
        {obsolete && (
          <div className="alert warning">
            <p><b>Putusan kontrol ini sudah berubah.</b> Temuan tidak dihapus otomatis karena sudah ada isinya.</p>
            {can(role, "dropFinding") && !issued && <NoteForm label="Alasan menghapus temuan" button="Hapus Temuan" onSubmit={(reason) => submit({ type: "dropFinding", ...target, reason })} />}
          </div>
        )}
        {editable && step === "Dirilis" && <p className="alert info">Mengubah isi temuan akan menariknya dari klien. Lead harus merilisnya lagi.</p>}

        <details>
          <summary>Aturan dan Hasil Uji</summary>
          <div className="stack tight">
            <p>{control.rule_summary}</p>
            <p><b>Memenuhi jika:</b> {control.pass_if}</p>
            <p><b>Tidak memenuhi jika:</b> {control.fail_if}</p>
            <p><b>Fakta dari kontrol:</b> {view.work.facts || "Belum ditulis."}</p>
          </div>
        </details>

        <section className="question" aria-labelledby="f-content">
          <h3 id="f-content">Isi Temuan</h3>
          {text("condition", "Kondisi: apa yang ditemukan?")}
          {text("cause", "Penyebab: mengapa terjadi?", "Contoh: belum ada orang yang ditunjuk untuk memeriksa hasilnya.")}
          {editable && !f.cause && <div><button type="button" className="btn small" onClick={() => void run({ type: "setFinding", ...target, patch: { cause: "Belum diketahui" } })}>Penyebab Belum Diketahui</button></div>}
          {text("impact", "Dampak: apa akibatnya bagi klien?", "Contoh: kesalahan baru diketahui setelah nasabah mengeluh.")}
          {text("recommendation", "Rekomendasi: apa yang perlu dilakukan?", "Contoh: tunjuk penanggung jawab dan catat hasil pemeriksaan setiap bulan.")}
          <AutoField label="Bukti" value={f.evidence} disabled={!editable} save={(evidence) => save({ evidence })} />
        </section>

        <section className="question" aria-labelledby="f-score">
          <h3 id="f-score">Tingkat</h3>
          <p className="muted">1 paling rendah, 4 paling tinggi. Kemungkinan dikali dampak menentukan tingkat.</p>
          <div className="two">{score("likelihood", "Kemungkinan")}{score("impactScore", "Dampak")}</div>
          {level && <p className="row tight"><span>Hasil: {f.likelihood} × {f.impactScore} = {f.likelihood! * f.impactScore!}</span><Badge tone={LEVEL_TONE[level]}>{LEVEL_WORD[level]}</Badge></p>}
          {text("scoreReason", "Alasan skor", "Contoh: terjadi dua kali dalam periode audit dan mengenai data nasabah.")}
        </section>

        {f.released ? (
          <>
            <section className="question" aria-labelledby="f-client">
              <h3 id="f-client">Tanggapan Klien</h3>
              <p className="muted">Dirilis {f.released.by}, {formatTime(f.released.at)}.</p>
              <AutoField label="Tanggapan" multiline value={f.clientResponse} disabled={!editable} save={(clientResponse) => save({ clientResponse })} />
              {!f.clientResponse && <AutoField label="Atau: belum ada tanggapan per tanggal" type="date" value={f.noResponseAsOf} disabled={!editable} save={(noResponseAsOf) => save({ noResponseAsOf })} />}
              <div className="two">
                <AutoField label="PIC klien" value={f.pic} disabled={!editable} save={(pic) => save({ pic })} />
                <AutoField label="Target selesai" type="date" value={f.target} disabled={!editable} save={(value) => save({ target: value })} />
              </div>
            </section>
            <section className="question" aria-labelledby="f-repair">
              <h3 id="f-repair">Tindak Lanjut</h3>
              {f.status === "Closed terverifikasi" ? <p>Ditutup setelah diverifikasi {f.verifier}.</p>
                : <Choices label="Status temuan" options={["Open", "In Progress"] as const} words={FINDING_WORD} value={f.status} disabled={!writer} onPick={(status) => status && void run({ type: "setFinding", ...target, patch: { status } })} />}
              <AutoField label="Tautan bukti perbaikan" type="url" placeholder="Tempel tautan, contoh https://…" value={f.repairEvidence} disabled={!writer} save={(repairEvidence) => save({ repairEvidence })} />
              {f.repairEvidence && <p><a className="link" href={f.repairEvidence} target="_blank" rel="noopener noreferrer">Buka Bukti Perbaikan</a></p>}
              <p className="muted small">Lead menutup temuan setelah memeriksa bukti perbaikan.</p>
            </section>
          </>
        ) : <p className="muted">Tanggapan klien, PIC, dan target diisi setelah Lead merilis temuan ini.</p>}
      </div>

      <div className="panel-foot">
        {error && <p className="error" role="alert">{error}</p>}
        {returning ? (
          <NoteForm label="Catatan untuk konsultan" button="Kembalikan" onCancel={() => setReturning(false)} onSubmit={async (note) => {
            const message = await submit({ type: "returnFinding", ...target, note });
            if (!message) setReturning(false);
            return message;
          }} />
        ) : (
          <div className="row">
            {editable && (step === "Draf" || step === "Dikembalikan") && <button type="button" className="btn primary" disabled={missing.length > 0 || obsolete} onClick={() => void run({ type: "sendFinding", ...target })}>Kirim ke Lead</button>}
            {can(role, "releaseFinding") && step === "Menunggu Lead" && <button type="button" className="btn primary" disabled={view.group !== "Lengkap"} onClick={() => void run({ type: "releaseFinding", ...target })}>Rilis ke Klien</button>}
            {can(role, "closeFinding") && step === "Dirilis" && f.status !== "Closed terverifikasi" && f.repairEvidence && <button type="button" className="btn primary" onClick={() => void run({ type: "closeFinding", ...target })}>Tutup Temuan</button>}
            {can(role, "returnFinding") && f.sent && !issued && <button type="button" className="btn" onClick={() => setReturning(true)}>Kembalikan</button>}
            {onNext && next && !issued && <button type="button" className="btn primary" onClick={() => onNext(next.control.id)}>Temuan Berikutnya</button>}
            <span className="muted small grow" role="status">{hint}</span>
          </div>
        )}
      </div>
    </>
  );
}
