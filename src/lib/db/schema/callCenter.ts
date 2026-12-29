import { pgTable, varchar, timestamp, text, integer } from "drizzle-orm/pg-core";
import { users } from "./users";

export const callSpeechCategories = pgTable("call_speech_categories", {
  id: varchar("id", { length: 255 }).primaryKey(),
  name: varchar("name", { length: 120 }).notNull(),
  description: text("description"),
  color: varchar("color", { length: 30 }).default("#10B981").notNull(),
  sortOrder: integer("sort_order").default(0).notNull(),
  createdBy: varchar("created_by", { length: 255 }).references(() => users.id),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
  deletedAt: timestamp("deleted_at"),
});

export const callSpeeches = pgTable("call_speeches", {
  id: varchar("id", { length: 255 }).primaryKey(),
  categoryId: varchar("category_id", { length: 255 })
    .references(() => callSpeechCategories.id, { onDelete: "restrict" })
    .notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  summary: text("summary"),
  defaultLeadSource: varchar("default_lead_source", { length: 100 }).default("Cold Outreach").notNull(),
  defaultServiceType: varchar("default_service_type", { length: 255 }),
  sortOrder: integer("sort_order").default(0).notNull(),
  createdBy: varchar("created_by", { length: 255 }).references(() => users.id),
  updatedBy: varchar("updated_by", { length: 255 }).references(() => users.id),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
  deletedAt: timestamp("deleted_at"),
});

export const callSpeechItems = pgTable("call_speech_items", {
  id: varchar("id", { length: 255 }).primaryKey(),
  speechId: varchar("speech_id", { length: 255 })
    .references(() => callSpeeches.id, { onDelete: "cascade" })
    .notNull(),
  title: varchar("title", { length: 150 }),
  content: text("content").notNull(),
  sortOrder: integer("sort_order").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type CallSpeechCategory = typeof callSpeechCategories.$inferSelect;
export type InsertCallSpeechCategory = typeof callSpeechCategories.$inferInsert;

export type CallSpeech = typeof callSpeeches.$inferSelect;
export type InsertCallSpeech = typeof callSpeeches.$inferInsert;

export type CallSpeechItem = typeof callSpeechItems.$inferSelect;
export type InsertCallSpeechItem = typeof callSpeechItems.$inferInsert;
