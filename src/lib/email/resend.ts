import React from "react";
import { Resend } from "resend";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { systemConfig } from "@/lib/db/schema";
import { decryptSecret } from "@/lib/utils/crypto";

export interface ResendStoredConfig {
  encryptedApiKey: string;
  fromEmail: string;
  fromName?: string;
}

export interface SendEmailOptions {
  to: string | string[];
  subject: string;
  react?: React.ReactElement;
  html?: string;
  replyTo?: string;
}

export interface SendEmailResult {
  success: boolean;
  id?: string;
  notConfigured?: boolean;
  error?: string;
}

/**
 * Loads decrypted Resend credentials from PostgreSQL (system_config),
 * falling back to RESEND_API_KEY env var if not configured in Settings.
 */
export async function getResendRuntimeConfig(): Promise<{
  apiKey: string | null;
  from: string;
}> {
  const defaultFromEmail = process.env.RESEND_FROM_EMAIL || "onboarding@resend.dev";
  const defaultFromName = process.env.RESEND_FROM_NAME || "Quantum Blaze ERP";

  try {
    const [record] = await db
      .select()
      .from(systemConfig)
      .where(eq(systemConfig.key, "resend_config"))
      .limit(1);

    if (record?.value) {
      const cfg = record.value as Partial<ResendStoredConfig>;
      const decryptedKey = cfg.encryptedApiKey ? decryptSecret(cfg.encryptedApiKey) : null;
      const fromEmail = cfg.fromEmail?.trim() || defaultFromEmail;
      const fromName = cfg.fromName?.trim() || defaultFromName;

      if (decryptedKey) {
        return {
          apiKey: decryptedKey,
          from: fromName ? `${fromName} <${fromEmail}>` : fromEmail,
        };
      }
    }
  } catch (err) {
    console.error("[QB-EMAIL] Failed to load resend_config from DB:", err);
  }

  const envKey = process.env.RESEND_API_KEY?.trim() || null;
  return {
    apiKey: envKey,
    from: `${defaultFromName} <${defaultFromEmail}>`,
  };
}

/**
 * Sends a transactional email via Resend using a React TSX template (`react`)
 * or raw HTML (`html`).
 */
export async function sendEmail(options: SendEmailOptions): Promise<SendEmailResult> {
  const { apiKey, from } = await getResendRuntimeConfig();

  if (!apiKey) {
    return {
      success: false,
      notConfigured: true,
      error: "Resend API key is not configured in System Settings.",
    };
  }

  if (!options.react && !options.html) {
    return {
      success: false,
      error: "Either a React email template or HTML content is required.",
    };
  }

  try {
    const resend = new Resend(apiKey);
    const { data, error } = await resend.emails.send({
      from,
      to: options.to,
      subject: options.subject,
      ...(options.react ? { react: options.react } : { html: options.html! }),
      ...(options.replyTo ? { replyTo: options.replyTo } : {}),
    });

    if (error) {
      console.error("[QB-EMAIL] Resend API error:", error);
      return {
        success: false,
        error: error.message || "Failed to send email via Resend.",
      };
    }

    return {
      success: true,
      id: data?.id,
    };
  } catch (err: any) {
    console.error("[QB-EMAIL] Unexpected error sending email:", err);
    return {
      success: false,
      error: "Failed to send email. Please check your Resend configuration.",
    };
  }
}
