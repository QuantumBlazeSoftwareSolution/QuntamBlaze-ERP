"use server";

import { db } from "@/lib/db";
import {
  callSpeechCategories,
  callSpeeches,
  callSpeechItems,
  leads,
  leadActivities,
  CallSpeechCategory,
  CallSpeech,
  CallSpeechItem,
  InsertLead,
  InsertLeadActivity,
} from "@/lib/db/schema";
import { eq, asc, isNull, and, inArray } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { v4 as uuidv4 } from "uuid";
import { getSession, SessionData } from "@/lib/session";
import { AppError, handleActionError } from "@/lib/errors";
import { logAction } from "@/lib/logger";

export interface CallSpeechWithItems extends CallSpeech {
  categoryName: string;
  categoryColor: string;
  items: CallSpeechItem[];
}

export interface CallCenterData {
  categories: CallSpeechCategory[];
  speeches: CallSpeechWithItems[];
}

const categoryInputSchema = z.object({
  id: z.string().min(1).max(255).optional(),
  name: z.string().trim().min(2, "Category name must be at least 2 characters").max(120),
  description: z.string().trim().max(500).optional().nullable(),
  color: z
    .string()
    .trim()
    .regex(/^#[0-9A-Fa-f]{6}$/, "Invalid hex color")
    .default("#10B981"),
});

const speechItemInputSchema = z.object({
  id: z.string().min(1).max(255).optional(),
  title: z.string().trim().max(150).optional().nullable(),
  content: z.string().trim().min(1, "Script point content is required").max(4000),
});

const speechInputSchema = z.object({
  id: z.string().min(1).max(255).optional(),
  categoryId: z.string().trim().min(1, "Category is required").max(255),
  title: z.string().trim().min(2, "Speech title must be at least 2 characters").max(255),
  summary: z.string().trim().max(1000).optional().nullable(),
  defaultLeadSource: z.string().trim().min(1).max(100).default("Cold Outreach"),
  defaultServiceType: z.string().trim().max(255).optional().nullable(),
  items: z
    .array(speechItemInputSchema)
    .min(1, "Add at least one talking point to the speech")
    .max(50, "Maximum 50 talking points per speech"),
});

const reorderItemsSchema = z.object({
  speechId: z.string().trim().min(1).max(255),
  orderedItemIds: z.array(z.string().trim().min(1).max(255)).min(1).max(100),
});

const createLeadFromCallSchema = z.object({
  speechId: z.string().trim().min(1).max(255),
  speechTitle: z.string().trim().min(1).max(255),
  company: z.string().trim().min(1, "Company or client name is required").max(255),
  contactName: z.string().trim().max(255).optional(),
  contactPhone: z.string().trim().max(100).optional(),
  contactEmail: z
    .union([z.string().trim().email("Please enter a valid email address"), z.literal("")])
    .optional(),
  source: z.string().trim().min(1).max(100).default("Cold Outreach"),
  serviceType: z.string().trim().max(255).optional(),
  expectedTimeline: z.string().trim().max(100).optional(),
  estimatedValue: z.number().min(0).max(1000000000).optional(),
  priority: z.enum(["Low", "Medium", "High"]).default("Medium"),
  status: z.enum(["New", "Contacted", "Qualified"]).default("Contacted"),
  callOutcome: z.string().trim().max(255).optional(),
  notes: z.string().trim().max(5000).optional(),
});

async function requireSession(): Promise<SessionData> {
  const session = await getSession();
  if (!session?.userId) {
    throw new AppError("Unauthorized. Please log in.", 401);
  }
  return session;
}

async function generateNextLeadId(): Promise<string> {
  const currentYear = new Date().getFullYear();
  const allLeads = await db.select({ id: leads.id }).from(leads);
  const count = allLeads.length + 1;
  const seqStr = count.toString().padStart(4, "0");
  return `LED-${currentYear}-${seqStr}`;
}

/**
 * Fetch all active categories, speeches, and ordered script items.
 */
export async function getCallCenterDataAction(): Promise<{
  success: boolean;
  data?: CallCenterData;
  error?: string;
}> {
  try {
    await requireSession();

    const categories = await db
      .select()
      .from(callSpeechCategories)
      .where(isNull(callSpeechCategories.deletedAt))
      .orderBy(asc(callSpeechCategories.sortOrder), asc(callSpeechCategories.name));

    const speeches = await db
      .select()
      .from(callSpeeches)
      .where(isNull(callSpeeches.deletedAt))
      .orderBy(asc(callSpeeches.sortOrder), asc(callSpeeches.title));

    const speechIds = speeches.map((s) => s.id);
    const items =
      speechIds.length > 0
        ? await db
            .select()
            .from(callSpeechItems)
            .where(inArray(callSpeechItems.speechId, speechIds))
            .orderBy(asc(callSpeechItems.sortOrder), asc(callSpeechItems.createdAt))
        : [];

    const categoryMap = new Map(categories.map((c) => [c.id, c]));
    const itemsMap = new Map<string, CallSpeechItem[]>();

    for (const item of items) {
      const list = itemsMap.get(item.speechId) || [];
      list.push(item);
      itemsMap.set(item.speechId, list);
    }

    const enrichedSpeeches: CallSpeechWithItems[] = speeches
      .filter((s) => categoryMap.has(s.categoryId))
      .map((s) => {
        const cat = categoryMap.get(s.categoryId)!;
        return {
          ...s,
          categoryName: cat.name,
          categoryColor: cat.color,
          items: itemsMap.get(s.id) || [],
        };
      });

    return {
      success: true,
      data: {
        categories,
        speeches: enrichedSpeeches,
      },
    };
  } catch (error) {
    return handleActionError(error, "Failed to load Call Center data.", "getCallCenterDataAction");
  }
}

/**
 * Create a new call speech category.
 */
export async function createCategoryAction(
  input: z.infer<typeof categoryInputSchema>
): Promise<{ success: boolean; category?: CallSpeechCategory; error?: string }> {
  try {
    const session = await requireSession();
    const parsed = categoryInputSchema.safeParse(input);
    if (!parsed.success) {
      throw new AppError(parsed.error.issues[0]?.message || "Invalid category input.", 400);
    }

    const existingCategories = await db
      .select({ id: callSpeechCategories.id, name: callSpeechCategories.name })
      .from(callSpeechCategories)
      .where(isNull(callSpeechCategories.deletedAt));

    const duplicate = existingCategories.find(
      (c) => c.name.toLowerCase() === parsed.data.name.toLowerCase()
    );
    if (duplicate) {
      throw new AppError("A category with this name already exists.", 400);
    }

    const id = `CAT-${uuidv4().slice(0, 8).toUpperCase()}`;
    const [created] = await db
      .insert(callSpeechCategories)
      .values({
        id,
        name: parsed.data.name,
        description: parsed.data.description || null,
        color: parsed.data.color,
        sortOrder: existingCategories.length,
        createdBy: session.userId,
      })
      .returning();

    await logAction(id, "CALL_CENTER_CATEGORY", {
      actionName: "CALL_CATEGORY_CREATED",
      actor: session.userId,
      description: `Created call speech category "${created.name}"`,
      time: new Date().toISOString(),
    });

    revalidatePath("/dashboard/call-center");
    return { success: true, category: created };
  } catch (error) {
    return handleActionError(error, "Failed to create category.", "createCategoryAction");
  }
}

/**
 * Update an existing call speech category.
 */
export async function updateCategoryAction(
  input: z.infer<typeof categoryInputSchema>
): Promise<{ success: boolean; error?: string }> {
  try {
    const session = await requireSession();
    const parsed = categoryInputSchema.safeParse(input);
    if (!parsed.success || !parsed.data.id) {
      throw new AppError(parsed.error?.issues[0]?.message || "Category ID and valid fields are required.", 400);
    }

    const existing = await db
      .select()
      .from(callSpeechCategories)
      .where(and(eq(callSpeechCategories.id, parsed.data.id), isNull(callSpeechCategories.deletedAt)))
      .limit(1);

    if (existing.length === 0) {
      throw new AppError("Category not found.", 404);
    }

    await db
      .update(callSpeechCategories)
      .set({
        name: parsed.data.name,
        description: parsed.data.description || null,
        color: parsed.data.color,
        updatedAt: new Date(),
      })
      .where(eq(callSpeechCategories.id, parsed.data.id));

    await logAction(parsed.data.id, "CALL_CENTER_CATEGORY", {
      actionName: "CALL_CATEGORY_UPDATED",
      actor: session.userId,
      description: `Updated call speech category "${parsed.data.name}"`,
      time: new Date().toISOString(),
    });

    revalidatePath("/dashboard/call-center");
    return { success: true };
  } catch (error) {
    return handleActionError(error, "Failed to update category.", "updateCategoryAction");
  }
}

/**
 * Soft-delete a category (only if it has no active speeches).
 */
export async function deleteCategoryAction(
  categoryId: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const session = await requireSession();
    if (!categoryId?.trim()) {
      throw new AppError("Category ID is required.", 400);
    }

    const activeSpeeches = await db
      .select({ id: callSpeeches.id })
      .from(callSpeeches)
      .where(and(eq(callSpeeches.categoryId, categoryId), isNull(callSpeeches.deletedAt)))
      .limit(1);

    if (activeSpeeches.length > 0) {
      throw new AppError("Move or delete speeches in this category before deleting it.", 400);
    }

    await db
      .update(callSpeechCategories)
      .set({ deletedAt: new Date(), updatedAt: new Date() })
      .where(eq(callSpeechCategories.id, categoryId));

    await logAction(categoryId, "CALL_CENTER_CATEGORY", {
      actionName: "CALL_CATEGORY_DELETED",
      actor: session.userId,
      description: `Deleted call speech category ${categoryId}`,
      time: new Date().toISOString(),
    });

    revalidatePath("/dashboard/call-center");
    return { success: true };
  } catch (error) {
    return handleActionError(error, "Failed to delete category.", "deleteCategoryAction");
  }
}

