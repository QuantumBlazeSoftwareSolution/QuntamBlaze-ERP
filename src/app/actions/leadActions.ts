"use server";

import { db } from "@/lib/db";
import {
  leads,
  leadActivities,
  clients,
  projects,
  users,
  Lead,
  LeadActivity,
  InsertLead,
  InsertLeadActivity,
  InsertClient,
  InsertProject,
} from "@/lib/db/schema";
import { eq, desc, and, isNull } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getSession } from "@/lib/session";
import { generateClientId, generateProjectId } from "@/lib/idEngine";
import { handleActionError, AppError } from "@/lib/errors";

export interface LeadWithActivities extends Lead {
  activities?: LeadActivity[];
  assigneeName?: string;
  convertedClientName?: string;
  convertedProjectName?: string;
}

/**
 * Helper to generate sequential Lead ID (e.g. LED-2026-0001)
 */
async function generateNextLeadId(): Promise<string> {
  const currentYear = new Date().getFullYear();
  const allLeads = await db.select({ id: leads.id }).from(leads);
  
  const count = allLeads.length + 1;
  const seqStr = count.toString().padStart(4, "0");
  return `LED-${currentYear}-${seqStr}`;
}

/**
 * 1. Fetch all leads with statistics
 */
export async function getLeadsAction(): Promise<{
  success: boolean;
  leads: LeadWithActivities[];
  error?: string;
}> {
  try {
    const rawLeads = await db
      .select({
        lead: leads,
        assigneeName: users.name,
      })
      .from(leads)
      .leftJoin(users, eq(leads.assignedTo, users.id))
      .where(isNull(leads.deletedAt))
      .orderBy(desc(leads.createdAt));

    // Fetch all activities for active leads to populate interaction history
    const allActivities = await db
      .select()
      .from(leadActivities)
      .orderBy(desc(leadActivities.createdAt));

    // Group activities by leadId
    const activitiesMap = new Map<string, LeadActivity[]>();
    for (const act of allActivities) {
      const list = activitiesMap.get(act.leadId) || [];
      list.push(act);
      activitiesMap.set(act.leadId, list);
    }

    const formattedLeads: LeadWithActivities[] = rawLeads.map((item) => ({
      ...item.lead,
      assigneeName: item.assigneeName || undefined,
      activities: activitiesMap.get(item.lead.id) || [],
    }));

    return { success: true, leads: formattedLeads };
  } catch (error: any) {
    return { ...handleActionError(error, "Failed to fetch leads.", "getLeadsAction"), leads: [] };
  }
}

/**
 * 2. Fetch single lead by ID with complete activity timeline
 */
export async function getLeadByIdAction(id: string): Promise<{
  success: boolean;
  lead?: LeadWithActivities;
  error?: string;
}> {
  try {
    const rawLead = await db
      .select({
        lead: leads,
        assigneeName: users.name,
        clientName: clients.name,
        projectName: projects.name,
      })
      .from(leads)
      .leftJoin(users, eq(leads.assignedTo, users.id))
      .leftJoin(clients, eq(leads.convertedClientId, clients.id))
      .leftJoin(projects, eq(leads.convertedProjectId, projects.id))
      .where(and(eq(leads.id, id), isNull(leads.deletedAt)))
      .limit(1);

    if (rawLead.length === 0) {
      return { success: false, error: "Lead not found." };
    }

    const activities = await db
      .select()
      .from(leadActivities)
      .where(eq(leadActivities.leadId, id))
      .orderBy(desc(leadActivities.createdAt));

    const leadData: LeadWithActivities = {
      ...rawLead[0].lead,
      assigneeName: rawLead[0].assigneeName || undefined,
      convertedClientName: rawLead[0].clientName || undefined,
      convertedProjectName: rawLead[0].projectName || undefined,
      activities,
    };

    return { success: true, lead: leadData };
  } catch (error: any) {
    return handleActionError(error, "Failed to get lead details.", "getLeadByIdAction");
  }
}

/**
 * 3. Create a New Lead
 */
