import Link from "next/link";
import { nextStep, stages, type Role, type StageKey } from "@/audit-engine";
import type { AuditData } from "./store";

export type Tab = "kontrol" | "bukti" | "temuan";

/** The path from profile to report. It shows where the audit stands and is also the main navigation. */
export function StageNav({ data, tab, onTab, onProfile }: { data: AuditData; tab: Tab; onTab: (tab: Tab) => void; onProfile: () => void }) {
  const list = stages(data.ctx, data.audit, data.views);
  const current = list.find((s) => !s.done)?.key;
  return (
    <nav className="stages card" aria-label="Tahap audit">
      {list.map((s) => {
        const props = { className: "stage", "data-state": s.done ? "done" : s.key === current ? "current" : "open" };
        const content = <><span className="stage-name"><span className="dot" aria-hidden="true">{s.done ? "✓" : ""}</span>{s.name}</span><span className="muted small">{s.note}</span></>;
        if (s.key === "rilis") return <Link key={s.key} {...props} href={`/audit/rilis?id=${data.audit.id}`}>{content}</Link>;
        if (s.key === "profil") return <button key={s.key} type="button" {...props} onClick={onProfile}>{content}</button>;
        const key: Exclude<StageKey, "profil" | "rilis"> = s.key;
        return <button key={key} type="button" {...props} aria-pressed={tab === key} onClick={() => onTab(key)}>{content}</button>;
      })}
    </nav>
  );
}

export function NextStepButton({ data, role, onControl, onFinding }: { data: AuditData; role: Role; onControl: (id: string) => void; onFinding: (id: string) => void }) {
  const { open, label, reason } = nextStep(data.ctx, data.audit, data.views, role);
  if (!open && !reason) return null;
  const id = data.audit.id;
  return (
    <div className="next">
      {open && (open.kind === "control" || open.kind === "finding"
        ? <button type="button" className="btn primary" onClick={() => (open.kind === "control" ? onControl : onFinding)(open.id)}>{label}</button>
        : <Link className="btn primary" href={`/audit/${open.kind}?id=${id}`}>{label}</Link>)}
      <p className="muted small">{reason}</p>
    </div>
  );
}
