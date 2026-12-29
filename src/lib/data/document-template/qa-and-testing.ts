import { PermanentSubCategoryItem, MasterCategoryDefinition } from "./types";

export const PERMANENT_QA_AND_TESTING_SUB_CATEGORIES: PermanentSubCategoryItem[] = [
  {
    "name": "QA Strategy",
    "subtitle": "Define quality approach"
  },
  {
    "name": "Test Plan",
    "subtitle": "Define testing scope and schedule"
  },
  {
    "name": "Test Case Template",
    "subtitle": "Document individual tests"
  },
  {
    "name": "Test Scenario Checklist",
    "subtitle": "Cover user workflows"
  },
  {
    "name": "Test Data Specification",
    "subtitle": "Define test data requirements"
  },
  {
    "name": "Bug / Defect Report",
    "subtitle": "Record defects"
  },
  {
    "name": "Bug Severity & Priority Matrix",
    "subtitle": "Classify defects"
  },
  {
    "name": "Regression Testing Checklist",
    "subtitle": "Verify existing functionality"
  },
  {
    "name": "UAT Plan",
    "subtitle": "Organize user acceptance testing"
  },
  {
    "name": "UAT Sign-off Form",
    "subtitle": "Record client acceptance"
  },
  {
    "name": "Performance Test Report",
    "subtitle": "Record load/performance results"
  },
  {
    "name": "Security Testing Checklist",
    "subtitle": "Check common security risks"
  },
  {
    "name": "Cross-browser / Device Testing Matrix",
    "subtitle": "Define device coverage"
  },
  {
    "name": "Accessibility Testing Checklist",
    "subtitle": "Check accessibility"
  },
  {
    "name": "Test Execution Report",
    "subtitle": "Summarize test results"
  },
  {
    "name": "Release Readiness Checklist",
    "subtitle": "Confirm release quality"
  },
  {
    "name": "Production Incident Test Follow-up",
    "subtitle": "Verify fixes after incidents"
  }
];

export const QA_AND_TESTING_CATEGORY: MasterCategoryDefinition = {
  name: "QA & Testing",
  description: "QA strategy, test plans, test cases, defect reports, UAT sign-offs, and regression tests.",
  icon: "CheckSquare",
  color: "#EC4899",
  subCategories: PERMANENT_QA_AND_TESTING_SUB_CATEGORIES,
};
