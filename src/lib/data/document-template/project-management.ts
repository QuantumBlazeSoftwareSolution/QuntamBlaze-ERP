import { PermanentSubCategoryItem, MasterCategoryDefinition } from "./types";

export const PERMANENT_PROJECT_MANAGEMENT_SUB_CATEGORIES: PermanentSubCategoryItem[] = [
  {
    "name": "Project Intake Form",
    "subtitle": "Register a new project"
  },
  {
    "name": "Project Charter",
    "subtitle": "Define objectives and authority"
  },
  {
    "name": "Project Proposal",
    "subtitle": "Describe solution and approach"
  },
  {
    "name": "Project Plan",
    "subtitle": "Plan the overall delivery"
  },
  {
    "name": "Project Schedule / Timeline",
    "subtitle": "Set milestones and dates"
  },
  {
    "name": "Project Scope Document",
    "subtitle": "Define included and excluded work"
  },
  {
    "name": "Work Breakdown Structure (WBS)",
    "subtitle": "Break work into tasks"
  },
  {
    "name": "Project Budget & Cost Plan",
    "subtitle": "Estimate project expenditure"
  },
  {
    "name": "Resource Allocation Plan",
    "subtitle": "Assign people and capacity"
  },
  {
    "name": "RACI Matrix",
    "subtitle": "Clarify responsibilities"
  },
  {
    "name": "Risk Register",
    "subtitle": "Track project risks"
  },
  {
    "name": "Issue Log",
    "subtitle": "Track unresolved problems"
  },
  {
    "name": "Assumptions & Dependencies Log",
    "subtitle": "Record constraints and dependencies"
  },
  {
    "name": "RAID Log",
    "subtitle": "Risks, assumptions, issues and dependencies"
  },
  {
    "name": "Sprint Planning Template",
    "subtitle": "Plan sprint work"
  },
  {
    "name": "Sprint Retrospective Template",
    "subtitle": "Identify process improvements"
  },
  {
    "name": "Daily / Weekly Status Report",
    "subtitle": "Communicate progress"
  },
  {
    "name": "Project Meeting Minutes",
    "subtitle": "Record discussions and decisions"
  },
  {
    "name": "Change Request Register",
    "subtitle": "Track approved scope changes"
  },
  {
    "name": "Decision Log",
    "subtitle": "Record key project decisions"
  },
  {
    "name": "Project Milestone Sign-off",
    "subtitle": "Approve milestone completion"
  },
  {
    "name": "Project Closure Report",
    "subtitle": "Close and review a project"
  },
  {
    "name": "Lessons Learned Report",
    "subtitle": "Capture reusable knowledge"
  },
  {
    "name": "Project Handover Checklist",
    "subtitle": "Transfer ownership to support"
  },
  {
    "name": "Project Post-mortem Report",
    "subtitle": "Analyze major successes or failures"
  }
];

export const PROJECT_MANAGEMENT_CATEGORY: MasterCategoryDefinition = {
  name: "Project Management",
  description: "Project charters, WBS, timelines, RAID logs, agile sprints, and milestone sign-offs.",
  icon: "ClipboardList",
  color: "#6366F1",
  subCategories: PERMANENT_PROJECT_MANAGEMENT_SUB_CATEGORIES,
};
