import { PermanentSubCategoryItem, MasterCategoryDefinition } from "./types";

export const PERMANENT_REPORTING_AND_EXECUTIVE_MANAGEMENT_SUB_CATEGORIES: PermanentSubCategoryItem[] = [
  {
    "name": "Annual Business Plan",
    "subtitle": "Set yearly business objectives"
  },
  {
    "name": "Three-Year Strategic Plan",
    "subtitle": "Define medium-term direction"
  },
  {
    "name": "Five-Year / Ten-Year Strategic Roadmap",
    "subtitle": "Set long-term ambitions"
  },
  {
    "name": "Annual Company Budget",
    "subtitle": "Approve financial targets"
  },
  {
    "name": "Monthly CEO Dashboard",
    "subtitle": "Monitor company health"
  },
  {
    "name": "Monthly Management Report",
    "subtitle": "Review performance"
  },
  {
    "name": "Quarterly Business Review (QBR)",
    "subtitle": "Evaluate quarterly results"
  },
  {
    "name": "Annual Performance Report",
    "subtitle": "Summarize the year"
  },
  {
    "name": "KPI Register",
    "subtitle": "Define company metrics"
  },
  {
    "name": "OKR Register",
    "subtitle": "Track objectives and results"
  },
  {
    "name": "Department Performance Report",
    "subtitle": "Review each function"
  },
  {
    "name": "Headcount Plan",
    "subtitle": "Forecast staffing needs"
  },
  {
    "name": "Capacity Planning Report",
    "subtitle": "Forecast delivery capacity"
  },
  {
    "name": "Client Concentration Report",
    "subtitle": "Monitor reliance on major clients"
  },
  {
    "name": "Revenue Forecast",
    "subtitle": "Estimate future income"
  },
  {
    "name": "Cash Runway Report",
    "subtitle": "Estimate financial survival period"
  },
  {
    "name": "Strategic Initiative Tracker",
    "subtitle": "Track key company initiatives"
  },
  {
    "name": "Annual Planning Meeting Minutes",
    "subtitle": "Record yearly decisions"
  }
];

export const REPORTING_AND_EXECUTIVE_MANAGEMENT_CATEGORY: MasterCategoryDefinition = {
  name: "Reporting & Executive Management",
  description: "Annual business plans, CEO dashboards, QBR reviews, headcount planning, and revenue forecasts.",
  icon: "BarChart3",
  color: "#1E293B",
  subCategories: PERMANENT_REPORTING_AND_EXECUTIVE_MANAGEMENT_SUB_CATEGORIES,
};
