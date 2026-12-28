"use client";
import Link from "next/link";
import { Notice } from "./parts";
import { ProfileForm } from "./profile-form";
import { Header } from "./shell";
import { useAudit, useRole } from "./store";

export function ProfilePage({ id }: { id: string }) {
  const { status, data } = useAudit(id);
  const [role] = useRole();
  if (!data) return <Notice status={status === "ready" ? "missing" : status} />;
  return (
    <div className="page narrow">
      <Header title="Profil Audit" subtitle="Jawaban tersimpan otomatis. Pertanyaan yang tidak perlu akan hilang sendiri." data={data} />
      <main className="stack">
        <ProfileForm data={data} role={role} />
        <p><Link className="btn primary" href={`/audit?id=${id}`}>Buka Daftar Periksa</Link></p>
      </main>
    </div>
  );
}
