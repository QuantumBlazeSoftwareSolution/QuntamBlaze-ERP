import { pgTable, varchar, timestamp, text, integer } from "drizzle-orm/pg-core";

// Main Categories (e.g., Employee, Sales & Marketing, Projects, Legal, Finance)
export const templateCategories = pgTable("template_categories", {
  id: varchar("id", { length: 255 }).primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  icon: varchar("icon", { length: 50 }).default("Folder").notNull(),
  color: varchar("color", { length: 50 }).default("#10B981").notNull(),

  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Sub Categories under Main Category (e.g., Offer Letter, NDA, Experience Certificate under Employee)
export const templateSubCategories = pgTable("template_sub_categories", {
  id: varchar("id", { length: 255 }).primaryKey(),
  categoryId: varchar("category_id", { length: 255 })
    .references(() => templateCategories.id, { onDelete: "cascade" })
    .notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  subtitle: varchar("subtitle", { length: 255 }),
  description: text("description"),

  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Template Files attached to Sub Category (e.g. PDF, DOCX, etc.)
export const templateFiles = pgTable("template_files", {
  id: varchar("id", { length: 255 }).primaryKey(),
  subCategoryId: varchar("sub_category_id", { length: 255 })
    .references(() => templateSubCategories.id, { onDelete: "cascade" })
    .notNull(),
  categoryId: varchar("category_id", { length: 255 })
    .references(() => templateCategories.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 255 }).notNull(),
  fileType: varchar("file_type", { length: 20 }).notNull(), // 'pdf' | 'docx' | 'other'
  fileSize: integer("file_size").default(0).notNull(), // in bytes
  mimeType: varchar("mime_type", { length: 150 }).notNull(),
  gdriveFileId: varchar("gdrive_file_id", { length: 255 }).notNull(),
  webViewLink: text("web_view_link"),
  downloadLink: text("download_link"),

  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type TemplateCategory = typeof templateCategories.$inferSelect;
export type InsertTemplateCategory = typeof templateCategories.$inferInsert;

export type TemplateSubCategory = typeof templateSubCategories.$inferSelect;
export type InsertTemplateSubCategory = typeof templateSubCategories.$inferInsert;

export type TemplateFile = typeof templateFiles.$inferSelect;
export type InsertTemplateFile = typeof templateFiles.$inferInsert;
