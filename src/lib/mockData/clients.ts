<<<<<<< HEAD
export interface Client {
  id: string;
  name: string;
  abbr: string;
}

export const MOCK_CLIENTS: Client[] = [
  { id: "CLI-GOOG-26-001", name: "Google", abbr: "GOOG" },
  { id: "CLI-MSFT-26-002", name: "Microsoft", abbr: "MSFT" },
  { id: "CLI-AMZN-26-003", name: "Amazon", abbr: "AMZN" },
  { id: "CLI-META-26-004", name: "Meta", abbr: "META" },
  { id: "CLI-AAPL-26-005", name: "Apple", abbr: "AAPL" },
=======
import { Client } from "@/types/client";

export const MOCK_CLIENTS: Client[] = [
  {
    id: "CLI-GOOG-26-001",
    name: "Alphabet Inc.",
    industry: "Technology",
    billingAddress: "1600 Amphitheatre Parkway, Mountain View, CA",
    paymentTerms: "Net-30",
    contactPerson: "Sundar Pichai",
    contactEmail: "s.pichai@google.com",
    contactPhone: "+1 (650) 253-0000",
    activeProjects: ["PRJ-GOOG-26-001", "PRJ-GOOG-26-002", "PRJ-GOOG-26-003"],
    totalBilled: 4200000,
    status: "Active",
    joinedAt: "2023-01-15T09:00:00Z",
  },
  {
    id: "CLI-LOC-26-042",
    name: "Lockheed Martin",
    industry: "Aerospace",
    billingAddress: "6801 Rockledge Dr, Bethesda, MD",
    paymentTerms: "Net-45",
    contactPerson: "James Taiclet",
    contactEmail: "j.taiclet@lockheed.com",
    contactPhone: "+1 (301) 897-6000",
    activeProjects: ["PRJ-LOC-26-042", "PRJ-LOC-26-043"],
    totalBilled: 8900000,
    status: "Active",
    joinedAt: "2023-03-22T11:00:00Z",
  },
  {
    id: "CLI-GS-25-119",
    name: "Goldman Sachs",
    industry: "Finance",
    billingAddress: "200 West Street, New York, NY",
    paymentTerms: "Net-30",
    contactPerson: "David Solomon",
    contactEmail: "d.solomon@gs.com",
    contactPhone: "+1 (212) 902-1000",
    activeProjects: [],
    totalBilled: 1100000,
    status: "Inactive",
    joinedAt: "2023-05-10T14:30:00Z",
  },
>>>>>>> vihanga
];
