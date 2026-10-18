import { PermanentSubCategoryItem, MasterCategoryDefinition } from "./types";

export const PERMANENT_RISK_QUALITY_AND_GOVERNANCE_SUB_CATEGORIES: PermanentSubCategoryItem[] = [
  {
    "name": "Enterprise Risk Register",
    "subtitle": "Track company-level risks"
  },
  {
    "name": "Risk Assessment Template",
    "subtitle": "Evaluate risks"
  },
  {
    "name": "Risk Treatment Plan",
    "subtitle": "Reduce identified risks"
  },
  {
    "name": "Internal Audit Checklist",
    "subtitle": "Review internal controls"
  },
  {
    "name": "Internal Audit Findings Register",
    "subtitle": "Track audit findings"
  },
  {
    "name": "Corrective & Preventive Action (CAPA) Log",
    "subtitle": "Manage improvements"
  },
  {
    "name": "Quality Management Policy",
    "subtitle": "Set quality expectations"
  },
  {
    "name": "Quality Objectives Tracker",
    "subtitle": "Measure quality goals"
  },
  {
    "name": "Non-conformance Report",
    "subtitle": "Record failures against standards"
  },
  {
    "name": "Compliance Obligations Register",
    "subtitle": "Track legal and contractual duties"
  },
  {
    "name": "Policy Review Schedule",
    "subtitle": "Review policies regularly"
  },
  {
    "name": "Conflict of Interest Register",
    "subtitle": "Track declared conflicts"
  },
  {
    "name": "Business Continuity Test Report",
    "subtitle": "Verify continuity plans"
  },
  {
    "name": "Disaster Recovery Test Report",
    "subtitle": "Verify recovery readiness"
  },
  {
    "name": "Management Review Minutes",
    "subtitle": "Record governance reviews"
  }
];

export const RISK_QUALITY_AND_GOVERNANCE_CATEGORY: MasterCategoryDefinition = {
  name: "Risk, Quality & Governance",
  description: "Enterprise risk registers, CAPA logs, quality objectives, compliance audits, and test reports.",
  icon: "ShieldCheck",
  color: "#B45309",
  subCategories: PERMANENT_RISK_QUALITY_AND_GOVERNANCE_SUB_CATEGORIES,
};
