"use client";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import logo from "../../public/mascots/capio-logo.jpeg";
import { totalXp, type Role } from "@/audit-engine";
import { TEAM } from "./demo";
import { Badge } from "./parts";
import { ROLES, useRole, type AuditData } from "./store";
import { ROLE_HELP } from "./words";

export function Header({ title, subtitle, data, children }: { title: string; subtitle?: string; data?: AuditData; children?: ReactNode }) {
  const [role, setRole] = useRole();
  return (
    <header className="header">
      <Link href="/" aria-label="Daftar Audit"><Image src={logo} alt="Capio" width={96} height={32} priority /></Link>
      <div className="grow"><h1>{title}</h1>{subtitle && <p className="muted small">{subtitle}</p>}</div>
      <Badge tone="warning">Data fiktif</Badge>
      {children}
      <details className="menu">
        <summary>{TEAM[role]} · {role}</summary>
        <div className="menu-body">
          <label className="field"><span>Peran untuk demo</span>
            <select value={role} onChange={(e) => setRole(e.target.value as Role)}>{ROLES.map((r) => <option key={r}>{r}</option>)}</select>
          </label>
          <p className="small muted">{ROLE_HELP[role]}</p>
          {data && (role === "Konsultan" || role === "Lead") && <p className="small">XP audit ini: <b>{totalXp(data.library, data.audit, data.views)}</b><br /><span className="muted">Hanya terlihat oleh konsultan dan Lead. Putusan tidak memengaruhi XP.</span></p>}
        </div>
      </details>
    </header>
  );
}
