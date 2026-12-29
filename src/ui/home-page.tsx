"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { activeControls, controlViews, stages, type Audit, type Role, type Workspace } from "@/audit-engine";
import { getLibrary } from "@/library";
import { DEMOS, demoSteps } from "./demo";
import { scenarioSteps } from "./demo-scenarios";
import { Choices, Dialog, Notice } from "./parts";
import { Header } from "./shell";
import { clearAll, dispatch, dispatchAs, useRole, useWorkspace } from "./store";
import { formatDate } from "./words";

/** Where an audit stands, in the same words as the stages on its own page. */
function stageOf(audit: Audit, ws: Workspace): string {
  const library = getLibrary(audit.libraryVersion);
  if (!library) return "";
  const ctx = { library, evidence: ws.evidence[audit.engagementId] ?? {}, validations: ws.validations };
  const list = stages(ctx, audit, controlViews(ctx, audit, activeControls(library, audit)));
  const now = list.find((s) => !s.done);
  return now ? `${now.name}: ${now.note.toLowerCase()}` : "Laporan terbit";
}

export function HomePage() {
  const { status, ws } = useWorkspace();
  const [role, setRole] = useRole();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [clearing, setClearing] = useState(false);
  if (status !== "ready") return <Notice status={status} />;
  const audits = Object.values(ws.audits).sort((a, b) => b.createdAt.localeCompare(a.createdAt) || (a.profile.nama ?? "").localeCompare(b.profile.nama ?? ""));

  const create = async () => {
    const auditId = crypto.randomUUID();
    const message = await dispatch(role, { type: "createAudit", auditId });
    if (message) setError(message);
    else router.push(`/audit/profil?id=${auditId}`);
  };
  const demo = async (kind: keyof typeof DEMOS) => {
    const auditId = crypto.randomUUID();
    const message = await dispatchAs(demoSteps(kind, auditId));
    if (message) setError(message);
    else router.push(`/audit?id=${auditId}`);
  };

  const samples = (Object.keys(DEMOS) as (keyof typeof DEMOS)[]).sort((a) => (a === "snap" ? -1 : 1))
    .map((k) => <button key={k} type="button" className={k === "snap" && !audits.length ? "btn primary" : "btn"} onClick={() => void demo(k)}>Contoh {DEMOS[k]}</button>);

  return (
    <div className="page narrow">
      <Header title="Daftar Audit" subtitle="Tahap uji coba. Jangan memasukkan data klien sungguhan.">{role !== "Klien" && <Link className="pill" href="/kalender">Kalender dan Insiden</Link>}</Header>
      <main className="stack">
        {audits.length === 0 && (
          <section className="card pad stack start">
            <h2>Mulai dari Audit Contoh</h2>
            <p className="muted">Isinya fiktif, jadi aman untuk salah. SNAP paling singkat.</p>
            <div className="stack tight"><span className="label">Anda bekerja sebagai</span><Choices label="Anda bekerja sebagai" options={["Junior", "Konsultan", "Lead"] as Role[]} value={role} onPick={(r) => { if (r) setRole(r); }} /></div>
            <div className="row">{samples}</div>
            <ol className="muted">
              <li>Tekan Lanjutkan. Aplikasi memilih kontrol berikutnya.</li>
              <li>Isi satu langkah, lalu langkah berikutnya terbuka sendiri.</li>
              <li>Kirim ke Lead untuk disetujui.</li>
            </ol>
          </section>
        )}
        <div className="row">
          <button type="button" className={audits.length ? "btn primary" : "btn"} disabled={role !== "Konsultan"} onClick={() => void create()}>Audit Baru</button>
          {audits.length > 0 && samples}
          {role !== "Konsultan" && <span className="muted small">Audit baru dibuat oleh konsultan.</span>}
        </div>
        {audits.length > 0 && (
          <section className="card group" aria-label="Audit">
            {audits.map((a) => (
              <Link key={a.id} className="item queue" href={`/audit?id=${a.id}`}>
                <span className="item-text"><b>{a.profile.nama || "Audit Baru"}</b><span className="muted small">{[a.profile.jenis, a.profile.peran].filter(Boolean).join(" · ") || "Profil belum diisi"}</span></span>
                <span className="small audit-stage">{stageOf(a, ws)}<br /><span className="muted">Dibuat {formatDate(a.createdAt)}</span></span>
              </Link>
            ))}
          </section>
        )}
        <details className="card pad">
          <summary>Data untuk Uji Coba</summary>
          <p className="muted">Memuat 16 audit fiktif dengan keadaan berbeda, sesuai lembar use case. Untuk mengulang uji dari awal, hapus semua data dulu.</p>
          <div className="row">
            <button type="button" className="btn" onClick={() => void dispatchAs(scenarioSteps(() => crypto.randomUUID())).then(setError)}>Muat Data Uji</button>
            {audits.length > 0 && <button type="button" className="link" onClick={() => setClearing(true)}>Hapus Semua Data</button>}
          </div>
        </details>
        {error && <p className="error" role="alert">{error}</p>}
      </main>
      {clearing && (
        <Dialog labelledBy="clear-title" onClose={() => setClearing(false)}>
          <div className="panel-body stack">
            <h2 id="clear-title">Hapus Semua Data?</h2>
            <p>{audits.length} audit di browser ini, termasuk riwayat dan validasi pasal, akan dihapus. Ini tidak bisa dibatalkan.</p>
            <div className="row">
              <button type="button" className="btn primary" onClick={() => void clearAll().then((m) => { setError(m); setClearing(false); })}>Hapus {audits.length} Audit</button>
              <button type="button" className="btn" onClick={() => setClearing(false)}>Batal</button>
            </div>
          </div>
        </Dialog>
      )}
    </div>
  );
}
