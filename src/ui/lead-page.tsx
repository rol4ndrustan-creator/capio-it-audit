"use client";
import Link from "next/link";
import { useState } from "react";
import { activeControls, findingStep, profileReady, requestedEvidence, textKey, type ControlView, type Role } from "@/audit-engine";
import help from "../../data/help-draft.json";
import { ControlPanel } from "./control-panel";
import { FindingPanel } from "./finding-panel";
import { NoteForm, Notice, SidePanel } from "./parts";
import { usePlace } from "./place";
import { LeadApproval } from "./profile-form";
import { Header } from "./shell";
import { dispatch, useAudit, useRole, useWorkspace, type AuditData } from "./store";

/** "Lead: baca pasal" reads oddly to the Lead. */
const leadTask = (message: string) => { const t = message.replace("Lead: ", ""); return t[0].toUpperCase() + t.slice(1); };

export function LeadPage({ id }: { id: string }) {
  const { status, data } = useAudit(id);
  const [role] = useRole();
  if (!data) return <Notice status={status === "ready" ? "missing" : status} />;
  return (
    <LeadScreen data={data} role={role} />
  );
}

const FINDING = "temuan-";

function LeadScreen({ data, role }: { data: AuditData; role: Role }) {
  const { audit, views } = data;
  const { open, wide, go, close } = usePlace();
  const waiting = views.filter((v) => v.group === "Menunggu Lead");
  const isFinding = !!open?.startsWith(FINDING);
  const view = role === "Lead" ? views.find((v) => v.control.id === open?.replace(FINDING, "")) : undefined;
  const finding = view && isFinding ? audit.findings[view.control.id] : undefined;
  const at = waiting.findIndex((v) => v.control.id === open);
  const show = (id: string) => go({ open: id });
  const move = (v?: ControlView) => (v ? show(v.control.id) : close());
  const panel = !view ? null
    : finding ? <FindingPanel key={open} data={data} view={view} finding={finding} role="Lead" onClose={close} onControl={() => show(view.control.id)} onNext={(id) => show(FINDING + id)} />
    : isFinding ? null
    : <ControlPanel data={data} view={view} role="Lead" hideVerdict={false} onStep={(d) => { if (waiting[at + d]) show(waiting[at + d].control.id); }} onFinding={() => show(FINDING + view.control.id)}
        onDone={() => move(waiting[at + 1] ?? waiting[at - 1])} onClose={close} />;
  return (
    <div className="page board-page" data-panel={!!panel || undefined}>
      <div inert={!!panel && !wide}>
        <Header title="Antrean Lead" subtitle={audit.profile.nama} data={data}><Link className="pill" href={`/audit?id=${audit.id}`}>Daftar Periksa</Link></Header>
        <main className="stack">{role === "Lead" ? <Queue data={data} open={open} show={show} /> : <p className="card pad">Halaman ini untuk Lead. Untuk demo, ganti peran di kanan atas.</p>}</main>
      </div>
      {panel && <SidePanel labelledBy={isFinding ? "finding-title" : "panel-title"} subject={open!} onClose={close}>{panel}</SidePanel>}
    </div>
  );
}

function Queue({ data, open, show }: { data: AuditData; open: string | null; show: (id: string) => void }) {
  const { audit, library, ctx, views } = data;
  const [message, setMessage] = useState("");
  const waiting = views.filter((v) => v.group === "Menunggu Lead");
  const questions = views.filter((v) => v.work.question && !v.work.question.answer);
  const inFindings = views.filter((v) => audit.findings[v.control.id] && !audit.release.issued && findingStep(audit.findings[v.control.id]) === "Menunggu Lead");
  const toVerify = views.filter((v) => { const f = audit.findings[v.control.id]; return f?.released && f.repairEvidence && f.status !== "Closed terverifikasi"; });
  const validated = Object.keys(ctx.validations).length;
  const row = (key: string, id: string, title: string, note: string) => (
    <button key={key} type="button" className="item queue" aria-current={key === open || undefined} onClick={() => show(key)}><span className="muted">{id}</span><span className="item-text"><span>{title}</span><span className="muted small">{note}</span></span></button>
  );
  const findingRow = (id: string, title: string, note: string) => row(FINDING + id, id, title, note);

  return (
    <>
      {!profileReady(library, audit) && <LeadApproval data={data} role="Lead" />}
      {questions.length > 0 && <section className="card group"><h2 className="pad">Pertanyaan ({questions.length})</h2>{questions.map((v) => row(v.control.id, v.control.id, v.control.title, v.work.question!.text))}</section>}
      <section className="card group">
        <h2 className="pad">Menunggu Tinjauan ({waiting.length})</h2>
        {!waiting.length && <p className="pad muted">Belum ada kontrol yang dikirim.</p>}
        {library.sessions.map((s) => {
          const list = waiting.filter((v) => v.control.session === s.id);
          return list.length > 0 && <div key={s.id}><h3 className="pad">{s.name}</h3>{list.map((v) => row(v.control.id, v.control.id, v.control.title, `${v.work.verdict} · ${leadTask(v.status.message)}`))}</div>;
        })}
      </section>
      {inFindings.length > 0 && <section className="card group"><h2 className="pad">Temuan Menunggu Rilis ({inFindings.length})</h2>{inFindings.map((v) => findingRow(v.control.id, v.control.title, v.group === "Lengkap" ? "Siap ditinjau" : "Setujui kontrolnya dulu"))}</section>}
      {toVerify.length > 0 && <section className="card group"><h2 className="pad">Perbaikan Perlu Diverifikasi ({toVerify.length})</h2>{toVerify.map((v) => findingRow(v.control.id, v.control.title, "Bukti perbaikan sudah ada"))}</section>}
      {!audit.release.issued && <ScopeChanges data={data} />}
      <ClientTexts data={data} />
      <section className="card pad">
        <h2>Validasi untuk Demo</h2>
        <p className="muted">Hanya untuk mencoba alur. Tombol ini tidak berarti pasal sudah dibaca, dan akan dihapus sebelum dipakai untuk audit nyata.</p>
        <p><button type="button" className="btn" onClick={() => void dispatch("Lead", { type: "validateAllDemo", auditId: audit.id }).then((e) => setMessage(e ?? "Semua pasal ditandai tervalidasi (demo)."))}>Validasi Semua untuk Demo</button> <span className="muted small" role="status">{message || `${validated} pasal sudah divalidasi`}</span></p>
      </section>
    </>
  );
}

