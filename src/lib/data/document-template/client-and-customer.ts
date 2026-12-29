import { PermanentSubCategoryItem, MasterCategoryDefinition } from "./types";

export const PERMANENT_CLIENT_AND_CUSTOMER_SUB_CATEGORIES: PermanentSubCategoryItem[] = [
  {
    "name": "Client Information Form",
    "subtitle": "Client/company details"
  },
  {
    "name": "Client Onboarding Checklist",
    "subtitle": "Start a new client relationship"
  },
  {
    "name": "Client KYC / Business Verification Checklist",
    "subtitle": "Appropriate client verification"
  },
  {
    "name": "Client Needs Assessment Form",
    "subtitle": "Understand business problems"
  },
  {
    "name": "Discovery Meeting Agenda",
    "subtitle": "Plan initial discussions"
  },
  {
    "name": "Discovery Meeting Minutes",
    "subtitle": "Record decisions and requirements"
  },
  {
    "name": "Client Requirements Questionnaire",
    "subtitle": "Collect project requirements"
  },
  {
    "name": "Client Communication Log",
    "subtitle": "Track important communications"
  },
  {
    "name": "Client Contact Register",
    "subtitle": "Maintain authorized contacts"
  },
  {
    "name": "Client NDA",
    "subtitle": "Protect confidential information"
  },
  {
    "name": "Master Service Agreement (MSA)",
    "subtitle": "General terms for ongoing services"
  },
  {
    "name": "Client Service Agreement",
    "subtitle": "Define service relationship"
  },
  {
    "name": "Statement of Work (SOW)",
    "subtitle": "Define scope, deliverables and fees"
  },
  {
    "name": "Client Change Request Form",
    "subtitle": "Request scope changes"
  },
  {
    "name": "Client Approval / Sign-off Form",
    "subtitle": "Obtain formal approvals"
  },
  {
    "name": "Client Acceptance Certificate",
    "subtitle": "Confirm delivery acceptance"
  },
  {
    "name": "Client Handover Document",
    "subtitle": "Transfer completed work"
  },
  {
    "name": "Client Feedback Form",
    "subtitle": "Collect feedback"
  },
  {
    "name": "Client Complaint / Issue Form",
    "subtitle": "Record and resolve complaints"
  },
  {
    "name": "Client Offboarding Checklist",
    "subtitle": "Close a client relationship"
  },
  {
    "name": "Client Data Return / Deletion Confirmation",
    "subtitle": "Document data handling at closure"
  }
];

export const CLIENT_AND_CUSTOMER_CATEGORY: MasterCategoryDefinition = {
  name: "Client & Customer",
  description: "Client onboarding, KYC, MSAs, SOWs, deliverables, change requests, and offboarding.",
  icon: "Briefcase",
  color: "#10B981",
  subCategories: PERMANENT_CLIENT_AND_CUSTOMER_SUB_CATEGORIES,
};
