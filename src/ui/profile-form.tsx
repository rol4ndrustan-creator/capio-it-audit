"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  activeControls, knownGaps, profileProblems, requestedEvidence, unknownControls, visibleProfile, type Question, type Role,
} from "@/audit-engine";
import { TEAM } from "./demo";
import { AutoField, Choices } from "./parts";
import { dispatch, type AuditData } from "./store";
import { formatTime } from "./words";

function Field({ data, question: q, role }: { data: AuditData; question: Question; role: Role }) {
  const { audit } = data;
  const [error, setError] = useState<string | null>(null);
  const value = audit.profile[q.key] ?? "";
  const mine = !data.audit.release.issued && (q.answered_by === "lead" ? role === "Lead" : role === "Konsultan");
  const locked = !mine || (q.key === "scope" && !audit.gapsReviewed);
  const save = (next: string) => dispatch(role, { type: "setProfile", auditId: audit.id, key: q.key, value: next });
  const label = q.required ? q.question : `${q.question} (opsional)`;
  const tip = q.key === "lead" || q.key.startsWith("aud") && q.required ? "Tulis nama atau pilih dari daftar tim" : q.tip;
  return (
    <div className="profile-field">
      {q.options ? (
        q.options.length > 4 ? (
          <label className="field"><span>{label}</span>
            <select value={value} disabled={locked} onChange={(e) => void save(e.target.value).then(setError)}>
              <option value="">Pilih</option>
              {q.options.map((o) => <option key={o}>{o}</option>)}
            </select>
          </label>
        ) : <><span className="label">{label}</span><Choices label={label} options={q.options} value={value} disabled={locked} onPick={(v) => void save(v).then(setError)} /></>
      ) : (
        <AutoField label={label} type={q.type === "date" ? "date" : "text"} list={q.type === "person" ? "team" : undefined} value={value} disabled={locked} save={save} />
      )}
      {tip && <p className="muted small">{tip}</p>}
      {q.key === "tglreg" && <p className="muted small">Isi tanggal Lead terakhir membuka laman resmi regulator. Bisa diketik atau dipilih dari kalender.</p>}
      {error && <p className="error" role="alert">{error}</p>}
    </div>
  );
}

/** Lead part: known gaps first, then the approval. */
export function LeadApproval({ data, role }: { data: AuditData; role: Role }) {
  const { audit, library } = data;
  const gaps = knownGaps(library.known_gaps, library, audit.profile);
  const questions = library.profile_questions.filter((q) => q.answered_by === "lead");
  return (
    <section className="card pad">
      <h2>Persetujuan Lead</h2>
      {role !== "Lead" && <p className="muted">Bagian ini diisi Lead. Untuk demo, ganti peran di kanan atas.</p>}
      <div className="alert warning stack">
        <b>Yang belum tercakup di audit ini</b>
        {gaps.length ? <ul>{gaps.map((g) => <li key={g.gap}>{g.gap}</li>)}</ul> : <p>Isi jenis audit dulu.</p>}
        <p className="small">Daftar ini dari pustaka dan mengikuti jenis audit. Daftar pendek bukan berarti audit pasti lengkap. Jika klien memerlukan hal di atas, tambahkan kontrol di Antrean Lead atau catat keputusannya di bawah.</p>
        <AutoField label="Catatan Lead (opsional)" multiline value={audit.gapsNote ?? ""} disabled={role !== "Lead" || !!audit.release.issued} save={(text) => dispatch(role, { type: "noteGaps", auditId: audit.id, text })} />
        <label className="check">
          <input type="checkbox" checked={!!audit.gapsReviewed} disabled={role !== "Lead" || !gaps.length || !!audit.release.issued} onChange={(e) => void dispatch(role, { type: "reviewGaps", auditId: audit.id, done: e.target.checked })} />
          Sudah saya periksa{audit.gapsReviewed && ` (${audit.gapsReviewed.by}, ${formatTime(audit.gapsReviewed.at)})`}
        </label>
      </div>
      <div className="profile-grid">{questions.map((q) => <Field key={q.key} data={data} question={q} role={role} />)}</div>
    </section>
  );
}

export function ProfileForm({ data, role }: { data: AuditData; role: Role }) {
  const { audit, library } = data;
  const router = useRouter();
  const { questions, answers } = visibleProfile(library, audit.profile);
  const sections = [...new Set(questions.filter((q) => q.answered_by === "consultant").map((q) => q.section))];
  const problems = profileProblems(library, audit);
  const unanswered = problems.filter((p) => p.code === "missing").length;
  const alerts = problems.filter((p) => p.code !== "missing");
  const active = activeControls(library, audit);
  const unknown = unknownControls(library, audit.profile).length;

  const copy = async () => {
    const newId = crypto.randomUUID();
    if (!(await dispatch(role, { type: "copyForRole", auditId: audit.id, newId }))) router.push(`/audit/profil?id=${newId}`);
  };

  return (
    <div className="stack">
      <p className="card pad" role="status">
        <b>Audit ini punya {active.length} kontrol dan {requestedEvidence(active).length} dokumen.</b>{" "}
        <span className="muted">{unanswered ? `${unanswered} pertanyaan belum dijawab.` : "Semua pertanyaan sudah dijawab."}{unknown > 0 && ` ${unknown} kontrol lain menunggu jawaban.`}</span>
      </p>
      {alerts.map((p) => <p key={p.code} className={`alert ${p.stop ? "danger" : "warning"}`}>{p.message}</p>)}
      {audit.profile.scope === "Ya" && role === "Konsultan" && <p className="alert info">Lingkup sudah disetujui. Mengubah profil membatalkan persetujuan itu.</p>}
      <datalist id="team">{Object.values(TEAM).map((name) => <option key={name} value={name} />)}</datalist>
      {sections.map((section) => (
        <section className="card pad" key={section}>
          <h2>{section.replace(/^[A-Z]\. /, "")}</h2>
          <div className="profile-grid">{questions.filter((q) => q.section === section).map((q) => <Field key={q.key} data={data} question={q} role={role} />)}</div>
          {section.startsWith("D.") && answers.peran && role === "Konsultan" && (
            <p><button type="button" className="btn small" onClick={() => void copy()}>Buat Salinan untuk Peran Lain</button> <span className="muted small">Audit kedua memakai bukti yang sama.</span></p>
          )}
        </section>
      ))}
      <LeadApproval data={data} role={role} />
    </div>
  );
}