/** The client reads an explanation only after a Lead has approved it. */
function ClientTexts({ data: { audit, library, views } }: { data: AuditData }) {
  const { ws } = useWorkspace();
  const [error, setError] = useState<string | null>(null);
  const texts = help.evidence as Record<string, { why: string; contains: string; example: string }>;
  const codes = requestedEvidence(views.map((v) => v.control));
  const open = codes.filter((c) => !ws.clientTexts[textKey(library.meta.version, c)]);
  const approve = (list: string[], demo: boolean) => void dispatch("Lead", { type: "approveText", auditId: audit.id, codes: list, demo }).then(setError);
  return (
    <section className="card group">
      <div className="pad">
        <h2>Teks untuk Klien</h2>
        <p className="muted">{codes.length - open.length} dari {codes.length} penjelasan dokumen disetujui. Klien hanya melihat penjelasan yang sudah Anda setujui.</p>
        {error && <p className="error" role="alert">{error}</p>}
      </div>
      {open.length > 0 && (
        <details className="pad">
          <summary>Periksa {open.length} Penjelasan</summary>
          <p className="row"><button type="button" className="btn small" onClick={() => approve(open, true)}>Setujui Semua untuk Demo</button><span className="muted small">Hanya untuk mencoba alur. Tidak berarti teksnya sudah dibaca.</span></p>
          {open.map((code) => (
            <div className="document" key={code}>
              <p><b>{library.evidence.find((e) => e.code === code)!.name}</b> <span className="muted small">{code}</span></p>
              <p>{texts[code].why}</p>
              <p className="muted small">File yang baik: {texts[code].contains} Contoh: {texts[code].example}.</p>
              <div><button type="button" className="btn small" aria-label={`Setujui teks ${code}`} onClick={() => approve([code], false)}>Setujui Teks</button></div>
            </div>
          ))}
        </details>
      )}
    </section>
  );
}

/** Controls the Lead moved in or out of scope, always with a reason. */
function ScopeChanges({ data: { audit, library } }: { data: AuditData }) {
  const [added, setAdded] = useState("");
  const active = new Set(activeControls(library, audit).map((c) => c.id));
  const changes = Object.entries(audit.leadScope);
  const set = (controlId: string, decision: "in" | null, reason: string) => dispatch("Lead", { type: "setLeadScope", auditId: audit.id, controlId, decision, reason });
  return (
    <section className="card pad stack">
      <h2>Perubahan Lingkup</h2>
      {changes.map(([id, c]) => <p key={id} className="row"><span className="grow">{id} {c.decision === "in" ? "ditambahkan" : "dikeluarkan"}: {c.reason}</span><button type="button" className="btn small" onClick={() => void set(id, null, "")}>Ikuti Aturan Lagi</button></p>)}
      <details>
        <summary>Tambah Kontrol ke Lingkup</summary>
        <label className="field"><span>Kontrol</span>
          <select value={added} onChange={(e) => setAdded(e.target.value)}><option value="">Pilih</option>{library.controls.filter((c) => !active.has(c.id)).map((c) => <option key={c.id} value={c.id}>{c.id} {c.title}</option>)}</select>
        </label>
        {added && <NoteForm label="Alasan" button="Tambahkan" onSubmit={async (reason) => { const m = await set(added, "in", reason); if (!m) setAdded(""); return m; }} />}
      </details>
    </section>
  );
}
