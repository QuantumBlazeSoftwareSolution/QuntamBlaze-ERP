import { getCallCenterDataAction } from "@/app/actions/callCenterActions";
import { CallCenterClient } from "@/components/dashboard/call-center/CallCenterClient";
import { AlertCircle } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function CallCenterPage() {
  const result = await getCallCenterDataAction();

  if (!result.success || !result.data) {
    return (
      <div className="max-w-lg mx-auto mt-16 bg-surface-white border border-border rounded-2xl p-8 text-center space-y-3">
        <div className="w-12 h-12 rounded-full bg-red-500/10 text-red-500 flex items-center justify-center mx-auto">
          <AlertCircle className="w-6 h-6" />
        </div>
        <h1 className="text-lg font-semibold text-text-primary">Unable to Load Call Center</h1>
        <p className="text-sm text-text-secondary">
          {result.error || "Please sign in or try again shortly."}
        </p>
      </div>
    );
  }

  return <CallCenterClient initialData={result.data} />;
}
