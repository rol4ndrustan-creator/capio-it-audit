"use client";
import { useSearchParams } from "next/navigation";
import { Suspense, type ComponentType } from "react";

function FromQuery({ screen: Screen }: { screen: ComponentType<{ id: string }> }) {
  const id = useSearchParams().get("id") ?? "";
  // A new audit gets a fresh screen: no open form or filter carries over.
  return <Screen key={id} id={id} />;
}

/** Audit ids exist only in the browser, so they live in the query. That also lets the app be exported as static files. */
export function withAuditId(screen: ComponentType<{ id: string }>) {
  return function Page() {
    return <Suspense fallback={<div className="page"><p role="status">Memuat…</p></div>}><FromQuery screen={screen} /></Suspense>;
  };
}
