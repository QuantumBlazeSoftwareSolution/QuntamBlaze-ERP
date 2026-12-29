import { PermanentSubCategoryItem, MasterCategoryDefinition } from "./types";

export const PERMANENT_DATA_PROTECTION_AND_PRIVACY_SUB_CATEGORIES: PermanentSubCategoryItem[] = [
  {
    "name": "Personal Data Inventory",
    "subtitle": "Identify personal data held"
  },
  {
    "name": "Data Processing Register",
    "subtitle": "Record processing activities"
  },
  {
    "name": "Privacy Impact Assessment (DPIA)",
    "subtitle": "Assess high-risk data processing"
  },
  {
    "name": "Data Subject Request Form",
    "subtitle": "Handle applicable privacy requests"
  },
  {
    "name": "Consent Record Template",
    "subtitle": "Record required consents"
  },
  {
    "name": "Data Breach Response Checklist",
    "subtitle": "Respond to data breaches"
  },
  {
    "name": "Data Breach Register",
    "subtitle": "Record and track breaches"
  },
  {
    "name": "Data Deletion Request Form",
    "subtitle": "Document deletion requests"
  },
  {
    "name": "Data Retention Schedule",
    "subtitle": "Define retention periods"
  },
  {
    "name": "Cross-border Data Transfer Assessment",
    "subtitle": "Review international transfers"
  },
  {
    "name": "Privacy Notice Approval Checklist",
    "subtitle": "Review privacy disclosures"
  },
  {
    "name": "Data Protection Training Register",
    "subtitle": "Track staff training"
  }
];

export const DATA_PROTECTION_AND_PRIVACY_CATEGORY: MasterCategoryDefinition = {
  name: "Data Protection & Privacy",
  description: "Personal data inventories, DPIA assessments, consent records, breach registers, and staff training.",
  icon: "Lock",
  color: "#6D28D9",
  subCategories: PERMANENT_DATA_PROTECTION_AND_PRIVACY_SUB_CATEGORIES,
};