export async function createLeadAction(formData: {
  company: string;
  contactName?: string;
  contactEmail?: string;
  contactPhone?: string;
  source?: string;
  serviceType?: string;
  estimatedValue?: number;
  expectedTimeline?: string;
  priority?: "Low" | "Medium" | "High";
  notes?: string;
  assignedTo?: string;
}): Promise<{ success: boolean; leadId?: string; error?: string }> {
  try {
    const session = await getSession();
    if (!session?.userId) {
      throw new AppError("Unauthorized. Please log in.", 401);
    }

    if (!formData.company?.trim()) {
      throw new Error("Company name is required.");
    }

    const leadId = await generateNextLeadId();

    const newLead: InsertLead = {
      id: leadId,
      company: formData.company.trim(),
      contactName: formData.contactName?.trim() || null,
      contactEmail: formData.contactEmail?.trim() || null,
      contactPhone: formData.contactPhone?.trim() || null,
      source: formData.source?.trim() || "Website",
      status: "New",
      priority: formData.priority || "Medium",
      score: 20, // Initial default score
      estimatedValue: (formData.estimatedValue || 0).toString(),
      serviceType: formData.serviceType?.trim() || "Custom Software Development",
      expectedTimeline: formData.expectedTimeline?.trim() || "1-3 Months",
      notes: formData.notes?.trim() || null,
      assignedTo: formData.assignedTo || session.userId,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    await db.insert(leads).values(newLead);

    // Initial system log activity
    const initialActivity: InsertLeadActivity = {
      id: `ACT-${Date.now().toString(36).toUpperCase()}`,
      leadId,
      type: "Note",
      title: "Lead Created",
      description: `Inquiry recorded from ${newLead.source} for ${newLead.serviceType}.`,
      performedBy: session.userId,
      createdAt: new Date(),
    };

    await db.insert(leadActivities).values(initialActivity);

    revalidatePath("/dashboard/leads");
    return { success: true, leadId };
  } catch (error: any) {
    return handleActionError(error, "Failed to create lead.", "createLeadAction");
  }
}

/**
 * 4. Update Lead Status (Pipeline Movement)
 */
export async function updateLeadStatusAction(
  leadId: string,
  newStatus: string,
  meta?: { lostReason?: string; notes?: string }
): Promise<{ success: boolean; error?: string }> {
  try {
    const session = await getSession();
    if (!session?.userId) {
      throw new AppError("Unauthorized. Please log in.", 401);
    }

    const existing = await db
      .select()
      .from(leads)
      .where(eq(leads.id, leadId))
      .limit(1);

    if (existing.length === 0) {
      throw new AppError("Lead not found.", 404);
    }

    const prevStatus = existing[0].status;

    await db
      .update(leads)
      .set({
        status: newStatus,
        lostReason: newStatus === "Lost" ? meta?.lostReason || "No reason specified" : null,
        updatedAt: new Date(),
      })
      .where(eq(leads.id, leadId));

    // Log status change activity
    const activity: InsertLeadActivity = {
      id: `ACT-${Date.now().toString(36).toUpperCase()}`,
      leadId,
      type: "StatusChange",
      title: `Status updated to ${newStatus}`,
      description: meta?.notes || `Stage transitioned from ${prevStatus} to ${newStatus}.`,
      performedBy: session.userId,
      createdAt: new Date(),
    };

    await db.insert(leadActivities).values(activity);

    revalidatePath("/dashboard/leads");
    return { success: true };
  } catch (error: any) {
    return handleActionError(error, "Failed to update lead status.", "updateLeadStatusAction");
  }
}

/**
 * 5. Add an Interaction/Activity (Call, Meeting, Note)
 */
export async function addLeadActivityAction(formData: {
  leadId: string;
  type: "Call" | "Meeting" | "Email" | "Note";
  title: string;
  description?: string;
  outcome?: string;
  nextAction?: string;
  nextActionDate?: Date;
}): Promise<{ success: boolean; error?: string }> {
  try {
    const session = await getSession();
    if (!session?.userId) {
      throw new AppError("Unauthorized. Please log in.", 401);
    }

    const activityId = `ACT-${Date.now().toString(36).toUpperCase()}`;

    const newActivity: InsertLeadActivity = {
      id: activityId,
      leadId: formData.leadId,
      type: formData.type,
      title: formData.title.trim(),
      description: formData.description?.trim() || null,
      outcome: formData.outcome?.trim() || null,
      nextAction: formData.nextAction?.trim() || null,
      nextActionDate: formData.nextActionDate || null,
      performedBy: session.userId,
      createdAt: new Date(),
    };

    await db.insert(leadActivities).values(newActivity);

    // Update lead's last contacted timestamp & next follow-up
    await db
      .update(leads)
      .set({
        lastContactedAt: new Date(),
        nextFollowUpAt: formData.nextActionDate || undefined,
        updatedAt: new Date(),
      })
      .where(eq(leads.id, formData.leadId));

    revalidatePath("/dashboard/leads");
    return { success: true };
  } catch (error: any) {
    return handleActionError(error, "Failed to log interaction.", "addLeadActivityAction");
  }
}

/**
 * 6. Convert Lead to WON (Auto-create Client and Project Transaction)
 */
export async function convertLeadToWonAction(
  leadId: string,
  conversionData: {
    projectName: string;
    agreedBudget: number;
    billingAddress?: string;
    paymentTerms?: string;
    projectDeadline?: Date;
    projectDescription?: string;
  }
): Promise<{
  success: boolean;
  clientId?: string;
  projectId?: string;
  error?: string;
}> {
  try {
    const session = await getSession();
    if (!session?.userId) {
      throw new AppError("Unauthorized. Please log in.", 401);
    }

    const existingLead = await db
      .select()
      .from(leads)
      .where(eq(leads.id, leadId))
      .limit(1);

    if (existingLead.length === 0) {
      throw new AppError("Lead not found.", 404);
    }

    const lead = existingLead[0];

    // Check if lead was already converted to prevent duplicates (Idempotent)
    if (lead.status === "Won" && lead.convertedClientId && lead.convertedProjectId) {
      return {
        success: true,
        clientId: lead.convertedClientId,
        projectId: lead.convertedProjectId,
      };
    }

    // Step A: Find existing Client by name or create a new Client record
    let clientId: string;
    const existingClients = await db
      .select()
      .from(clients)
      .where(eq(clients.name, lead.company))
      .limit(1);

    if (existingClients.length > 0) {
      clientId = existingClients[0].id;
    } else {
      const allClients = await db.select({ id: clients.id }).from(clients);
      clientId = generateClientId(lead.company, allClients.length);

      const newClient: InsertClient = {
        id: clientId,
        name: lead.company,
        billingAddress: conversionData.billingAddress || "Standard Billing Address",
        paymentTerms: conversionData.paymentTerms || "Net-30",
        contactPerson: lead.contactName || "Primary Contact",
        contactEmail: lead.contactEmail || null,
        contactPhone: lead.contactPhone || null,
        status: "Active",
        joinedAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      await db.insert(clients).values(newClient);
    }

    // Step B: Create Project Record linked to Client
    const allProjects = await db.select({ id: projects.id }).from(projects);
    const projectId = generateProjectId(lead.company, allProjects.length);

    const newProject: InsertProject = {
      id: projectId,
      name: conversionData.projectName.trim() || `${lead.company} Project`,
      clientId: clientId,
      budget: (conversionData.agreedBudget || Number(lead.estimatedValue) || 0).toString(),
      status: "Planning",
      startDate: new Date(),
      deadline: conversionData.projectDeadline || null,
      progress: 0,
      description:
        conversionData.projectDescription?.trim() ||
        lead.notes ||
        `Project created from Won Lead ${lead.id}`,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    await db.insert(projects).values(newProject);

    // Step C: Update Lead Status to Won with conversion references
    await db
      .update(leads)
      .set({
        status: "Won",
        convertedClientId: clientId,
        convertedProjectId: projectId,
        convertedAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(leads.id, leadId));

    // Step D: Log Won Activity
    const wonActivity: InsertLeadActivity = {
      id: `ACT-${Date.now().toString(36).toUpperCase()}`,
      leadId,
      type: "StatusChange",
      title: "Deal WON — Converted to Client & Project",
      description: `Client established (${clientId}) and Project initialized (${projectId}) with budget LKR ${newProject.budget}.`,
      performedBy: session.userId,
      createdAt: new Date(),
    };

    await db.insert(leadActivities).values(wonActivity);

    revalidatePath("/dashboard/leads");
    revalidatePath("/dashboard/clients");
    revalidatePath("/dashboard/projects");

    return {
      success: true,
      clientId,
      projectId,
    };
  } catch (error: any) {
    return handleActionError(error, "Failed to convert lead to client and project.", "convertLeadToWonAction");
  }
}

