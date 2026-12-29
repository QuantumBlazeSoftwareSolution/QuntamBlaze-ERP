import { pgTable, varchar, timestamp, text, integer, numeric } from "drizzle-orm/pg-core";
import { users } from "./users";
import { clients } from "./clients";
import { projects } from "./projects";

export const leads = pgTable("leads", {
  id: varchar("id", { length: 255 }).primaryKey(),
  company: varchar("company", { length: 255 }).notNull(),
  contactName: varchar("contact_name", { length: 255 }),
  contactEmail: varchar("contact_email", { length: 255 }),
  contactPhone: varchar("contact_phone", { length: 100 }),
  source: varchar("source", { length: 100 }), // Website, Facebook, Referral, Cold Outreach, Other
  status: varchar("status", { length: 50 }).default("New").notNull(), // New, Contacted, Qualified, Discovery, Proposal, Negotiation, Won, Lost
  priority: varchar("priority", { length: 50 }).default("Medium").notNull(), // Low, Medium, High
  score: integer("score").default(0),
  estimatedValue: numeric("estimated_value", { precision: 12, scale: 2 }).default("0"),
  serviceType: varchar("service_type", { length: 255 }), // Custom Web App, ERP/SaaS, Mobile App, UI/UX, Maintenance
  expectedTimeline: varchar("expected_timeline", { length: 100 }), // 1-3 Months, 3-6 Months, Urgent
  industry: varchar("industry", { length: 255 }),
  notes: text("notes"),
  lostReason: text("lost_reason"),
  nextFollowUpAt: timestamp("next_follow_up_at"),
  assignedTo: varchar("assigned_to", { length: 255 }).references(() => users.id),
  lastContactedAt: timestamp("last_contacted_at"),

  // Conversion links once won
  convertedClientId: varchar("converted_client_id", { length: 255 }).references(() => clients.id),
  convertedProjectId: varchar("converted_project_id", { length: 255 }).references(() => projects.id),
  convertedAt: timestamp("converted_at"),

  // Audit standards
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
  deletedAt: timestamp("deleted_at"),
});

export const leadActivities = pgTable("lead_activities", {
  id: varchar("id", { length: 255 }).primaryKey(),
  leadId: varchar("lead_id", { length: 255 })
    .references(() => leads.id, { onDelete: "cascade" })
    .notNull(),
  type: varchar("type", { length: 50 }).notNull(), // Call, Email, Meeting, Note, StatusChange
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  outcome: varchar("outcome", { length: 255 }),
  nextAction: varchar("next_action", { length: 255 }),
  nextActionDate: timestamp("next_action_date"),
  performedBy: varchar("performed_by", { length: 255 }).references(() => users.id),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type Lead = typeof leads.$inferSelect;
export type InsertLead = typeof leads.$inferInsert;

export type LeadActivity = typeof leadActivities.$inferSelect;
export type InsertLeadActivity = typeof leadActivities.$inferInsert;
