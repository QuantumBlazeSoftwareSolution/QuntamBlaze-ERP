import { PermanentSubCategoryItem, MasterCategoryDefinition } from "./types";

export const PERMANENT_PARTNERSHIPS_AND_BUSINESS_ALLIANCES_SUB_CATEGORIES: PermanentSubCategoryItem[] = [
  {
    "name": "Partnership Proposal",
    "subtitle": "Present collaboration opportunities"
  },
  {
    "name": "Memorandum of Understanding (MoU)",
    "subtitle": "Document intended cooperation"
  },
  {
    "name": "Strategic Partnership Agreement",
    "subtitle": "Define the partnership"
  },
  {
    "name": "Joint Venture Agreement",
    "subtitle": "Establish a joint venture"
  },
  {
    "name": "Referral Partner Agreement",
    "subtitle": "Define referral arrangements"
  },
  {
    "name": "Reseller Agreement",
    "subtitle": "Define resale terms"
  },
  {
    "name": "Technology Partnership Agreement",
    "subtitle": "Document technology collaboration"
  },
  {
    "name": "Revenue-sharing Agreement",
    "subtitle": "Define contractual revenue distribution"
  },
  {
    "name": "Partnership Due Diligence Checklist",
    "subtitle": "Evaluate potential partners"
  },
  {
    "name": "Partnership Meeting Minutes",
    "subtitle": "Record discussions and decisions"
  },
  {
    "name": "Partnership Performance Review",
    "subtitle": "Evaluate results"
  },
  {
    "name": "Partnership Termination Agreement",
    "subtitle": "Document agreed termination"
  }
];

export const PARTNERSHIPS_AND_BUSINESS_ALLIANCES_CATEGORY: MasterCategoryDefinition = {
  name: "Partnerships & Business Alliances",
  description: "MoUs, joint ventures, reseller agreements, revenue sharing, and partner evaluations.",
  icon: "Handshake",
  color: "#2563EB",
  subCategories: PERMANENT_PARTNERSHIPS_AND_BUSINESS_ALLIANCES_SUB_CATEGORIES,
};
