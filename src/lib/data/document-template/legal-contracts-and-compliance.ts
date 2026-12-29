import { PermanentSubCategoryItem, MasterCategoryDefinition } from "./types";

export const PERMANENT_LEGAL_CONTRACTS_AND_COMPLIANCE_SUB_CATEGORIES: PermanentSubCategoryItem[] = [
  {
    "name": "Contract Register",
    "subtitle": "Track every company contract"
  },
  {
    "name": "Legal Review Checklist",
    "subtitle": "Identify contracts needing legal review"
  },
  {
    "name": "NDA Template",
    "subtitle": "Protect confidential information"
  },
  {
    "name": "Master Service Agreement Template",
    "subtitle": "Standardize client agreements"
  },
  {
    "name": "Software Development Agreement",
    "subtitle": "Cover software delivery terms"
  },
  {
    "name": "Independent Contractor Agreement",
    "subtitle": "Engage genuine contractors"
  },
  {
    "name": "Vendor / Supplier Agreement",
    "subtitle": "Define supplier terms"
  },
  {
    "name": "IP Assignment Agreement",
    "subtitle": "Document intellectual property ownership"
  },
  {
    "name": "IP Licence Agreement",
    "subtitle": "Grant or receive IP usage rights"
  },
  {
    "name": "Software Licence Agreement",
    "subtitle": "Define software licensing terms"
  },
  {
    "name": "Open-source Compliance Policy",
    "subtitle": "Manage open-source obligations"
  },
  {
    "name": "Privacy Policy",
    "subtitle": "Explain personal data processing"
  },
  {
    "name": "Website Terms of Use",
    "subtitle": "Define website usage conditions"
  },
  {
    "name": "Data Processing Agreement",
    "subtitle": "Define personal data processing responsibilities"
  },
  {
    "name": "Data Sharing Agreement",
    "subtitle": "Document authorized data sharing"
  },
  {
    "name": "Data Retention & Deletion Policy",
    "subtitle": "Manage data lifecycle"
  },
  {
    "name": "Records Retention Schedule",
    "subtitle": "Define record-specific retention periods"
  },
  {
    "name": "Conflict of Interest Policy",
    "subtitle": "Manage competing interests"
  },
  {
    "name": "Anti-bribery / Anti-corruption Policy",
    "subtitle": "Set ethical standards"
  },
  {
    "name": "Whistleblowing / Complaint Policy",
    "subtitle": "Provide a reporting process"
  },
  {
    "name": "Legal Dispute Register",
    "subtitle": "Track disputes and claims"
  },
  {
    "name": "Regulatory Compliance Register",
    "subtitle": "Track applicable legal obligations"
  },
  {
    "name": "Insurance Register",
    "subtitle": "Track company insurance policies"
  },
  {
    "name": "Legal Notice / Claim Register",
    "subtitle": "Record legal notices and claims"
  }
];

export const LEGAL_CONTRACTS_AND_COMPLIANCE_CATEGORY: MasterCategoryDefinition = {
  name: "Legal, Contracts & Compliance",
  description: "Contracts register, NDAs, contractor agreements, privacy policies, and compliance registers.",
  icon: "ShieldAlert",
  color: "#DC2626",
  subCategories: PERMANENT_LEGAL_CONTRACTS_AND_COMPLIANCE_SUB_CATEGORIES,
};
