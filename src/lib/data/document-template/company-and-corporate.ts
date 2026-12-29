import { PermanentSubCategoryItem, MasterCategoryDefinition } from "./types";

export const PERMANENT_COMPANY_AND_CORPORATE_SUB_CATEGORIES: PermanentSubCategoryItem[] = [
  {
    "name": "Company Profile",
    "subtitle": "Official company introduction"
  },
  {
    "name": "Certificate of Incorporation Record",
    "subtitle": "Company registration evidence"
  },
  {
    "name": "Articles of Association Copy",
    "subtitle": "Company governance rules"
  },
  {
    "name": "Shareholders Register",
    "subtitle": "Ownership records"
  },
  {
    "name": "Share Certificate Template",
    "subtitle": "Evidence of shareholding"
  },
  {
    "name": "Directors Register",
    "subtitle": "Director details"
  },
  {
    "name": "Company Secretary Details",
    "subtitle": "Corporate administration"
  },
  {
    "name": "Beneficial Ownership Register / Filing Records",
    "subtitle": "Ownership compliance"
  },
  {
    "name": "Board Meeting Agenda",
    "subtitle": "Meeting preparation"
  },
  {
    "name": "Board Meeting Minutes",
    "subtitle": "Decisions and resolutions"
  },
  {
    "name": "Board Resolution Template",
    "subtitle": "Formal company decisions"
  },
  {
    "name": "Shareholders' Meeting Minutes",
    "subtitle": "Shareholder decisions"
  },
  {
    "name": "Annual Compliance Checklist",
    "subtitle": "Annual statutory obligations"
  },
  {
    "name": "Company Information Sheet",
    "subtitle": "Registered address, contacts and key details"
  },
  {
    "name": "Company Asset Register",
    "subtitle": "Company-owned assets"
  },
  {
    "name": "Corporate Records Retention Policy",
    "subtitle": "Record storage and retention"
  }
];

export const COMPANY_AND_CORPORATE_CATEGORY: MasterCategoryDefinition = {
  name: "Company & Corporate",
  description: "Official company registration, governance, registers, minutes, and corporate records.",
  icon: "Building2",
  color: "#0284C7",
  subCategories: PERMANENT_COMPANY_AND_CORPORATE_SUB_CATEGORIES,
};
