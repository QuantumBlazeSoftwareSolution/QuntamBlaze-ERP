import { PermanentSubCategoryItem, MasterCategoryDefinition } from "./types";

export const PERMANENT_INTERNSHIP_AND_TRAINEE_SUB_CATEGORIES: PermanentSubCategoryItem[] = [
  {
    "name": "Internship Programme Policy",
    "subtitle": "Define internship rules"
  },
  {
    "name": "Internship Application Form",
    "subtitle": "Collect candidate applications"
  },
  {
    "name": "Internship Selection Scorecard",
    "subtitle": "Evaluate candidates consistently"
  },
  {
    "name": "Internship Offer Letter",
    "subtitle": "Confirm the offer"
  },
  {
    "name": "Internship Agreement",
    "subtitle": "Document agreed internship terms"
  },
  {
    "name": "Internship Job Description",
    "subtitle": "Define the learning role"
  },
  {
    "name": "Internship Learning Plan",
    "subtitle": "Set learning objectives"
  },
  {
    "name": "Internship Mentor Assignment Form",
    "subtitle": "Assign a supervisor"
  },
  {
    "name": "Weekly Learning Progress Report",
    "subtitle": "Track progress"
  },
  {
    "name": "Internship Attendance Record",
    "subtitle": "Record attendance"
  },
  {
    "name": "Internship Evaluation Form",
    "subtitle": "Assess development"
  },
  {
    "name": "Internship Feedback Form",
    "subtitle": "Collect intern feedback"
  },
  {
    "name": "Internship Project Assessment",
    "subtitle": "Evaluate assigned work"
  },
  {
    "name": "Internship Extension / Change Letter",
    "subtitle": "Document approved changes"
  },
  {
    "name": "Internship Completion Certificate",
    "subtitle": "Confirm completion"
  },
  {
    "name": "Internship Experience Letter",
    "subtitle": "Summarize actual experience"
  },
  {
    "name": "Internship Offboarding Checklist",
    "subtitle": "Close access and return assets"
  },
  {
    "name": "Internship IP & Confidentiality Agreement",
    "subtitle": "Protect company/client information"
  }
];

export const INTERNSHIP_AND_TRAINEE_CATEGORY: MasterCategoryDefinition = {
  name: "Internship & Trainee",
  description: "Internship programme policies, offers, learning plans, evaluation, and completion letters.",
  icon: "GraduationCap",
  color: "#14B8A6",
  subCategories: PERMANENT_INTERNSHIP_AND_TRAINEE_SUB_CATEGORIES,
};
