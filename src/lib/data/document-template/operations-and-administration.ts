import { PermanentSubCategoryItem, MasterCategoryDefinition } from "./types";

export const PERMANENT_OPERATIONS_AND_ADMINISTRATION_SUB_CATEGORIES: PermanentSubCategoryItem[] = [
  {
    "name": "Company SOP Template",
    "subtitle": "Document standard procedures"
  },
  {
    "name": "SOP Register",
    "subtitle": "Track approved procedures"
  },
  {
    "name": "Internal Policy Register",
    "subtitle": "Track company policies"
  },
  {
    "name": "Document Control Register",
    "subtitle": "Track document versions and owners"
  },
  {
    "name": "Document Approval Form",
    "subtitle": "Approve official documents"
  },
  {
    "name": "Meeting Agenda Template",
    "subtitle": "Plan internal meetings"
  },
  {
    "name": "Meeting Minutes Template",
    "subtitle": "Record decisions and actions"
  },
  {
    "name": "Action Items Tracker",
    "subtitle": "Track assigned tasks"
  },
  {
    "name": "Decision Register",
    "subtitle": "Record management decisions"
  },
  {
    "name": "Company Calendar",
    "subtitle": "Track key dates"
  },
  {
    "name": "Office / Remote Work Policy",
    "subtitle": "Define work arrangements"
  },
  {
    "name": "Remote Work Agreement",
    "subtitle": "Record agreed remote-working terms"
  },
  {
    "name": "Business Travel Request Form",
    "subtitle": "Request travel approval"
  },
  {
    "name": "Travel Expense Claim",
    "subtitle": "Claim approved travel costs"
  },
  {
    "name": "Company Vehicle / Equipment Usage Form",
    "subtitle": "Record asset usage"
  },
  {
    "name": "Visitor Register",
    "subtitle": "Track office visitors"
  },
  {
    "name": "Incident / Accident Report",
    "subtitle": "Record workplace incidents"
  },
  {
    "name": "Office Maintenance Log",
    "subtitle": "Track maintenance"
  },
  {
    "name": "Business Continuity Contact List",
    "subtitle": "Maintain emergency contacts"
  },
  {
    "name": "Internal Announcement Template",
    "subtitle": "Standardize company notices"
  },
  {
    "name": "Monthly Operations Report",
    "subtitle": "Review operational performance"
  }
];

export const OPERATIONS_AND_ADMINISTRATION_CATEGORY: MasterCategoryDefinition = {
  name: "Operations & Administration",
  description: "SOPs, document controls, meeting minutes, travel expenses, and visitor registers.",
  icon: "FileSliders",
  color: "#475569",
  subCategories: PERMANENT_OPERATIONS_AND_ADMINISTRATION_SUB_CATEGORIES,
};
