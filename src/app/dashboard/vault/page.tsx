import { Metadata } from "next";
import { getGDriveVaultContentsAction } from "@/app/actions/gdriveActions";
import { VaultPageClient } from "@/components/dashboard/vault/VaultPageClient";

export const metadata: Metadata = {
  title: "Cloud Vault | QuantumBlaze ERP",
  description: "Live synchronized Google Drive files and folder directory.",
};

export default async function VaultPage() {
  const result = await getGDriveVaultContentsAction();

  return (
    <VaultPageClient
      initialBaseFolderId={result.baseFolderId}
      initialBaseFolderName={result.baseFolderName}
      initialIsConnected={result.isConnected}
      initialItems={result.items || []}
      initialError={result.error}
    />
  );
}