/**
 * Create a new call speech with ordered script items.
 */
export async function createCallSpeechAction(
  input: z.infer<typeof speechInputSchema>
): Promise<{ success: boolean; speechId?: string; error?: string }> {
  try {
    const session = await requireSession();
    const parsed = speechInputSchema.safeParse(input);
    if (!parsed.success) {
      throw new AppError(parsed.error.issues[0]?.message || "Invalid speech data.", 400);
    }

    const category = await db
      .select({ id: callSpeechCategories.id })
      .from(callSpeechCategories)
      .where(and(eq(callSpeechCategories.id, parsed.data.categoryId), isNull(callSpeechCategories.deletedAt)))
      .limit(1);

    if (category.length === 0) {
      throw new AppError("Selected category was not found.", 404);
    }

    const existingSpeeches = await db
      .select({ id: callSpeeches.id })
      .from(callSpeeches)
      .where(isNull(callSpeeches.deletedAt));

    const speechId = `SPC-${uuidv4().slice(0, 8).toUpperCase()}`;

    await db.insert(callSpeeches).values({
      id: speechId,
      categoryId: parsed.data.categoryId,
      title: parsed.data.title,
      summary: parsed.data.summary || null,
      defaultLeadSource: parsed.data.defaultLeadSource,
      defaultServiceType: parsed.data.defaultServiceType || null,
      sortOrder: existingSpeeches.length,
      createdBy: session.userId,
      updatedBy: session.userId,
    });

    const itemsToInsert = parsed.data.items.map((item, idx) => ({
      id: `SCI-${uuidv4().slice(0, 8).toUpperCase()}`,
      speechId,
      title: item.title || null,
      content: item.content,
      sortOrder: idx,
    }));

    await db.insert(callSpeechItems).values(itemsToInsert);

    await logAction(speechId, "CALL_SPEECH", {
      actionName: "CALL_SPEECH_CREATED",
      actor: session.userId,
      description: `Created call speech "${parsed.data.title}" with ${itemsToInsert.length} talking points`,
      time: new Date().toISOString(),
    });

    revalidatePath("/dashboard/call-center");
    return { success: true, speechId };
  } catch (error) {
    return handleActionError(error, "Failed to create call speech.", "createCallSpeechAction");
  }
}

