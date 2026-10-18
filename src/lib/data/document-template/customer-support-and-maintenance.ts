import { PermanentSubCategoryItem, MasterCategoryDefinition } from "./types";

export const PERMANENT_CUSTOMER_SUPPORT_AND_MAINTENANCE_SUB_CATEGORIES: PermanentSubCategoryItem[] = [
  {
    "name": "Customer Support Policy",
    "subtitle": "Define support procedures"
  },
  {
    "name": "Support Request Form",
    "subtitle": "Capture support requests"
  },
  {
    "name": "Support Ticket Register",
    "subtitle": "Track reported issues"
  },
  {
    "name": "Ticket Priority Matrix",
    "subtitle": "Classify urgency"
  },
  {
    "name": "SLA Template",
    "subtitle": "Define service commitments"
  },
  {
    "name": "Support Escalation Matrix",
    "subtitle": "Route critical issues"
  },
  {
    "name": "Incident Report",
    "subtitle": "Document service incidents"
  },
  {
    "name": "Root Cause Analysis (RCA) Template",
    "subtitle": "Identify underlying causes"
  },
  {
    "name": "Corrective Action Plan",
    "subtitle": "Prevent recurrence"
  },
  {
    "name": "Maintenance Agreement",
    "subtitle": "Define ongoing maintenance"
  },
  {
    "name": "Scheduled Maintenance Notice",
    "subtitle": "Inform customers"
  },
  {
    "name": "Service Availability Report",
    "subtitle": "Report uptime"
  },
  {
    "name": "Customer Complaint Register",
    "subtitle": "Track complaints"
  },
  {
    "name": "Support Handover Checklist",
    "subtitle": "Transfer unresolved cases"
  },
  {
    "name": "Support Closure Confirmation",
    "subtitle": "Confirm issue resolution"
  }
];

export const CUSTOMER_SUPPORT_AND_MAINTENANCE_CATEGORY: MasterCategoryDefinition = {
  name: "Customer Support & Maintenance",
  description: "Support policies, ticket registers, SLA agreements, incident root cause analysis, and notice templates.",
  icon: "Headphones",
  color: "#0891B2",
  subCategories: PERMANENT_CUSTOMER_SUPPORT_AND_MAINTENANCE_SUB_CATEGORIES,
};
