import LeadsPageClient from "@/components/dashboard/leads/LeadsPageClient";
import { getLeadsAction } from "@/app/actions/leadActions";

export const dynamic = "force-dynamic";

export default async function LeadsPage() {
  const result = await getLeadsAction();
  const leads = result.success ? result.leads : [];

  return <LeadsPageClient initialLeads={leads} />;
}
