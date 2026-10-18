import { PermanentSubCategoryItem, MasterCategoryDefinition } from "./types";

export const PERMANENT_SOFTWARE_DEVELOPMENT_AND_ENGINEERING_SUB_CATEGORIES: PermanentSubCategoryItem[] = [
  {
    "name": "Software Requirements Specification (SRS)",
    "subtitle": "Define system requirements"
  },
  {
    "name": "Functional Requirements Document",
    "subtitle": "Describe system functions"
  },
  {
    "name": "Non-functional Requirements Document",
    "subtitle": "Performance, security and reliability"
  },
  {
    "name": "Software Architecture Document",
    "subtitle": "Document system structure"
  },
  {
    "name": "Architecture Decision Record (ADR)",
    "subtitle": "Explain important technical decisions"
  },
  {
    "name": "Database Design Document",
    "subtitle": "Document schema and relationships"
  },
  {
    "name": "API Specification Template",
    "subtitle": "Define API contracts"
  },
  {
    "name": "API Integration Guide",
    "subtitle": "Explain integration requirements"
  },
  {
    "name": "Technical Design Document",
    "subtitle": "Describe implementation approach"
  },
  {
    "name": "Coding Standards",
    "subtitle": "Maintain code consistency"
  },
  {
    "name": "Git Branching Strategy",
    "subtitle": "Standardize source control"
  },
  {
    "name": "Pull Request Template",
    "subtitle": "Standardize code reviews"
  },
  {
    "name": "Code Review Checklist",
    "subtitle": "Review code quality"
  },
  {
    "name": "Environment Configuration Guide",
    "subtitle": "Document dev/staging/production"
  },
  {
    "name": "Secrets Management Procedure",
    "subtitle": "Protect credentials and tokens"
  },
  {
    "name": "Database Migration Plan",
    "subtitle": "Manage schema changes"
  },
  {
    "name": "Technical Debt Register",
    "subtitle": "Track engineering improvements"
  },
  {
    "name": "Third-party Dependency Register",
    "subtitle": "Track external libraries"
  },
  {
    "name": "Open-source Licence Review Checklist",
    "subtitle": "Check licence compliance"
  },
  {
    "name": "Release Notes Template",
    "subtitle": "Document software changes"
  },
  {
    "name": "Deployment Runbook",
    "subtitle": "Standardize deployments"
  },
  {
    "name": "Rollback Plan",
    "subtitle": "Recover from failed releases"
  },
  {
    "name": "Technical Handover Document",
    "subtitle": "Transfer technical knowledge"
  },
  {
    "name": "Developer Onboarding Guide",
    "subtitle": "Help new developers join projects"
  }
];

export const SOFTWARE_DEVELOPMENT_AND_ENGINEERING_CATEGORY: MasterCategoryDefinition = {
  name: "Software Development & Engineering",
  description: "SRS, architecture docs, ADRs, database designs, API specifications, and deployment runbooks.",
  icon: "Code2",
  color: "#3B82F6",
  subCategories: PERMANENT_SOFTWARE_DEVELOPMENT_AND_ENGINEERING_SUB_CATEGORIES,
};
