import { PermanentSubCategoryItem, MasterCategoryDefinition } from "./types";

export const PERMANENT_PROCUREMENT_AND_VENDOR_SUB_CATEGORIES: PermanentSubCategoryItem[] = [
  {
    "name": "Purchase Request Form",
    "subtitle": "Request company purchases"
  },
  {
    "name": "Purchase Approval Form",
    "subtitle": "Authorize expenditure"
  },
  {
    "name": "Request for Quotation (RFQ)",
    "subtitle": "Request supplier pricing"
  },
  {
    "name": "Supplier Comparison Sheet",
    "subtitle": "Compare suppliers"
  },
  {
    "name": "Vendor Onboarding Form",
    "subtitle": "Register suppliers"
  },
  {
    "name": "Vendor Due Diligence Checklist",
    "subtitle": "Review supplier suitability"
  },
  {
    "name": "Vendor Agreement",
    "subtitle": "Document supplier terms"
  },
  {
    "name": "Purchase Order (PO) Template",
    "subtitle": "Place formal orders"
  },
  {
    "name": "Goods / Services Receipt Form",
    "subtitle": "Confirm receipt"
  },
  {
    "name": "Vendor Invoice Approval Form",
    "subtitle": "Verify supplier invoices"
  },
  {
    "name": "Vendor Payment Tracker",
    "subtitle": "Track payments"
  },
  {
    "name": "Vendor Performance Review",
    "subtitle": "Assess supplier service"
  },
  {
    "name": "Vendor Renewal / Termination Checklist",
    "subtitle": "Manage contract expiry"
  }
];

export const PROCUREMENT_AND_VENDOR_CATEGORY: MasterCategoryDefinition = {
  name: "Procurement & Vendor",
  description: "Purchase requests, RFQs, vendor due diligence, purchase orders, and payment trackers.",
  icon: "ShoppingBag",
  color: "#D97706",
  subCategories: PERMANENT_PROCUREMENT_AND_VENDOR_SUB_CATEGORIES,
};
