import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { z } from "zod";
import { eq, isNull } from "drizzle-orm";
import { db } from "@/lib/db";
import { users, roles } from "@/lib/db/schema";
import { hashPassword } from "@/lib/utils/password";
import { generateUserId } from "@/lib/idEngine";
import { logAction } from "@/lib/logger";
import { getSafeErrorMessage } from "@/lib/errors";

const signupPayloadSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(255),
  email: z.string().trim().toLowerCase().email("Please provide a valid email address").max(255),
  password: z.string().min(8, "Password must be at least 8 characters").max(128),
  roleId: z.string().trim().min(1).max(255).optional(),
});

/**
 * Constant-time comparison using SHA-256 digests so key lengths are never leaked.
 */
function verifyApiKey(providedKey: string | null, expectedKey: string): boolean {
  if (!providedKey || !expectedKey) return false;
  const providedDigest = crypto.createHash("sha256").update(providedKey).digest();
  const expectedDigest = crypto.createHash("sha256").update(expectedKey).digest();
  return crypto.timingSafeEqual(providedDigest, expectedDigest);
}

/**
 * Resolves the target role for signup.
 * If roleId is omitted (e.g. bootstrapping the first Admin in a fresh production DB),
 * locates an existing Admin role or creates the default "Admin" system role.
 */
async function resolveTargetRole(roleId?: string) {
  if (roleId) {
    const [found] = await db
      .select()
      .from(roles)
      .where(eq(roles.id, roleId))
      .limit(1);

    if (!found || found.deletedAt) {
      return { error: "Selected system role is invalid or inactive." as const };
    }
    return { role: found };
  }

  const activeRoles = await db
    .select()
    .from(roles)
    .where(isNull(roles.deletedAt));

  const adminRole = activeRoles.find((r) =>
    ["admin", "administrator", "super admin"].includes(r.name.trim().toLowerCase())
  );

  if (adminRole) {
    return { role: adminRole };
  }

  const [createdAdminRole] = await db
    .insert(roles)
    .values({
      id: "role-admin",
      name: "Admin",
      description: "Full system administrator access",
      color: "#10B981",
      isSystem: true,
      permissions: { all: true },
    })
    .returning();

  return { role: createdAdminRole };
}

export async function POST(request: NextRequest) {
  try {
    const configuredApiKey = process.env.SIGNUP_API_KEY;
    if (!configuredApiKey) {
      return NextResponse.json(
        { success: false, error: "Signup API key is not configured on the server." },
        { status: 503 }
      );
    }

    const providedApiKey = request.headers.get("x-api-key");
    if (!verifyApiKey(providedApiKey, configuredApiKey)) {
      return NextResponse.json(
        { success: false, error: "Unauthorized: Invalid or missing x-api-key header." },
        { status: 401 }
      );
    }

    let rawBody: unknown;
    try {
      rawBody = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, error: "Invalid JSON request body." },
        { status: 400 }
      );
    }

    const parsed = signupPayloadSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: parsed.error.issues[0]?.message || "Invalid signup payload.",
        },
        { status: 400 }
      );
    }

    const { name, email, password, roleId } = parsed.data;

    // 1. Prevent duplicate accounts
    const existingUser = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (existingUser.length > 0) {
      return NextResponse.json(
        { success: false, error: "A user with this email already exists." },
        { status: 409 }
      );
    }

    // 2. Resolve or bootstrap Admin role
    const roleResolution = await resolveTargetRole(roleId);
    if ("error" in roleResolution) {
      return NextResponse.json(
        { success: false, error: roleResolution.error },
        { status: 400 }
      );
    }
    const targetRole = roleResolution.role;

    // 3. Generate sequential user ID & hash password
    const allUsers = await db.select({ id: users.id }).from(users);
    const userId = generateUserId(name, allUsers.length + 1);
    const passwordHash = hashPassword(password);

    // 4. Insert user
    const [createdUser] = await db
      .insert(users)
      .values({
        id: userId,
        name,
        email,
        passwordHash,
        roleId: targetRole.id,
        status: "Active",
        lastActive: new Date(),
      })
      .returning({
        id: users.id,
        name: users.name,
        email: users.email,
        roleId: users.roleId,
        status: users.status,
        createdAt: users.createdAt,
      });

    // 5. Audit log
    await logAction(createdUser.id, "USER", {
      actionName: "API_USER_SIGN_UP",
      actor: createdUser.id,
      description: `User ${name} (${email}) created via /api/auth/signup with role ${targetRole.name}`,
      time: new Date().toISOString(),
    });

    return NextResponse.json(
      {
        success: true,
        user: {
          ...createdUser,
          roleName: targetRole.name,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("[QB-API-SIGNUP] Failed:", error);
    return NextResponse.json(
      {
        success: false,
        error: getSafeErrorMessage(error, "Unable to complete signup right now."),
      },
      { status: 500 }
    );
  }
}
