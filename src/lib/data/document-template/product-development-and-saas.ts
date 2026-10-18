import { PermanentSubCategoryItem, MasterCategoryDefinition } from "./types";

export const PERMANENT_PRODUCT_DEVELOPMENT_AND_SAAS_SUB_CATEGORIES: PermanentSubCategoryItem[] = [
  {
    "name": "Product Vision Document",
    "subtitle": "Define the product's purpose"
  },
  {
    "name": "Product Strategy",
    "subtitle": "Set long-term direction"
  },
  {
    "name": "Product Roadmap",
    "subtitle": "Plan future releases"
  },
  {
    "name": "Product Requirements Document (PRD)",
    "subtitle": "Define product requirements"
  },
  {
    "name": "Feature Request Form",
    "subtitle": "Collect feature suggestions"
  },
  {
    "name": "Product Backlog Template",
    "subtitle": "Organize product work"
  },
  {
    "name": "User Persona Template",
    "subtitle": "Describe target users"
  },
  {
    "name": "User Journey Map Template",
    "subtitle": "Map customer workflows"
  },
  {
    "name": "Competitor Research Template",
    "subtitle": "Compare competing products"
  },
  {
    "name": "Product Pricing Model",
    "subtitle": "Document pricing decisions"
  },
  {
    "name": "Product Release Plan",
    "subtitle": "Plan launches"
  },
  {
    "name": "Product Release Checklist",
    "subtitle": "Verify release readiness"
  },
  {
    "name": "Product Changelog",
    "subtitle": "Track product changes"
  },
  {
    "name": "Subscription Plan Register",
    "subtitle": "Track plans and prices"
  },
  {
    "name": "Product Feedback Form",
    "subtitle": "Collect user feedback"
  },
  {
    "name": "Product Analytics Report",
    "subtitle": "Monitor usage and retention"
  },
  {
    "name": "Product Incident Log",
    "subtitle": "Track product outages/problems"
  },
  {
    "name": "Product Deprecation / End-of-Life Plan",
    "subtitle": "Manage discontinued features"
  },
  {
    "name": "Product Support Policy",
    "subtitle": "Define support commitments"
  }
];

export const PRODUCT_DEVELOPMENT_AND_SAAS_CATEGORY: MasterCategoryDefinition = {
  name: "Product Development & SaaS",
  description: "PRDs, roadmaps, feature requests, backlogs, user journeys, release plans, and changelogs.",
  icon: "Boxes",
  color: "#4F46E5",
  subCategories: PERMANENT_PRODUCT_DEVELOPMENT_AND_SAAS_SUB_CATEGORIES,
};
