"use client";
import { useSearchParams } from "next/navigation";
import { Suspense, type ComponentType } from "react";
import { Notice } from "./parts";
import { PortalPage } from "./portal-page";
import { useAudit, useRole } from "./store";

function FromQuery({ screen: Screen }: { screen: ComponentType<{ id: string }> }) {
  const id = useSearchParams().get("id") ?? "";
  const [role] = useRole();
  // The client gets the portal at every address of an audit, so no internal screen can open by accident.
  if (role === "Klien") return <Portal key={id} id={id} />;
  // A new audit gets a fresh screen: no open form or filter carries over.
  return <Screen key={id} id={id} />;
}

function Portal({ id }: { id: string }) {
  const { status, data } = useAudit(id);
  return data ? <PortalPage data={data} /> : <Notice status={status === "ready" ? "missing" : status} />;
}

/** Audit ids exist only in the browser, so they live in the query. That also lets the app be exported as static files. */
export function withAuditId(screen: ComponentType<{ id: string }>) {
  return function Page() {
    return <Suspense fallback={<div className="page"><p role="status">Memuat…</p></div>}><FromQuery screen={screen} /></Suspense>;
  };
}
