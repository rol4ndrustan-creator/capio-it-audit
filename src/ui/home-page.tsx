"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { DEMOS, demoSteps } from "./demo";
import { Notice } from "./parts";
import { Header } from "./shell";
import { dispatch, dispatchAs, useRole, useWorkspace } from "./store";
import { formatDate } from "./words";

export function HomePage() {
  const { status, ws } = useWorkspace();
  const [role] = useRole();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  if (status !== "ready") return <Notice status={status} />;
  const audits = Object.values(ws.audits).sort((a, b) => b.createdAt.localeCompare(a.createdAt));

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

  return (
    <div className="page narrow">
      <Header title="Daftar Audit" subtitle="Tahap uji coba. Jangan memasukkan data klien sungguhan." />
      <main className="stack">
        {audits.length > 0 && (
          <section className="card group" aria-label="Audit">
            {audits.map((a) => (
              <Link key={a.id} className="item queue" href={`/audit?id=${a.id}`}>
                <span className="item-text"><b>{a.profile.nama || "Audit Baru"}</b><span className="muted small">{[a.profile.jenis, a.profile.peran].filter(Boolean).join(" · ") || "Profil belum diisi"}</span></span>
                <span className="muted small">{formatDate(a.createdAt)}</span>
              </Link>
            ))}
          </section>
        )}
        {!audits.length && <p className="card pad">Belum ada audit di browser ini. Mulai dengan contoh, atau buat audit baru.</p>}
        <div className="row">
          <button type="button" className="btn primary" disabled={role !== "Konsultan"} onClick={() => void create()}>Audit Baru</button>
          {(Object.keys(DEMOS) as (keyof typeof DEMOS)[]).map((k) => <button key={k} type="button" className="btn" onClick={() => void demo(k)}>Contoh {DEMOS[k]}</button>)}
          {role !== "Konsultan" && <span className="muted small">Audit baru dibuat oleh konsultan.</span>}
        </div>
        {error && <p className="error" role="alert">{error}</p>}
      </main>
    </div>
  );
}
