"use client";
import Link from "next/link";
import { useState } from "react";
import {
  jakartaDate, pendingQaChecks, positiveConclusion, readyForQa, reportCanIssue, reportConclusion, reportDueDate, visibleProfile, type Action, type QaResult, type Role, type Signer,
} from "@/audit-engine";
import { TEAM } from "./demo";
import { Badge, Choices, NoteForm, Notice } from "./parts";
import { Header } from "./shell";
import { ReportPack } from "./report-pack-panel";
import { dispatch, useAudit, useRole, useWorkspace, type AuditData } from "./store";
import { DECISION_TONE, formatDate, formatTime, QA_PLACE } from "./words";

export function ReleasePage({ id }: { id: string }) {
  const { status, data } = useAudit(id);
  const [role] = useRole();
  if (!data) return <Notice status={status === "ready" ? "missing" : status} />;
  return (
    <div className="page narrow">
      <Header title="QA dan Rilis" subtitle={data.audit.profile.nama} data={data}><Link className="pill" href={`/audit?id=${id}`}>Daftar Periksa</Link></Header>
      <main className="stack">
        <Issued data={data} role={role} />
        <Decisions data={data} />
        <Ruling data={data} role={role} />
        <Checks data={data} role={role} />
        <Approvals data={data} role={role} />
        <section className="card pad stack" aria-labelledby="pack"><h2 id="pack">Bahan Laporan untuk AI</h2><ReportPack data={data} /></section>
      </main>
    </div>
  );
}

function Issued({ data: { audit }, role }: { data: AuditData; role: Role }) {
  const { issued } = audit.release;
  const { ws } = useWorkspace();
  if (!issued) return null;
  const holidays = Object.keys(ws.holidays);
  const due = reportDueDate(audit.profile.jenis ?? "", jakartaDate(new Date(issued.at)), holidays);
  return (
    <section className="card pad stack">
      <div className="row"><h2 className="grow">Laporan Sudah Terbit</h2><Badge tone="success">Terbit</Badge></div>
      <p>Ditandai terbit oleh {issued.by}, {formatTime(issued.at)}. Kesimpulan positif: <b>{issued.conclusion}</b>.</p>
      {due && <p>Batas penyampaian laporan: <b>{formatDate(due)}</b>, 10 hari kerja setelah selesai.{!holidays.some((d) => d.startsWith(due.slice(0, 4))) && <span className="muted"> Libur resmi {due.slice(0, 4)} belum diisi di <Link className="link" href="/kalender">Kalender</Link>, jadi tanggal ini bisa bergeser.</span>}</p>}
      <p className="muted">Audit ini terkunci. Yang masih bisa diubah hanya tindak lanjut temuan.</p>
      {role === "Lead" && (
        <details><summary>Buka Kembali Audit</summary>
          <p className="muted small">Semua persetujuan laporan dibatalkan dan QA harus memeriksa ulang.</p>
          <NoteForm label="Alasan membuka kembali" button="Buka Kembali" onSubmit={(reason) => dispatch(role, { type: "reopen", auditId: audit.id, reason })} />
        </details>
      )}
    </section>
  );
}

function Decisions({ data: { audit, ctx } }: { data: AuditData }) {
  const { issued } = audit.release;
  const conclusion = issued ? { answer: issued.conclusion, reasons: issued.reasons } : reportConclusion(ctx, audit);
  const rows = [
    { name: "Siap untuk QA", ...readyForQa(ctx, audit) },
    { name: "Laporan boleh terbit", ...reportCanIssue(ctx, audit) },
    { name: "Kesimpulan positif", ...conclusion },
  ];
  return (
    <section className="card group" aria-labelledby="decisions">
      <h2 className="pad" id="decisions">Tiga Keputusan</h2>
      {rows.map((r) => (
        <div className="decision" key={r.name}>
          <b>{r.name}</b>
          <span><Badge tone={DECISION_TONE[r.answer] ?? "neutral"}>{r.answer}</Badge></span>
          <ul className="muted small">{r.reasons.map((x) => <li key={x}>{x}</li>)}</ul>
        </div>
      ))}
      <p className="pad muted small">Hasil audit tidak menjamin penerimaan oleh regulator.</p>
    </section>
  );
}

/** Only when the rules leave the conclusion to the Lead. */
function Ruling({ data: { audit, ctx }, role }: { data: AuditData; role: Role }) {
  const [answer, setAnswer] = useState<"Ya" | "Tidak" | "">("");
  if (audit.release.issued || positiveConclusion(ctx, audit).answer !== "Putusan Lead") return null;
  const { ruling } = audit.release;
  return (
    <section className="card pad stack" aria-labelledby="ruling">
      <h2 id="ruling">Putusan Lead atas Kesimpulan</h2>
      {ruling ? <p>{ruling.by} memutuskan <b>{ruling.answer}</b>, {formatTime(ruling.at)}. Alasan: {ruling.reason}</p> : <p className="muted">Ada hasil yang harus ditimbang Lead. Apakah kesimpulan audit ini positif?</p>}
      {role === "Lead" && (
        <>
          <Choices label="Kesimpulan positif" options={["Ya", "Tidak"] as const} value={answer} onPick={setAnswer} />
          {answer && <NoteForm label="Alasan putusan" button="Simpan Putusan" onSubmit={async (reason) => {
            const message = await dispatch(role, { type: "setRuling", auditId: audit.id, answer, reason });
            if (!message) setAnswer("");
            return message;
          }} />}
        </>
      )}
    </section>
  );
}

