import { PermanentSubCategoryItem, MasterCategoryDefinition } from "./types";

export const PERMANENT_IT_SECURITY_AND_INFRASTRUCTURE_SUB_CATEGORIES: PermanentSubCategoryItem[] = [
  {
    "name": "IT Asset Register",
    "subtitle": "Track laptops and devices"
  },
  {
    "name": "Software Licence Register",
    "subtitle": "Track subscriptions and licences"
  },
  {
    "name": "User Access Request Form",
    "subtitle": "Request system access"
  },
  {
    "name": "Access Approval Form",
    "subtitle": "Authorize permissions"
  },
  {
    "name": "User Access Register",
    "subtitle": "Track account ownership"
  },
  {
    "name": "Privileged Access Register",
    "subtitle": "Track administrator access"
  },
  {
    "name": "Access Review Checklist",
    "subtitle": "Review permissions periodically"
  },
  {
    "name": "Password & Secrets Management Policy",
    "subtitle": "Protect credentials"
  },
  {
    "name": "Multi-factor Authentication Policy",
    "subtitle": "Strengthen account security"
  },
  {
    "name": "Acceptable Use Policy",
    "subtitle": "Define proper IT usage"
  },
  {
    "name": "Information Security Policy",
    "subtitle": "Establish security requirements"
  },
  {
    "name": "Data Classification Policy",
    "subtitle": "Classify sensitive information"
  },
  {
    "name": "Backup Policy",
    "subtitle": "Define backup requirements"
  },
  {
    "name": "Backup Verification Log",
    "subtitle": "Record restore/backup checks"
  },
  {
    "name": "Disaster Recovery Plan",
    "subtitle": "Recover critical systems"
  },
  {
    "name": "Business Continuity Plan",
    "subtitle": "Continue essential operations"
  },
  {
    "name": "Incident Response Plan",
    "subtitle": "Respond to security incidents"
  },
  {
    "name": "Security Incident Report",
    "subtitle": "Record incidents"
  },
  {
    "name": "Vulnerability Register",
    "subtitle": "Track security weaknesses"
  },
  {
    "name": "Patch Management Log",
    "subtitle": "Track software updates"
  },
  {
    "name": "Vendor Security Assessment",
    "subtitle": "Review supplier risks"
  },
  {
    "name": "Cloud Infrastructure Inventory",
    "subtitle": "Track cloud resources"
  },
  {
    "name": "Domain & DNS Register",
    "subtitle": "Track domain ownership"
  },
  {
    "name": "SSL/TLS Certificate Register",
    "subtitle": "Track certificate expiry"
  },
  {
    "name": "System Monitoring & Maintenance Log",
    "subtitle": "Record operational checks"
  },
  {
    "name": "Employee Offboarding Access Checklist",
    "subtitle": "Revoke access promptly"
  }
];

export const IT_SECURITY_AND_INFRASTRUCTURE_CATEGORY: MasterCategoryDefinition = {
  name: "IT, Security & Infrastructure",
  description: "Asset registers, access requests, MFA policies, backup logs, DR plans, and cloud inventory.",
  icon: "Server",
  color: "#0F172A",
  subCategories: PERMANENT_IT_SECURITY_AND_INFRASTRUCTURE_SUB_CATEGORIES,
};
