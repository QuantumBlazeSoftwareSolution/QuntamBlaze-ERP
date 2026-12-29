import { PermanentSubCategoryItem, MasterCategoryDefinition } from "./types";

export const PERMANENT_MARKETING_AND_BRANDING_SUB_CATEGORIES: PermanentSubCategoryItem[] = [
  {
    "name": "Brand Guidelines",
    "subtitle": "Standardize visual identity"
  },
  {
    "name": "Logo Usage Guide",
    "subtitle": "Protect correct logo usage"
  },
  {
    "name": "Company Messaging Guide",
    "subtitle": "Maintain consistent communication"
  },
  {
    "name": "Brand Asset Register",
    "subtitle": "Track approved brand files"
  },
  {
    "name": "Marketing Strategy",
    "subtitle": "Set marketing direction"
  },
  {
    "name": "Annual Marketing Plan",
    "subtitle": "Plan campaigns and priorities"
  },
  {
    "name": "Monthly Content Calendar",
    "subtitle": "Schedule content"
  },
  {
    "name": "Content Brief Template",
    "subtitle": "Define content requirements"
  },
  {
    "name": "Social Media Post Template",
    "subtitle": "Standardize posts"
  },
  {
    "name": "Social Media Approval Form",
    "subtitle": "Approve content before publishing"
  },
  {
    "name": "Social Media Access Register",
    "subtitle": "Track account ownership and access"
  },
  {
    "name": "Campaign Brief",
    "subtitle": "Define campaign goals"
  },
  {
    "name": "Advertising Budget & Approval Form",
    "subtitle": "Control advertising expenditure"
  },
  {
    "name": "Campaign Performance Report",
    "subtitle": "Measure campaign results"
  },
  {
    "name": "Website Content Approval Checklist",
    "subtitle": "Review website content"
  },
  {
    "name": "Case Study Template",
    "subtitle": "Showcase completed work"
  },
  {
    "name": "Portfolio Project Submission Form",
    "subtitle": "Approve portfolio materials"
  },
  {
    "name": "Testimonial / Review Consent Form",
    "subtitle": "Obtain permission to publish testimonials"
  },
  {
    "name": "Photography / Video Consent Form",
    "subtitle": "Document permission for identifiable people"
  },
  {
    "name": "Marketing Leads Report",
    "subtitle": "Track marketing-generated leads"
  },
  {
    "name": "Marketing Analytics Report",
    "subtitle": "Measure traffic and conversions"
  },
  {
    "name": "Competitor Analysis Template",
    "subtitle": "Record market research"
  }
];

export const MARKETING_AND_BRANDING_CATEGORY: MasterCategoryDefinition = {
  name: "Marketing & Branding",
  description: "Brand guidelines, content calendars, advertising briefs, case studies, and campaign reviews.",
  icon: "Sparkles",
  color: "#E11D48",
  subCategories: PERMANENT_MARKETING_AND_BRANDING_SUB_CATEGORIES,
};