const RESULTS: QaResult[] = ["Lulus", "Tidak lulus", "Tidak berlaku"];
const RESULT_TONE = { Lulus: "success", "Tidak lulus": "danger", "Tidak berlaku": "neutral" } as const;

function Checks({ data, role }: { data: AuditData; role: Role }) {
  const { audit, ctx, library } = data;
  const pending = new Set(pendingQaChecks(ctx, audit).map((c) => c.no));
  const total = library.qa_checks.length;
  const ready = readyForQa(ctx, audit).answer === "Ya";
  const [asking, setAsking] = useState<{ no: number; result: QaResult } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const editable = role === "QA" && ready && !audit.release.issued;
  const save = (no: number, result: QaResult, reason: string) => dispatch(role, { type: "setQa", auditId: audit.id, no, result, reason });
  const pick = (no: number, result: QaResult | "") => {
    if (!result) return;
    setAsking(result === "Lulus" ? null : { no, result });
    if (result === "Lulus") void save(no, result, "").then(setError);
  };
  return (
    <section className="card group" aria-labelledby="checks">
      <div className="pad">
        <h2 id="checks">Pemeriksaan QA</h2>
        <p className="muted">{total - pending.size} dari {total} beres. {editable ? "Periksa satu per satu. Hasil selain Lulus perlu alasan." : !ready ? "Terkunci sampai audit siap untuk QA." : "Diisi oleh QA yang tidak mengerjakan audit ini."}</p>
        {error && <p className="error" role="alert">{error}</p>}
      </div>
      {library.qa_checks.map((c) => {
        const answer = audit.qa[c.no];
        const chosen = asking?.no === c.no ? asking.result : answer?.result ?? "";
        return (
          <div className="document" key={c.no} role="group" aria-label={`Pemeriksaan ${c.no}`}>
            <div className="row top nowrap"><p className="grow"><b>{c.no}. {c.check}</b></p>
              {answer?.stale ? <Badge tone="warning">Cek ulang</Badge> : answer ? <Badge tone={RESULT_TONE[answer.result]}>{answer.result}</Badge> : <Badge tone="neutral">Belum dicek</Badge>}
            </div>
            <p className="muted small">{c.how}. Lihat di: {QA_PLACE[c.no]}.</p>
            {editable && <Choices label={`Hasil pemeriksaan ${c.no}`} options={RESULTS} value={answer?.stale && asking?.no !== c.no ? "" : chosen} onPick={(r) => pick(c.no, r)} />}
            {asking?.no === c.no && <NoteForm key={asking.result} label="Alasan" button="Simpan" onCancel={() => setAsking(null)} onSubmit={async (reason) => {
              const message = await save(c.no, asking.result, reason);
              if (!message) setAsking(null);
              return message;
            }} />}
            {answer?.reason && <p className="small">Alasan: {answer.reason}</p>}
            {answer?.checked && <p className="muted small">{answer.stale ? `Audit berubah setelah dicek ${answer.checked.by}, ${formatTime(answer.checked.at)}. Hasil sebelumnya: ${answer.result}.` : `${answer.checked.by}, ${formatTime(answer.checked.at)}`}</p>}
          </div>
        );
      })}
    </section>
  );
}

const SIGNERS: { as: Signer; role: Role; name: string; field: string }[] = [
  { as: "lead", role: "Lead", name: "Lead", field: "lead" }, { as: "qa", role: "QA", name: "QA", field: "qa" }, { as: "signatory", role: "Penandatangan", name: "Penandatangan", field: "pd" },
];

function Approvals({ data, role }: { data: AuditData; role: Role }) {
  const { audit, ctx, library } = data;
  const [error, setError] = useState<string | null>(null);
  const { release } = audit;
  const { answers } = visibleProfile(library, audit.profile);
  const can = reportCanIssue(ctx, audit).answer === "Ya";
  const run = (action: Action) => void dispatch(role, action).then(setError);
  return (
    <section className="card group" aria-labelledby="approvals">
      <div className="pad"><h2 id="approvals">Persetujuan Laporan</h2><p className="muted">Urutannya Lead, QA, lalu Penandatangan. Perubahan isi audit membatalkan semua persetujuan.</p></div>
      {SIGNERS.map((s) => {
        const stamp = release[s.as];
        return (
          <div className="document row" key={s.as}>
            <p className="grow"><b>{s.name}</b><br /><span className="muted small">{stamp ? `${stamp.by}, ${formatTime(stamp.at)}` : `Di profil: ${answers[s.field] || "belum diisi"}`}</span></p>
            {stamp ? <Badge tone="success">Disetujui</Badge> : role === s.role ? <button type="button" className="btn small" onClick={() => run({ type: "sign", auditId: audit.id, as: s.as })}>Setujui sebagai {TEAM[role]}</button> : <Badge tone="neutral">Belum</Badge>}
          </div>
        );
      })}
      {!release.issued && (
        <div className="document">
          <div className="row">
            {role === "Lead" && <button type="button" className="btn primary" disabled={!can} onClick={() => run({ type: "issueReport", auditId: audit.id })}>Tandai Laporan Terbit</button>}
            <span className="muted small grow">{can ? "Semua syarat terpenuhi. Lead bisa menandai laporan terbit." : "Belum bisa terbit. Lihat alasannya di Tiga Keputusan."}</span>
          </div>
        </div>
      )}
      {error && <p className="error pad" role="alert">{error}</p>}
    </section>
  );
}
