import { MasterCategoryDefinition, PermanentSubCategoryItem } from "./types";
import { COMPANY_AND_CORPORATE_CATEGORY } from "./company-and-corporate";
import { FOUNDER_AND_PARTNERSHIP_CATEGORY } from "./founder-and-partnership";
import { CLIENT_AND_CUSTOMER_CATEGORY } from "./client-and-customer";
import { SALES_AND_BUSINESS_DEVELOPMENT_CATEGORY } from "./sales-and-business-development";
import { PROJECT_MANAGEMENT_CATEGORY } from "./project-management";
import { SOFTWARE_DEVELOPMENT_AND_ENGINEERING_CATEGORY } from "./software-development-and-engineering";
import { QA_AND_TESTING_CATEGORY } from "./qa-and-testing";
import { FINANCE_AND_ACCOUNTING_CATEGORY } from "./finance-and-accounting";
import { LEGAL_CONTRACTS_AND_COMPLIANCE_CATEGORY } from "./legal-contracts-and-compliance";
import { INTERNSHIP_AND_TRAINEE_CATEGORY } from "./internship-and-trainee";
import { MARKETING_AND_BRANDING_CATEGORY } from "./marketing-and-branding";
import { CONTENT_CREATION_CATEGORY } from "./content-creation";
import { IT_SECURITY_AND_INFRASTRUCTURE_CATEGORY } from "./it-security-and-infrastructure";
import { HR_RECRUITMENT_AND_PEOPLE_OPERATIONS_CATEGORY } from "./hr-recruitment-and-people-operations";
import { PROCUREMENT_AND_VENDOR_CATEGORY } from "./procurement-and-vendor";
import { OPERATIONS_AND_ADMINISTRATION_CATEGORY } from "./operations-and-administration";
import { PRODUCT_DEVELOPMENT_AND_SAAS_CATEGORY } from "./product-development-and-saas";
import { CUSTOMER_SUPPORT_AND_MAINTENANCE_CATEGORY } from "./customer-support-and-maintenance";
import { RISK_QUALITY_AND_GOVERNANCE_CATEGORY } from "./risk-quality-and-governance";
import { REPORTING_AND_EXECUTIVE_MANAGEMENT_CATEGORY } from "./reporting-and-executive-management";
import { DATA_PROTECTION_AND_PRIVACY_CATEGORY } from "./data-protection-and-privacy";
import { PARTNERSHIPS_AND_BUSINESS_ALLIANCES_CATEGORY } from "./partnerships-and-business-alliances";
import { INTERNATIONAL_CLIENTS_AND_EXPORT_SERVICES_CATEGORY } from "./international-clients-and-export-services";
import { WEBSITE_DOMAINS_AND_DIGITAL_ASSETS_CATEGORY } from "./website-domains-and-digital-assets";
import { EMPLOYEE_MANAGEMENT_CATEGORY } from "./employee-management";

export * from "./types";

export interface PermanentMainCategory {
  name: string;
  description: string;
  icon: string;
  color: string;
  subCategories?: PermanentSubCategoryItem[];
}

export const MASTER_DOCUMENT_CATEGORIES: MasterCategoryDefinition[] = [
  EMPLOYEE_MANAGEMENT_CATEGORY,
  COMPANY_AND_CORPORATE_CATEGORY,
  FOUNDER_AND_PARTNERSHIP_CATEGORY,
  CLIENT_AND_CUSTOMER_CATEGORY,
  SALES_AND_BUSINESS_DEVELOPMENT_CATEGORY,
  PROJECT_MANAGEMENT_CATEGORY,
  SOFTWARE_DEVELOPMENT_AND_ENGINEERING_CATEGORY,
  QA_AND_TESTING_CATEGORY,
  FINANCE_AND_ACCOUNTING_CATEGORY,
  LEGAL_CONTRACTS_AND_COMPLIANCE_CATEGORY,
  INTERNSHIP_AND_TRAINEE_CATEGORY,
  MARKETING_AND_BRANDING_CATEGORY,
  CONTENT_CREATION_CATEGORY,
  IT_SECURITY_AND_INFRASTRUCTURE_CATEGORY,
  HR_RECRUITMENT_AND_PEOPLE_OPERATIONS_CATEGORY,
  PROCUREMENT_AND_VENDOR_CATEGORY,
  OPERATIONS_AND_ADMINISTRATION_CATEGORY,
  PRODUCT_DEVELOPMENT_AND_SAAS_CATEGORY,
  CUSTOMER_SUPPORT_AND_MAINTENANCE_CATEGORY,
  RISK_QUALITY_AND_GOVERNANCE_CATEGORY,
  REPORTING_AND_EXECUTIVE_MANAGEMENT_CATEGORY,
  DATA_PROTECTION_AND_PRIVACY_CATEGORY,
  PARTNERSHIPS_AND_BUSINESS_ALLIANCES_CATEGORY,
  INTERNATIONAL_CLIENTS_AND_EXPORT_SERVICES_CATEGORY,
  WEBSITE_DOMAINS_AND_DIGITAL_ASSETS_CATEGORY,
];

// All 25 Permanent Categories (Employee + 24 Master Categories)
export const PERMANENT_MAIN_CATEGORIES: PermanentMainCategory[] = MASTER_DOCUMENT_CATEGORIES;

export function isPermanentMainCategory(name: string): boolean {
  if (!name) return false;
  return PERMANENT_MAIN_CATEGORIES.some(
    (c) => c.name.trim().toLowerCase() === name.trim().toLowerCase()
  );
}

/**
 * Checks if a subcategory under a given main category is permanent.
 */
export function isPermanentSubCategory(categoryName: string, subCategoryName: string): boolean {
  if (!categoryName || !subCategoryName) return false;
  const cleanCat = categoryName.trim().toLowerCase();
  const cleanSub = subCategoryName.trim().toLowerCase();

  const foundCat = PERMANENT_MAIN_CATEGORIES.find(
    (c) => c.name.trim().toLowerCase() === cleanCat
  );
  if (!foundCat || !foundCat.subCategories) return false;

  return foundCat.subCategories.some(
    (s) => s.name.trim().toLowerCase() === cleanSub
  );
}
