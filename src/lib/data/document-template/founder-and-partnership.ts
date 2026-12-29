import { PermanentSubCategoryItem, MasterCategoryDefinition } from "./types";

export const PERMANENT_FOUNDER_AND_PARTNERSHIP_SUB_CATEGORIES: PermanentSubCategoryItem[] = [
  {
    "name": "Founders' Agreement",
    "subtitle": "Founder responsibilities and expectations"
  },
  {
    "name": "Shareholders' Agreement",
    "subtitle": "Ownership, voting, transfers and exits"
  },
  {
    "name": "Founder Roles & Responsibilities",
    "subtitle": "Define CEO, CTO/COO and other duties"
  },
  {
    "name": "Founder Remuneration Agreement",
    "subtitle": "Founder salaries and benefits"
  },
  {
    "name": "Founder Capital Contribution Record",
    "subtitle": "Money/assets contributed"
  },
  {
    "name": "Founder Loan Agreement",
    "subtitle": "Money lent to the company"
  },
  {
    "name": "Profit Distribution & Dividend Policy",
    "subtitle": "Framework for distributions"
  },
  {
    "name": "Reserved Matters Schedule",
    "subtitle": "Decisions requiring special approval"
  },
  {
    "name": "Deadlock Resolution Procedure",
    "subtitle": "Resolve founder disagreements"
  },
  {
    "name": "Share Transfer Agreement",
    "subtitle": "Transfer of shares"
  },
  {
    "name": "Founder Exit / Buyout Agreement Template",
    "subtitle": "Founder departure process"
  },
  {
    "name": "Conflict of Interest Declaration",
    "subtitle": "Disclose personal interests"
  },
  {
    "name": "Founder IP Assignment Agreement",
    "subtitle": "Transfer agreed IP to the company"
  }
];

export const FOUNDER_AND_PARTNERSHIP_CATEGORY: MasterCategoryDefinition = {
  name: "Founder & Partnership",
  description: "Founders agreements, roles, equity allocation, loans, dispute resolutions, and IP transfers.",
  icon: "UserCheck",
  color: "#8B5CF6",
  subCategories: PERMANENT_FOUNDER_AND_PARTNERSHIP_SUB_CATEGORIES,
};
