import { PermanentSubCategoryItem, MasterCategoryDefinition } from "./types";

export const PERMANENT_CONTENT_CREATION_SUB_CATEGORIES: PermanentSubCategoryItem[] = [
  {
    "name": "Content Production Brief",
    "subtitle": "Define each content task"
  },
  {
    "name": "Video Script Template",
    "subtitle": "Plan video content"
  },
  {
    "name": "Storyboard Template",
    "subtitle": "Plan visual sequences"
  },
  {
    "name": "Shoot / Recording Checklist",
    "subtitle": "Prepare production"
  },
  {
    "name": "Editing Review Checklist",
    "subtitle": "Maintain quality"
  },
  {
    "name": "Content Asset Handover Form",
    "subtitle": "Transfer finished files"
  },
  {
    "name": "Content Revision Request Form",
    "subtitle": "Track requested changes"
  },
  {
    "name": "Publishing Checklist",
    "subtitle": "Verify final content"
  },
  {
    "name": "Content Performance Tracker",
    "subtitle": "Measure reach and engagement"
  },
  {
    "name": "Stock Media Licence Register",
    "subtitle": "Track media usage rights"
  },
  {
    "name": "AI-generated Content Review Checklist",
    "subtitle": "Check accuracy, rights and brand suitability"
  },
  {
    "name": "Content Archive Register",
    "subtitle": "Locate original and final files"
  }
];

export const CONTENT_CREATION_CATEGORY: MasterCategoryDefinition = {
  name: "Content Creation",
  description: "Video scripts, storyboards, shooting checklists, editing reviews, and media licenses.",
  icon: "Video",
  color: "#7C3AED",
  subCategories: PERMANENT_CONTENT_CREATION_SUB_CATEGORIES,
};
