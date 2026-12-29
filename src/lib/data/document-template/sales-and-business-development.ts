import { PermanentSubCategoryItem, MasterCategoryDefinition } from "./types";

export const PERMANENT_SALES_AND_BUSINESS_DEVELOPMENT_SUB_CATEGORIES: PermanentSubCategoryItem[] = [
  {
    "name": "Lead Capture Form",
    "subtitle": "Record potential customers"
  },
  {
    "name": "Lead Qualification Checklist",
    "subtitle": "Assess lead suitability"
  },
  {
    "name": "Sales Pipeline Tracker",
    "subtitle": "Track sales opportunities"
  },
  {
    "name": "CRM Data Entry Standard",
    "subtitle": "Maintain consistent CRM records"
  },
  {
    "name": "Discovery Call Script",
    "subtitle": "Guide sales conversations"
  },
  {
    "name": "Sales Meeting Notes",
    "subtitle": "Record discussion outcomes"
  },
  {
    "name": "Request for Proposal (RFP) Response Template",
    "subtitle": "Respond to procurement requests"
  },
  {
    "name": "Proposal Template",
    "subtitle": "Present the proposed solution"
  },
  {
    "name": "Quotation Template",
    "subtitle": "Provide estimated pricing"
  },
  {
    "name": "Cost Estimation Worksheet",
    "subtitle": "Calculate project costs"
  },
  {
    "name": "Pricing & Discount Approval Form",
    "subtitle": "Control pricing decisions"
  },
  {
    "name": "Sales Follow-up Email Templates",
    "subtitle": "Follow up with prospects"
  },
  {
    "name": "Sales Contract Approval Checklist",
    "subtitle": "Review contracts before signing"
  },
  {
    "name": "Sales Handover to Delivery Form",
    "subtitle": "Transfer won deals to the delivery team"
  },
  {
    "name": "Lost Deal Analysis Form",
    "subtitle": "Understand unsuccessful sales"
  },
  {
    "name": "Partnership Proposal Template",
    "subtitle": "Approach business partners"
  },
  {
    "name": "Referral Partner Agreement",
    "subtitle": "Define referral terms"
  },
  {
    "name": "Sales Commission Policy",
    "subtitle": "Set sales incentive rules"
  },
  {
    "name": "Monthly Sales Report",
    "subtitle": "Review performance"
  }
];

export const SALES_AND_BUSINESS_DEVELOPMENT_CATEGORY: MasterCategoryDefinition = {
  name: "Sales & Business Development",
  description: "Lead capture, pipeline tracking, RFP responses, proposals, quotations, and partner terms.",
  icon: "TrendingUp",
  color: "#F59E0B",
  subCategories: PERMANENT_SALES_AND_BUSINESS_DEVELOPMENT_SUB_CATEGORIES,
};
