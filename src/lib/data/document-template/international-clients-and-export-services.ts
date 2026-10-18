import { PermanentSubCategoryItem, MasterCategoryDefinition } from "./types";

export const PERMANENT_INTERNATIONAL_CLIENTS_AND_EXPORT_SERVICES_SUB_CATEGORIES: PermanentSubCategoryItem[] = [
  {
    "name": "International Client Onboarding Form",
    "subtitle": "Collect overseas client details"
  },
  {
    "name": "International Service Agreement",
    "subtitle": "Define cross-border services"
  },
  {
    "name": "Currency & Payment Terms Schedule",
    "subtitle": "Define billing currency and payment terms"
  },
  {
    "name": "Foreign Client Invoice Template",
    "subtitle": "Invoice international customers"
  },
  {
    "name": "Export Service Evidence Checklist",
    "subtitle": "Retain evidence supporting tax treatment"
  },
  {
    "name": "Foreign Remittance Record",
    "subtitle": "Record incoming foreign-currency payments"
  },
  {
    "name": "Bank Remittance Advice Register",
    "subtitle": "Track bank remittance evidence"
  },
  {
    "name": "International Tax Review Checklist",
    "subtitle": "Identify cross-border tax issues"
  },
  {
    "name": "Country-specific Contract Review Checklist",
    "subtitle": "Flag jurisdiction-specific requirements"
  },
  {
    "name": "International Data Transfer Checklist",
    "subtitle": "Review cross-border data handling"
  },
  {
    "name": "Foreign Contractor Agreement",
    "subtitle": "Engage overseas contractors"
  },
  {
    "name": "International Client Compliance Register",
    "subtitle": "Track relevant client obligations"
  }
];

export const INTERNATIONAL_CLIENTS_AND_EXPORT_SERVICES_CATEGORY: MasterCategoryDefinition = {
  name: "International Clients & Export Services",
  description: "Overseas client agreements, currency terms, export evidence, foreign remittances, and tax checklists.",
  icon: "Globe2",
  color: "#0284C7",
  subCategories: PERMANENT_INTERNATIONAL_CLIENTS_AND_EXPORT_SERVICES_SUB_CATEGORIES,
};
