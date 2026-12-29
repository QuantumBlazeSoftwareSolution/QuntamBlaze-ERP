import { MasterCategoryDefinition } from "./types";

export interface PermanentEmployeeSubCategory {
  name: string;
  subtitle: string;
  description?: string;
}

export const EMPLOYEE_MANAGEMENT_SUB_CATEGORIES: PermanentEmployeeSubCategory[] = [
  {
    name: "Offer Letter",
    subtitle: "Offer details",
    description: "Official employment offer letters and candidate proposition documentation.",
  },
  {
    name: "Employment Agreement",
    subtitle: "Legal employment terms",
    description: "Core legal employment contracts, binding terms and conditions.",
  },
  {
    name: "Job Description",
    subtitle: "Responsibilities",
    description: "Detailed roles, responsibilities, reporting hierarchy and expectations.",
  },
  {
    name: "Salary & Benefits Sheet",
    subtitle: "Compensation",
    description: "Breakdown of remuneration, statutory benefits, and employee perks.",
  },
  {
    name: "Probation Terms",
    subtitle: "Initial employment period",
    description: "Probation evaluation criteria, duration, and performance review milestones.",
  },
  {
    name: "Confidentiality/NDA",
    subtitle: "Protect company information",
    description: "Non-disclosure agreements safeguarding proprietary knowledge and trade secrets.",
  },
  {
    name: "IP Assignment",
    subtitle: "Company owns work created for company, subject to drafted terms",
    description: "Intellectual property ownership and assignment of work created during employment.",
  },
  {
    name: "Employee Handbook acknowledgement",
    subtitle: "Policies",
    description: "Acknowledgement confirmation of reading and adhering to company policies.",
  },
  {
    name: "Code of Conduct",
    subtitle: "Behaviour",
    description: "Workplace ethics, professional conduct, and anti-harassment standards.",
  },
  {
    name: "Leave policy acknowledgement",
    subtitle: "Leave",
    description: "Terms regarding annual, medical, casual, and maternity/paternity leaves.",
  },
  {
    name: "Data/privacy acknowledgement",
    subtitle: "Company data handling",
    description: "Compliance protocols regarding data protection, GDPR, and privacy guidelines.",
  },
  {
    name: "Bank details",
    subtitle: "Salary",
    description: "Direct deposit authorization, bank verification, and payroll details.",
  },
  {
    name: "NIC/identity documents",
    subtitle: "Records",
    description: "Official government identification records, passports, and citizenship verification.",
  },
  {
    name: "Emergency contact",
    subtitle: "Emergency",
    description: "Primary and secondary emergency points of contact and medical disclosures.",
  },
  {
    name: "Qualification / CV",
    subtitle: "HR file",
    description: "Academic certificates, verified CV, and professional licenses repository.",
  },
  {
    name: "Reference/background consent",
    subtitle: "Where appropriate",
    description: "Consent authorization forms for reference checks and background vetting.",
  },
  {
    name: "Company Asset Handover",
    subtitle: "Laptop/accessories etc.",
    description: "Equipment issuance forms, asset tracking serial numbers, and return terms.",
  },
  {
    name: "IT Account Access Form",
    subtitle: "System access",
    description: "Access authorization for ERP, cloud services, internal emails, and VPNs.",
  },
];

export function isPermanentEmployeeSubCategory(name: string): boolean {
  if (!name) return false;
  return EMPLOYEE_MANAGEMENT_SUB_CATEGORIES.some(
    (s) => s.name.trim().toLowerCase() === name.trim().toLowerCase()
  );
}

export const EMPLOYEE_MANAGEMENT_CATEGORY: MasterCategoryDefinition = {
  name: "Employee",
  description: "Standard human resources and employee lifecycle document templates.",
  icon: "Users",
  color: "#10B981",
  subCategories: EMPLOYEE_MANAGEMENT_SUB_CATEGORIES,
};