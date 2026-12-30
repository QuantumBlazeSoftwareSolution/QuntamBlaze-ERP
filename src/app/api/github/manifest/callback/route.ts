import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { db } from "@/lib/db";
import { systemConfig } from "@/lib/db/schema";
import { getSession } from "@/lib/session";
import { encrypt } from "@/lib/crypto";
import { logAction } from "@/lib/logger";
import { revalidatePath } from "next/cache";

export async function GET(request: NextRequest) {
  const forwardedHost = request.headers.get("x-forwarded-host");
  const forwardedProto = request.headers.get("x-forwarded-proto") || "https";
  const origin = (
    process.env.NEXT_PUBLIC_APP_URL ||
    (forwardedHost ? `${forwardedProto}://${forwardedHost}` : request.nextUrl.origin)
  ).replace(/\/+$/, "");
  const settingsUrl = `${origin}/dashboard/settings?tab=integrations`;

  try {
    const session = await getSession();
    if (!session?.userId) {
      return NextResponse.redirect(`${origin}/login`);
    }

    const code = request.nextUrl.searchParams.get("code")?.trim();
    const state = request.nextUrl.searchParams.get("state")?.trim();

    if (!code) {
      return NextResponse.redirect(
        `${settingsUrl}&github_error=${encodeURIComponent("Missing GitHub manifest authorization code.")}`
      );
    }

    const cookieStore = await cookies();
    const savedState = cookieStore.get("qb_gh_manifest_state")?.value;
    const savedOrg = cookieStore.get("qb_gh_manifest_org")?.value || "";

    if (savedState && state !== savedState) {
      return NextResponse.redirect(
        `${settingsUrl}&github_error=${encodeURIComponent("Invalid or expired GitHub manifest state. Please try again.")}`
      );
    }

    cookieStore.delete("qb_gh_manifest_state");
    cookieStore.delete("qb_gh_manifest_org");

    const conversionRes = await fetch(
      `https://api.github.com/app-manifests/${encodeURIComponent(code)}/conversions`,
      {
        method: "POST",
        headers: {
          Accept: "application/vnd.github+json",
          "User-Agent": "QuantumBlaze-ERP",
        },
      }
    );

    if (!conversionRes.ok) {
      const errBody = await conversionRes.json().catch(() => ({}));
      const msg =
        errBody?.message || `GitHub manifest exchange failed (HTTP ${conversionRes.status}).`;
      return NextResponse.redirect(
        `${settingsUrl}&github_error=${encodeURIComponent(msg)}`
      );
    }

    const appData = await conversionRes.json();

    if (!appData?.id || !appData?.client_id || !appData?.client_secret || !appData?.pem) {
      return NextResponse.redirect(
        `${settingsUrl}&github_error=${encodeURIComponent("GitHub did not return complete App credentials.")}`
      );
    }

    const resolvedOrg = savedOrg || appData?.owner?.login || "";

    const payload = {
      appId: String(appData.id),
      clientId: String(appData.client_id),
      clientSecretEncrypted: encrypt(String(appData.client_secret)),
      privateKeyEncrypted: encrypt(String(appData.pem)),
      webhookSecretEncrypted: appData.webhook_secret
        ? encrypt(String(appData.webhook_secret))
        : undefined,
      orgName: resolvedOrg,
      appSlug: appData.slug ? String(appData.slug) : undefined,
    };

    await db
      .insert(systemConfig)
      .values({
        key: "github_config",
        value: payload,
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: systemConfig.key,
        set: {
          value: payload,
          updatedAt: new Date(),
        },
      });

    await logAction("github_config", "SYSTEM", {
      actionName: "GITHUB_MANIFEST_APP_CREATED",
      actor: session.userId,
      description: `Configured GitHub App #${payload.appId} (${appData.slug || "app"}) via One-Click Manifest flow`,
      time: new Date().toISOString(),
    });

    revalidatePath("/dashboard/settings");
    revalidatePath("/dashboard/development");

    // Redirect user to install the newly created GitHub App on their organization/repositories
    if (appData.slug) {
      return NextResponse.redirect(
        `https://github.com/apps/${encodeURIComponent(appData.slug)}/installations/new`
      );
    }

    return NextResponse.redirect(`${settingsUrl}&github_manifest_success=1`);
  } catch (error) {
    console.error("[QB-GITHUB-MANIFEST] Callback error:", error);
    return NextResponse.redirect(
      `${settingsUrl}&github_error=${encodeURIComponent("Failed to complete GitHub App Manifest setup.")}`
    );
  }
}
