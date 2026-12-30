"use server";

import { db } from "@/lib/db";
import { users } from "@/lib/db/schema/users";
import { roles } from "@/lib/db/schema/roles";
import { authentication } from "@/lib/db/schema/authentication";
import { eq, and, gt } from "drizzle-orm";
import { hashPassword, verifyPassword } from "@/lib/utils/password";
import { createSession, destroySession, getSession } from "@/lib/session";
import { generateUserId } from "@/lib/idEngine";
import { logAction } from "@/lib/logger";
import { v4 as uuidv4 } from "uuid";
import crypto from "crypto";
import fs from "fs";
import path from "path";
import { sendEmail } from "@/lib/email/resend";
import { PasswordResetEmail } from "@/emails/PasswordResetEmail";

/**
 * Server Action to register a new user.
 */
export async function signUpAction(formData: any) {
  try {
    const { name, email, password, roleId } = formData;

    if (!name || !email || !password || !roleId) {
      return { success: false, error: "All fields are required" };
    }

    // 1. Check if user already exists
    const existingUser = await db.select().from(users).where(eq(users.email, email));
    if (existingUser.length > 0) {
      return { success: false, error: "A user with this email already exists" };
    }

    // 2. Fetch the role to verify it exists and get color/name
    const roleResult = await db.select().from(roles).where(eq(roles.id, roleId));
    if (roleResult.length === 0) {
      return { success: false, error: "Selected system role is invalid" };
    }
    const role = roleResult[0];

    // 3. Count total users to generate unique, sequential ID
    const allUsers = await db.select().from(users);
    const sequence = allUsers.length + 1;
    const userId = generateUserId(name, sequence);

    // 4. Hash the password securely
    const passwordHash = hashPassword(password);

    // 5. Insert the user record
    await db.insert(users).values({
      id: userId,
      name,
      email,
      passwordHash,
      roleId,
      status: "Active",
      lastActive: new Date(),
    });

    // 6. Create encrypted session
    await createSession({
      userId,
      name,
      email,
      roleId,
      roleName: role.name,
      roleColor: role.color || "#10B981",
    });

    // 7. Log audit event
    await logAction(userId, "USER", {
      actionName: "USER_SIGN_UP",
      actor: userId,
      description: `User ${name} successfully signed up with role ${role.name} (${userId})`,
      time: new Date().toISOString(),
    });

    return { success: true };
  } catch (error: any) {
    console.error("[QB-AUTH] Sign-up failed:", error);
    return { success: false, error: error.message || "An unexpected error occurred" };
  }
}

/**
 * Server Action to log in an existing user.
 */
export async function signInAction(formData: any) {
  try {
    const { email, password } = formData;

    if (!email || !password) {
      return { success: false, error: "Email and password are required" };
    }

    // 1. Find the user
    const userResult = await db.select().from(users).where(eq(users.email, email));
    if (userResult.length === 0) {
      return { success: false, error: "Invalid email or password" };
    }
    const user = userResult[0];

    // 2. Validate password
    if (!user.passwordHash) {
      // If user has no password (e.g. legacy seed data), allow fallback to "password" for developer ease
      if (password === "password") {
        console.warn(`[QB-AUTH] Legacy login fallback used for ${email}`);
      } else {
        return { success: false, error: "Account has not been configured with a password yet" };
      }
    } else {
      const isCorrect = verifyPassword(password, user.passwordHash);
      if (!isCorrect) {
        return { success: false, error: "Invalid email or password" };
      }
    }

    // 3. Verify status
    if (user.status !== "Active") {
      return { success: false, error: "This user account is suspended or inactive" };
    }

    // 4. Fetch user's role
    let roleName = "Viewer";
    let roleColor = "#8B5CF6";
    if (user.roleId) {
      const roleResult = await db.select().from(roles).where(eq(roles.id, user.roleId));
      if (roleResult.length > 0) {
        roleName = roleResult[0].name;
        roleColor = roleResult[0].color || "#10B981";
      }
    }

    // 5. Create secure session
    await createSession({
      userId: user.id,
      name: user.name,
      email: user.email,
      roleId: user.roleId || "role-viewer",
      roleName,
      roleColor,
    });

    // 6. Update user last active timestamp
    await db.update(users).set({ lastActive: new Date() }).where(eq(users.id, user.id));

    // 7. Log sign in
    await logAction(user.id, "USER", {
      actionName: "USER_SIGN_IN",
      actor: user.id,
      description: `User ${user.name} logged in successfully`,
      time: new Date().toISOString(),
    });

    return { success: true };
  } catch (error: any) {
    console.error("[QB-AUTH] Sign-in failed:", error);
    return { success: false, error: error.message || "An unexpected error occurred" };
  }
}

/**
 * Server Action to sign out.
 */
export async function signOutAction() {
  try {
    await destroySession();
    return { success: true };
  } catch (error) {
    console.error("[QB-AUTH] Sign-out failed:", error);
    return { success: false, error: "Sign out failed" };
  }
}

/**
 * Server Action to request a password reset link and generate an OTP.
 */
