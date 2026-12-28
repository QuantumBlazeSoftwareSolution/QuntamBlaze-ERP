/**
 * Safe Error Handler & Custom Exception Architecture
 * 
 * Provides centralized error sanitization so that internal server details,
 * raw SQL queries, database schema information, or stack traces are NEVER
 * leaked to the client browser / UI.
 */

export class AppError extends Error {
  public readonly isOperational: boolean;
  public readonly statusCode?: number;

  constructor(message: string, statusCode: number = 400) {
    super(message);
    this.name = "AppError";
    this.isOperational = true;
    this.statusCode = statusCode;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

/**
 * Sanitizes any caught error so it is safe to display in client UI or API responses.
 * 
 * - If it's an intended operational error (e.g. `AppError("Lead not found")`),
 *   the message is passed safely.
 * - If it's an unknown / system error (e.g. Postgres DB query error, connection failure),
 *   it logs the details on the server console and returns a clean, friendly fallback.
 */
export function getSafeErrorMessage(
  error: unknown,
  fallbackMessage = "An unexpected error occurred. Please try again or contact support."
): string {
  // If it's explicitly created as an AppError, it is safe to display.
  if (error instanceof AppError) {
    return error.message;
  }

  const message = error instanceof Error ? error.message : String(error);

  // Common user-safe operational errors that are intentionally thrown in code
  const safePatterns = [
    /unauthorized/i,
    /please log in/i,
    /not found/i,
    /invalid credentials/i,
    /already exists/i,
    /permission denied/i,
    /session expired/i,
  ];

  for (const pattern of safePatterns) {
    if (pattern.test(message)) {
      return message;
    }
  }

  // Detect raw SQL / Database / Driver leak patterns to prevent accidental exposure
  const isDbLeak = 
    /select|insert|update|delete|from|where|params|drizzle|neon|postgres|table|column|relation|syntax error|violates/i.test(message);

  if (isDbLeak || process.env.NODE_ENV === "production") {
    return fallbackMessage;
  }

  // In local dev, if it's not a DB query leak, return the message, otherwise fallback
  return isDbLeak ? fallbackMessage : message;
}

/**
 * Helper to wrap server action catch blocks consistently.
 * 
 * Usage:
 * ```ts
 * } catch (error) {
 *   return handleActionError(error, "Failed to convert lead to client.");
 * }
 * ```
 */
export function handleActionError(
  error: unknown,
  fallbackMessage: string,
  logContext?: string
): { success: false; error: string } {
  const context = logContext ? `[${logContext}] ` : "";
  console.error(`${context}Action error:`, error);
  
  return {
    success: false,
    error: getSafeErrorMessage(error, fallbackMessage),
  };
}
