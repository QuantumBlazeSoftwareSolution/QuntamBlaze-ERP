import { PermanentSubCategoryItem, MasterCategoryDefinition } from "./types";

export const PERMANENT_FINANCE_AND_ACCOUNTING_SUB_CATEGORIES: PermanentSubCategoryItem[] = [
  {
    "name": "Annual Budget Template",
    "subtitle": "Plan annual income and expenses"
  },
  {
    "name": "Monthly Budget Template",
    "subtitle": "Control monthly spending"
  },
  {
    "name": "Chart of Accounts",
    "subtitle": "Standardize accounting categories"
  },
  {
    "name": "Sales Invoice Template",
    "subtitle": "Bill clients"
  },
  {
    "name": "Credit Note Template",
    "subtitle": "Adjust previously issued invoices"
  },
  {
    "name": "Pro Forma Invoice Template",
    "subtitle": "Provide preliminary billing details"
  },
  {
    "name": "Purchase Invoice Register",
    "subtitle": "Track supplier invoices"
  },
  {
    "name": "Expense Claim Form",
    "subtitle": "Record employee expenses"
  },
  {
    "name": "Expense Reimbursement Form",
    "subtitle": "Repay approved expenses"
  },
  {
    "name": "Petty Cash Register",
    "subtitle": "Track small cash transactions"
  },
  {
    "name": "Petty Cash Reconciliation",
    "subtitle": "Verify cash balance"
  },
  {
    "name": "Payment Voucher",
    "subtitle": "Document outgoing payments"
  },
  {
    "name": "Receipt Voucher",
    "subtitle": "Document money received"
  },
  {
    "name": "Payment Approval Form",
    "subtitle": "Authorize company payments"
  },
  {
    "name": "Accounts Receivable Register",
    "subtitle": "Track unpaid customer invoices"
  },
  {
    "name": "Accounts Payable Register",
    "subtitle": "Track supplier liabilities"
  },
  {
    "name": "Bank Reconciliation Worksheet",
    "subtitle": "Match accounts with bank records"
  },
  {
    "name": "Cash Flow Forecast",
    "subtitle": "Predict future cash needs"
  },
  {
    "name": "Profit & Loss Report",
    "subtitle": "Measure financial performance"
  },
  {
    "name": "Balance Sheet Template / Report",
    "subtitle": "Show assets and liabilities"
  },
  {
    "name": "Monthly Management Accounts Pack",
    "subtitle": "Review company financial position"
  },
  {
    "name": "Project Profitability Report",
    "subtitle": "Measure profit by project"
  },
  {
    "name": "Payroll Register",
    "subtitle": "Record salary calculations"
  },
  {
    "name": "Founder Loan / Capital Register",
    "subtitle": "Track founder funding"
  },
  {
    "name": "Fixed Asset Register",
    "subtitle": "Track equipment and depreciation"
  },
  {
    "name": "Depreciation Schedule",
    "subtitle": "Calculate asset depreciation"
  },
  {
    "name": "Tax Computation Working Paper",
    "subtitle": "Prepare tax calculations"
  },
  {
    "name": "VAT / SSCL Working Papers, if applicable",
    "subtitle": "Support relevant tax filings"
  },
  {
    "name": "WHT / APIT Records, if applicable",
    "subtitle": "Track applicable tax deductions"
  },
  {
    "name": "Tax Payment & Filing Calendar",
    "subtitle": "Monitor deadlines"
  },
  {
    "name": "Annual Financial Statements",
    "subtitle": "Prepare year-end financial reports"
  },
  {
    "name": "Audit Support File Checklist",
    "subtitle": "Prepare records for external audit"
  },
  {
    "name": "Financial Document Retention Policy",
    "subtitle": "Retain accounting evidence"
  }
];

export const FINANCE_AND_ACCOUNTING_CATEGORY: MasterCategoryDefinition = {
  name: "Finance & Accounting",
  description: "Budgets, invoices, payment vouchers, bank reconciliations, cash forecasts, and P&L.",
  icon: "DollarSign",
  color: "#059669",
  subCategories: PERMANENT_FINANCE_AND_ACCOUNTING_SUB_CATEGORIES,
};
