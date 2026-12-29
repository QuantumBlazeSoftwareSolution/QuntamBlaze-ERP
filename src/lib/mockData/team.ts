<<<<<<< HEAD
export interface TeamMember {
  id: string;
  name: string;
  initials: string;
  color: string;
}

export const MOCK_TEAM: TeamMember[] = [
  { id: "USR-JD-26-001", name: "James Doe", initials: "JD", color: "bg-accent/20 text-accent" },
  { id: "USR-AL-26-002", name: "Alice Lee", initials: "AL", color: "bg-success/20 text-success" },
  { id: "USR-MK-26-003", name: "Mark Kim", initials: "MK", color: "bg-warning/20 text-warning" },
  { id: "USR-SR-26-004", name: "Sara Raj", initials: "SR", color: "bg-danger/20 text-danger" },
  { id: "USR-VP-26-005", name: "Vic Park", initials: "VP", color: "bg-purple-500/20 text-purple-400" },
  { id: "USR-TC-26-006", name: "Tom Chen", initials: "TC", color: "bg-pink-500/20 text-pink-400" },
=======
import { TeamMember } from "@/types/team";

export const MOCK_TEAM: TeamMember[] = [
  {
    id: "USR-JK-26-001",
    name: "J. Kaelen",
    email: "jkaelen@qblaze.io",
    avatar:
      "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=100&auto=format&fit=crop",
    role: "Admin",
    activeProjects: ["PRJ-GOOG-26-001", "PRJ-AMZN-26-003"],
    lastActive: "2023.10.24 14:32Z",
    status: "Active",
  },
  {
    id: "USR-MR-26-042",
    name: "M. Rostova",
    email: "mrostova@qblaze.io",
    role: "Developer",
    activeProjects: ["PRJ-MSFT-26-042"],
    lastActive: "2023.10.24 10:11Z",
    status: "Inactive",
  },
  {
    id: "USR-JB-26-009",
    name: "J. Bourne",
    email: "jbourne@qblaze.io",
    role: "PM",
    activeProjects: ["PRJ-META-26-012"],
    lastActive: "1 hour ago",
    status: "Active",
  },
>>>>>>> vihanga
];