export async function requestPasswordResetAction(formData: any) {
  try {
    const rawEmail = formData?.email;
    const email = typeof rawEmail === "string" ? rawEmail.trim() : "";

    if (!email) {
      return { success: false, error: "Email address is required." };
    }

    // 1. Verify user exists before generating an OTP
    const userResult = await db.select().from(users).where(eq(users.email, email));

    if (userResult.length === 0) {
      console.warn(`[QB-AUTH] Password reset requested for non-existent email: ${email}`);
      return {
        success: false,
        error:
          "We couldn't find an account with that email address. Please check for typos or contact your administrator.",
      };
    }

    const user = userResult[0];

    if (user.status !== "Active") {
      return {
        success: false,
        error: "This account is inactive or suspended. Please contact your administrator.",
      };
    }

    // 2. Generate 6-digit numeric OTP code
    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();

    // 3. Hash the OTP securely (SHA-256)
    const hashedOtp = crypto.createHash("sha256").update(otpCode).digest("hex");

    // 4. Store OTP in database
    const authId = uuidv4();
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes expiry

    await db.insert(authentication).values({
      id: authId,
      email: user.email,
      code: hashedOtp,
      expiresAt,
      isUsed: false,
    });

    const appBaseUrl =
      process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const resetUrl = `${appBaseUrl}/forgot-password?email=${encodeURIComponent(user.email)}&otp=${otpCode}`;

    // 5. Send real email via Resend TSX template
    const emailResult = await sendEmail({
      to: user.email,
      subject: "Reset Your Quantum Blaze Password",
      react: PasswordResetEmail({
        name: user.name,
        email: user.email,
        otpCode,
        resetUrl,
      }),
    });

    if (emailResult.success) {
      console.log(
        `[QB-AUTH] Password reset email sent via Resend to ${user.email} (ID: ${emailResult.id})`
      );
      return { success: true, email: user.email };
    }

    if (!emailResult.notConfigured) {
      return {
        success: false,
        error: emailResult.error || "Failed to send password reset email.",
      };
    }

    // Fallback simulator ONLY when Resend API key is not configured yet
    console.warn(
      "[QB-AUTH] Resend API key not configured. Falling back to local email simulator."
    );
    const emailDir = path.join(process.cwd(), "public", "emails");
    if (!fs.existsSync(emailDir)) {
      fs.mkdirSync(emailDir, { recursive: true });
    }
    fs.writeFileSync(
      path.join(emailDir, "last-reset-email.html"),
      `<p>Hi ${user.name}, your OTP code is <strong>${otpCode}</strong>. <a href="${resetUrl}">Verify and Reset Password</a></p>`
    );

    console.log("\n" + "═".repeat(60));
    console.log("🔐 [QB-AUTH] PASSWORD RESET SIMULATOR (Resend not configured)");
    console.log(`👤 Recipient: ${user.name} (${user.email})`);
    console.log(`🔑 Secure Code: [ ${otpCode} ]`);
    console.log(`🔗 Reset Link: ${resetUrl}`);
    console.log("═".repeat(60) + "\n");

    return { success: true, email: user.email };
  } catch (error: any) {
    console.error("[QB-AUTH] Request password reset failed:", error);
    return {
      success: false,
      error: "Unable to process your password reset request right now. Please try again later.",
    };
  }
}

/**
 * Server Action to verify OTP code and update password.
 */
export async function verifyOtpAndResetPasswordAction(formData: any) {
  try {
    const { email, otp, newPassword } = formData;

    if (!email || !otp || !newPassword) {
      return { success: false, error: "Email, OTP code, and new password are required" };
    }

    // 1. Hash the incoming OTP using SHA-256
    const hashedOtp = crypto.createHash("sha256").update(otp.trim()).digest("hex");

    // 2. Fetch unexpired, unused authentication codes for the email
    const activeRecords = await db
      .select()
      .from(authentication)
      .where(
        and(
          eq(authentication.email, email),
          eq(authentication.isUsed, false),
          gt(authentication.expiresAt, new Date())
        )
      );

    if (activeRecords.length === 0) {
      return {
        success: false,
        error: "The verification code is invalid, expired, or has already been used",
      };
    }

    // 3. Match code
    const matchingRecord = activeRecords.find((r) => r.code === hashedOtp);
    if (!matchingRecord) {
      return { success: false, error: "The verification code is incorrect" };
    }

    // 4. Fetch the user to update
    const userResult = await db.select().from(users).where(eq(users.email, email));
    if (userResult.length === 0) {
      return { success: false, error: "User account not found" };
    }
    const user = userResult[0];

    // 5. Mark code as used
    await db
      .update(authentication)
      .set({ isUsed: true })
      .where(eq(authentication.id, matchingRecord.id));

    // 6. Encrypt and update the user's password
    const newPasswordHash = hashPassword(newPassword);
    await db.update(users).set({ passwordHash: newPasswordHash }).where(eq(users.id, user.id));

    // 7. Log reset action
    await logAction(user.id, "USER", {
      actionName: "USER_PASSWORD_RESET",
      actor: user.id,
      description: `User ${user.name} successfully reset their password using OTP code`,
      time: new Date().toISOString(),
    });

    console.log(`[QB-AUTH] Password successfully updated for ${email} · Event USR-PW-RST`);

    return { success: true };
  } catch (error: any) {
    console.error("[QB-AUTH] OTP verification and reset failed:", error);
    return { success: false, error: error.message || "An unexpected error occurred" };
  }
}

/**
 * Server Action to retrieve the current session in client components.
 */
export async function getCurrentSessionAction() {
  return await getSession();
}
