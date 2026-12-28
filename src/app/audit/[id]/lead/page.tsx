import { LeadPage } from "@/ui/lead-page";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  return <LeadPage id={(await params).id} />;
}
