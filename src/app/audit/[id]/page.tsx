import { AuditPage } from "@/ui/audit-page";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  return <AuditPage id={(await params).id} />;
}