/**
 * Update an existing call speech and synchronize its ordered talking points.
 */
export async function updateCallSpeechAction(
  input: z.infer<typeof speechInputSchema>
): Promise<{ success: boolean; error?: string }> {
  try {
    const session = await requireSession();
    const parsed = speechInputSchema.safeParse(input);
    if (!parsed.success || !parsed.data.id) {
      throw new AppError(parsed.error?.issues[0]?.message || "Speech ID and valid fields are required.", 400);
    }

    const speechId = parsed.data.id;

    const existing = await db
      .select()
      .from(callSpeeches)
      .where(and(eq(callSpeeches.id, speechId), isNull(callSpeeches.deletedAt)))
      .limit(1);

    if (existing.length === 0) {
      throw new AppError("Call speech not found.", 404);
    }

    await db
      .update(callSpeeches)
      .set({
        categoryId: parsed.data.categoryId,
        title: parsed.data.title,
        summary: parsed.data.summary || null,
        defaultLeadSource: parsed.data.defaultLeadSource,
        defaultServiceType: parsed.data.defaultServiceType || null,
        updatedBy: session.userId,
        updatedAt: new Date(),
      })
      .where(eq(callSpeeches.id, speechId));

    // Replace items cleanly in order
    await db.delete(callSpeechItems).where(eq(callSpeechItems.speechId, speechId));

    const itemsToInsert = parsed.data.items.map((item, idx) => ({
      id: item.id && item.id.startsWith("SCI-") ? item.id : `SCI-${uuidv4().slice(0, 8).toUpperCase()}`,
      speechId,
      title: item.title || null,
      content: item.content,
      sortOrder: idx,
    }));

    await db.insert(callSpeechItems).values(itemsToInsert);

    await logAction(speechId, "CALL_SPEECH", {
      actionName: "CALL_SPEECH_UPDATED",
      actor: session.userId,
      description: `Updated call speech "${parsed.data.title}" (${itemsToInsert.length} talking points)`,
      time: new Date().toISOString(),
    });

    revalidatePath("/dashboard/call-center");
    return { success: true };
  } catch (error) {
    return handleActionError(error, "Failed to update call speech.", "updateCallSpeechAction");
  }
}

