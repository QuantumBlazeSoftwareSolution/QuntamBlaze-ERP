import { Metadata } from "next";
import { getTemplateCategoriesAction } from "@/app/actions/templateActions";
import { TemplatesPageClient } from "@/components/dashboard/templates/TemplatesPageClient";

export const metadata: Metadata = {
  title: "Document Templates | QuantumBlaze ERP",
  description: "Company document templates vault integrated with Google Drive.",
};

export default async function TemplatesPage() {
  const result = await getTemplateCategoriesAction();
  const initialCategories = result.success ? result.categories : [];

  return <TemplatesPageClient initialCategories={initialCategories} />;
}

