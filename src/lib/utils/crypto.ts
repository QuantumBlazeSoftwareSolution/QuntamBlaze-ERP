import crypto from "crypto";

const ALGORITHM = "aes-256-gcm";
const IV_LENGTH = 12;

const ENCRYPTION_SECRET =
  process.env.ENCRYPTION_SECRET ||
  process.env.SESSION_SECRET ||
  "quantum_blaze_super_secret_session_key_2026";

/**
 * Encrypts sensitive configuration values (e.g. API keys) using AES-256-GCM
 * before persisting them in PostgreSQL.
 */
export function encryptSecret(plainText: string): string {
  const iv = crypto.randomBytes(IV_LENGTH);
  const key = crypto.scryptSync(ENCRYPTION_SECRET, "qb-secret-salt", 32);
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);

  let encrypted = cipher.update(plainText, "utf8", "hex");
  encrypted += cipher.final("hex");

  const tag = cipher.getAuthTag();
  return `${iv.toString("hex")}:${tag.toString("hex")}:${encrypted}`;
}

/**
 * Decrypts AES-256-GCM encrypted secrets stored in PostgreSQL.
 */
export function decryptSecret(cipherText: string): string | null {
  try {
    const parts = cipherText.split(":");
    if (parts.length !== 3) return null;

    const [ivHex, tagHex, encryptedHex] = parts;
    const iv = Buffer.from(ivHex, "hex");
    const tag = Buffer.from(tagHex, "hex");
    const encrypted = Buffer.from(encryptedHex, "hex");

    const key = crypto.scryptSync(ENCRYPTION_SECRET, "qb-secret-salt", 32);
    const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
    decipher.setAuthTag(tag);

    let decrypted = decipher.update(encrypted, undefined, "utf8");
    decrypted += decipher.final("utf8");
    return decrypted;
  } catch (error) {
    console.error("[QB-CRYPTO] Secret decryption failed:", error);
    return null;
  }
}

/**
 * Masks an API key for safe display in client UI (never exposing the raw secret).
 */
export function maskApiKey(rawKey: string): string {
  if (!rawKey) return "";
  if (rawKey.length > 8) {
    return `${rawKey.slice(0, 4)}••••••••${rawKey.slice(-4)}`;
  }
  return "••••••••";
}