/**
 * Soft-delete a call speech.
 */
export async function deleteCallSpeechAction(
  speechId: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const session = await requireSession();
    if (!speechId?.trim()) {
      throw new AppError("Speech ID is required.", 400);
    }

    await db
      .update(callSpeeches)
      .set({ deletedAt: new Date(), updatedBy: session.userId, updatedAt: new Date() })
      .where(eq(callSpeeches.id, speechId));

    await logAction(speechId, "CALL_SPEECH", {
      actionName: "CALL_SPEECH_DELETED",
      actor: session.userId,
      description: `Deleted call speech ${speechId}`,
      time: new Date().toISOString(),
    });

    revalidatePath("/dashboard/call-center");
    return { success: true };
  } catch (error) {
    return handleActionError(error, "Failed to delete call speech.", "deleteCallSpeechAction");
  }
}

/**
 * Persist drag-and-drop / up-down reordering of talking points inside a speech.
 */
export async function reorderSpeechItemsAction(
  input: z.infer<typeof reorderItemsSchema>
): Promise<{ success: boolean; error?: string }> {
  try {
    const session = await requireSession();
    const parsed = reorderItemsSchema.safeParse(input);
    if (!parsed.success) {
      throw new AppError("Invalid reorder payload.", 400);
    }

    const { speechId, orderedItemIds } = parsed.data;

    const speech = await db
      .select({ id: callSpeeches.id })
      .from(callSpeeches)
      .where(and(eq(callSpeeches.id, speechId), isNull(callSpeeches.deletedAt)))
      .limit(1);

    if (speech.length === 0) {
      throw new AppError("Call speech not found.", 404);
    }

    const existingItems = await db
      .select({ id: callSpeechItems.id })
      .from(callSpeechItems)
      .where(eq(callSpeechItems.speechId, speechId));

    const existingSet = new Set(existingItems.map((i) => i.id));
    for (const id of orderedItemIds) {
      if (!existingSet.has(id)) {
        throw new AppError("One or more items do not belong to this speech.", 400);
      }
    }

    await Promise.all(
      orderedItemIds.map((itemId, index) =>
        db
          .update(callSpeechItems)
          .set({ sortOrder: index, updatedAt: new Date() })
          .where(and(eq(callSpeechItems.id, itemId), eq(callSpeechItems.speechId, speechId)))
      )
    );

    await db
      .update(callSpeeches)
      .set({ updatedBy: session.userId, updatedAt: new Date() })
      .where(eq(callSpeeches.id, speechId));

    revalidatePath("/dashboard/call-center");
    return { success: true };
  } catch (error) {
    return handleActionError(error, "Failed to reorder talking points.", "reorderSpeechItemsAction");
  }
}

