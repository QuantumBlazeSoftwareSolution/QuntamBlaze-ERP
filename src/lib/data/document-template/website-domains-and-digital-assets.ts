import { PermanentSubCategoryItem, MasterCategoryDefinition } from "./types";

export const PERMANENT_WEBSITE_DOMAINS_AND_DIGITAL_ASSETS_SUB_CATEGORIES: PermanentSubCategoryItem[] = [
  {
    "name": "Domain Register",
    "subtitle": "Track domain names and expiry dates"
  },
  {
    "name": "Website Inventory",
    "subtitle": "Record company websites"
  },
  {
    "name": "Website Change Request",
    "subtitle": "Document website changes"
  },
  {
    "name": "Website Deployment Checklist",
    "subtitle": "Verify releases"
  },
  {
    "name": "Website Backup & Recovery Checklist",
    "subtitle": "Protect website data"
  },
  {
    "name": "Website Access Register",
    "subtitle": "Track administrative access"
  },
  {
    "name": "Website Content Approval Form",
    "subtitle": "Approve published content"
  },
  {
    "name": "Website Privacy & Cookie Review",
    "subtitle": "Review applicable privacy requirements"
  },
  {
    "name": "SSL Certificate Renewal Tracker",
    "subtitle": "Track certificate expiry"
  },
  {
    "name": "Digital Asset Ownership Register",
    "subtitle": "Record ownership of online assets"
  },
  {
    "name": "DNS Change Log",
    "subtitle": "Track DNS changes"
  },
  {
    "name": "Website Incident Log",
    "subtitle": "Record website outages or attacks"
  }
];

export const WEBSITE_DOMAINS_AND_DIGITAL_ASSETS_CATEGORY: MasterCategoryDefinition = {
  name: "Website, Domains & Digital Assets",
  description: "Domain registrations, SSL renewals, deployment checklists, DNS changes, and digital asset tracking.",
  icon: "Globe",
  color: "#059669",
  subCategories: PERMANENT_WEBSITE_DOMAINS_AND_DIGITAL_ASSETS_SUB_CATEGORIES,
};
