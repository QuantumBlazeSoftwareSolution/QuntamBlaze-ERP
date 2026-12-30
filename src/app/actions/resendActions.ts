"use server";

import { Resend } from "resend";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { systemConfig } from "@/lib/db/schema";
import { getSession } from "@/lib/session";
import { AppError, handleActionError } from "@/lib/errors";
import { logAction } from "@/lib/logger";
import { encryptSecret, decryptSecret, maskApiKey } from "@/lib/utils/crypto";
import { ResendStoredConfig } from "@/lib/email/resend";

const saveResendSchema = z.object({
  apiKey: z.string().trim().min(1, "Resend API key is required").max(500),
  fromEmail: z
    .string()
    .trim()
    .email("Please enter a valid sender email address")
    .default("onboarding@resend.dev"),
  fromName: z.string().trim().max(120).optional().default("Quantum Blaze ERP"),
});

async function requireSession() {
  const session = await getSession();
  if (!session?.userId) {
    throw new AppError("Unauthorized. Please log in.", 401);
  }
  return session;
}

export async function getResendStatusAction(): Promise<{
  success: boolean;
  isConfigured?: boolean;
  maskedApiKey?: string;
  fromEmail?: string;
  fromName?: string;
  error?: string;
}> {
  try {
    await requireSession();

    const [record] = await db
      .select()
      .from(systemConfig)
      .where(eq(systemConfig.key, "resend_config"))
      .limit(1);

    if (record?.value) {
      const cfg = record.value as Partial<ResendStoredConfig>;
      const decrypted = cfg.encryptedApiKey ? decryptSecret(cfg.encryptedApiKey) : null;
      return {
        success: true,
        isConfigured: !!decrypted,
        maskedApiKey: decrypted ? maskApiKey(decrypted) : "",
        fromEmail: cfg.fromEmail || "onboarding@resend.dev",
        fromName: cfg.fromName || "Quantum Blaze ERP",
      };
    }

    return {
      success: true,
      isConfigured: false,
      maskedApiKey: "",
      fromEmail: "onboarding@resend.dev",
      fromName: "Quantum Blaze ERP",
    };
  } catch (error) {
    return handleActionError(error, "Failed to read Resend configuration.", "getResendStatusAction");
  }
}

export async function saveResendConfigAction(input: {
  apiKey: string;
  fromEmail: string;
  fromName?: string;
}): Promise<{ success: boolean; error?: string }> {
  try {
    const session = await requireSession();
    const parsed = saveResendSchema.safeParse(input);
    if (!parsed.success) {
      throw new AppError(
        parsed.error.issues[0]?.message || "Invalid Resend configuration.",
        400
      );
    }

    let encryptedApiKey: string;

    // Preserve existing encrypted key if user did not replace the masked input
    if (parsed.data.apiKey.includes("••••")) {
      const [existing] = await db
        .select()
        .from(systemConfig)
        .where(eq(systemConfig.key, "resend_config"))
        .limit(1);

      const existingVal = existing?.value as Partial<ResendStoredConfig> | undefined;
      if (!existingVal?.encryptedApiKey) {
        throw new AppError("Please enter a valid Resend API key.", 400);
      }
      encryptedApiKey = existingVal.encryptedApiKey;
    } else {
      if (!parsed.data.apiKey.startsWith("re_")) {
        throw new AppError("Resend API keys typically start with 're_'. Please verify your key.", 400);
      }
      encryptedApiKey = encryptSecret(parsed.data.apiKey);
    }

    const storedConfig: ResendStoredConfig = {
      encryptedApiKey,
      fromEmail: parsed.data.fromEmail,
      fromName: parsed.data.fromName || "Quantum Blaze ERP",
    };

    await db
      .insert(systemConfig)
      .values({ key: "resend_config", value: storedConfig, updatedAt: new Date() })
      .onConflictDoUpdate({
        target: systemConfig.key,
        set: { value: storedConfig, updatedAt: new Date() },
      });

    // Audit log without exposing raw or encrypted secret
    await logAction("resend_config", "SYSTEM", {
      actionName: "UPDATE_RESEND_CONFIG",
      actor: session.userId,
      description: `Updated Resend email integration (From: ${storedConfig.fromName} <${storedConfig.fromEmail}>)`,
      time: new Date().toISOString(),
    });

    revalidatePath("/dashboard/settings");
    return { success: true };
  } catch (error) {
    return handleActionError(error, "Failed to save Resend configuration.", "saveResendConfigAction");
  }
}

export async function disconnectResendAction(): Promise<{ success: boolean; error?: string }> {
  try {
    const session = await requireSession();
    await db.delete(systemConfig).where(eq(systemConfig.key, "resend_config"));

    await logAction("resend_config", "SYSTEM", {
      actionName: "DISCONNECT_RESEND_CONFIG",
      actor: session.userId,
      description: "Disconnected Resend email integration",
      time: new Date().toISOString(),
    });

    revalidatePath("/dashboard/settings");
    return { success: true };
  } catch (error) {
    return handleActionError(error, "Failed to disconnect Resend.", "disconnectResendAction");
  }
}

export async function testResendConnectionAction(
  apiKeyInput: string
): Promise<{ success: boolean; message?: string; error?: string }> {
  try {
    await requireSession();
    let keyToTest = apiKeyInput?.trim() || "";

    if (!keyToTest || keyToTest.includes("••••")) {
      const [record] = await db
        .select()
        .from(systemConfig)
        .where(eq(systemConfig.key, "resend_config"))
        .limit(1);

      const cfg = record?.value as Partial<ResendStoredConfig> | undefined;
      keyToTest = cfg?.encryptedApiKey ? decryptSecret(cfg.encryptedApiKey) || "" : "";
    }

    if (!keyToTest) {
      throw new AppError("Please enter a Resend API key to test.", 400);
    }

    const resend = new Resend(keyToTest);
    const { data, error } = await resend.domains.list();

    if (error) {
      throw new AppError(error.message || "Resend API key verification failed.", 400);
    }

    const domainCount = data?.data?.length ?? 0;
    return {
      success: true,
      message: `Connected to Resend! (${domainCount} verified domain${domainCount === 1 ? "" : "s"} found)`,
    };
  } catch (error) {
    return handleActionError(error, "Resend connection check failed.", "testResendConnectionAction");
  }
}