/**
 * Create a CRM Lead directly from an active Call Center speech session,
 * recording both the Lead and a Call activity entry.
 */
export async function createLeadFromCallAction(
  input: z.infer<typeof createLeadFromCallSchema>
): Promise<{ success: boolean; leadId?: string; error?: string }> {
  try {
    const session = await requireSession();
    const parsed = createLeadFromCallSchema.safeParse(input);
    if (!parsed.success) {
      throw new AppError(parsed.error.issues[0]?.message || "Please check the lead details.", 400);
    }

    const data = parsed.data;
    const leadId = await generateNextLeadId();

    const newLead: InsertLead = {
      id: leadId,
      company: data.company,
      contactName: data.contactName || null,
      contactEmail: data.contactEmail || null,
      contactPhone: data.contactPhone || null,
      source: data.source || "Cold Outreach",
      status: data.status,
      priority: data.priority,
      score: data.status === "Qualified" ? 45 : 25,
      estimatedValue: (data.estimatedValue ?? 0).toString(),
      serviceType: data.serviceType || "Custom Software Development",
      expectedTimeline: data.expectedTimeline || "1-3 Months",
      notes: data.notes || null,
      assignedTo: session.userId,
      lastContactedAt: new Date(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    await db.insert(leads).values(newLead);

    const callActivity: InsertLeadActivity = {
      id: `ACT-${Date.now().toString(36).toUpperCase()}`,
      leadId,
      type: "Call",
      title: `Call Center: ${data.speechTitle}`,
      description: data.notes || `Lead captured during call using script "${data.speechTitle}".`,
      outcome: data.callOutcome || "Interested / Follow-up Scheduled",
      performedBy: session.userId,
      createdAt: new Date(),
    };

    await db.insert(leadActivities).values(callActivity);

    await logAction(leadId, "LEAD", {
      actionName: "CALL_CENTER_LEAD_CREATED",
      actor: session.userId,
      description: `Created lead ${leadId} (${data.company}) from Call Center speech "${data.speechTitle}"`,
      time: new Date().toISOString(),
    });

    revalidatePath("/dashboard/leads");
    revalidatePath("/dashboard/call-center");

    return { success: true, leadId };
  } catch (error) {
    return handleActionError(error, "Failed to create lead from call.", "createLeadFromCallAction");
  }
}

const importSpeechJsonItemSchema = z.object({
  title: z.string().trim().max(150).optional().nullable(),
  content: z.string().trim().min(1, "Each talking point must have content").max(4000),
});

const importSpeechJsonSchema = z.object({
  title: z.string().trim().min(2, "Speech title must be at least 2 characters").max(255),
  category: z.string().trim().min(1).max(120).optional(),
  summary: z.string().trim().max(1000).optional().nullable(),
  defaultLeadSource: z.string().trim().min(1).max(100).optional(),
  defaultServiceType: z.string().trim().max(255).optional().nullable(),
  items: z
    .array(importSpeechJsonItemSchema)
    .min(1, "Speech must contain at least one talking point")
    .max(50, "Maximum 50 talking points per speech"),
});

const IMPORT_CATEGORY_COLORS = [
  "#10B981",
  "#3B82F6",
  "#8B5CF6",
  "#F59E0B",
  "#EC4899",
  "#06B6D4",
  "#EF4444",
];

/**
 * Bulk-imports one or more call speeches from parsed JSON payloads,
 * automatically creating any missing categories in PostgreSQL.
 */
export async function importCallSpeechesJsonAction(
  payloads: Array<z.infer<typeof importSpeechJsonSchema>>
): Promise<{
  success: boolean;
  importedCount?: number;
  createdCategories?: string[];
  firstSpeechId?: string;
  error?: string;
}> {
  try {
    const session = await requireSession();
    const parsed = z
      .array(importSpeechJsonSchema)
      .min(1, "Provide at least one valid speech JSON file.")
      .max(25, "You can import up to 25 JSON files at once.")
      .safeParse(payloads);

    if (!parsed.success) {
      throw new AppError(
        parsed.error.issues[0]?.message || "Invalid JSON speech payload.",
        400
      );
    }

    const existingCategories = await db
      .select()
      .from(callSpeechCategories)
      .where(isNull(callSpeechCategories.deletedAt));

    const categoryByLowerName = new Map(
      existingCategories.map((c) => [c.name.trim().toLowerCase(), c])
    );

    const existingSpeeches = await db
      .select({ id: callSpeeches.id })
      .from(callSpeeches)
      .where(isNull(callSpeeches.deletedAt));

    let nextSpeechSort = existingSpeeches.length;
    let nextCategorySort = existingCategories.length;
    const createdCategories: string[] = [];
    let firstSpeechId: string | undefined;

    for (const speechData of parsed.data) {
      const categoryName = (speechData.category || "General").trim();
      const lowerName = categoryName.toLowerCase();

      let categoryRecord = categoryByLowerName.get(lowerName);
      if (!categoryRecord) {
        const newCatId = `CAT-${uuidv4().slice(0, 8).toUpperCase()}`;
        const color =
          IMPORT_CATEGORY_COLORS[nextCategorySort % IMPORT_CATEGORY_COLORS.length];

        const [insertedCat] = await db
          .insert(callSpeechCategories)
          .values({
            id: newCatId,
            name: categoryName,
            description: "Auto-created during JSON speech import",
            color,
            sortOrder: nextCategorySort++,
            createdBy: session.userId,
          })
          .returning();

        categoryRecord = insertedCat;
        categoryByLowerName.set(lowerName, insertedCat);
        createdCategories.push(categoryName);

        await logAction(newCatId, "CALL_CENTER_CATEGORY", {
          actionName: "CALL_CATEGORY_CREATED",
          actor: session.userId,
          description: `Auto-created category "${categoryName}" from JSON import`,
          time: new Date().toISOString(),
        });
      }

      const speechId = `SPC-${uuidv4().slice(0, 8).toUpperCase()}`;
      if (!firstSpeechId) firstSpeechId = speechId;

      await db.insert(callSpeeches).values({
        id: speechId,
        categoryId: categoryRecord.id,
        title: speechData.title,
        summary: speechData.summary || null,
        defaultLeadSource: speechData.defaultLeadSource || "Cold Outreach",
        defaultServiceType: speechData.defaultServiceType || null,
        sortOrder: nextSpeechSort++,
        createdBy: session.userId,
        updatedBy: session.userId,
      });

      const itemsToInsert = speechData.items.map((item, idx) => ({
        id: `SCI-${uuidv4().slice(0, 8).toUpperCase()}`,
        speechId,
        title: item.title || null,
        content: item.content,
        sortOrder: idx,
      }));

      await db.insert(callSpeechItems).values(itemsToInsert);

      await logAction(speechId, "CALL_SPEECH", {
        actionName: "CALL_SPEECH_IMPORTED",
        actor: session.userId,
        description: `Imported call speech "${speechData.title}" (${itemsToInsert.length} steps) into category "${categoryRecord.name}"`,
        time: new Date().toISOString(),
      });
    }

    revalidatePath("/dashboard/call-center");
    return {
      success: true,
      importedCount: parsed.data.length,
      createdCategories,
      firstSpeechId,
    };
  } catch (error) {
    return handleActionError(
      error,
      "Failed to import JSON call speeches.",
      "importCallSpeechesJsonAction"
    );
  }
}
