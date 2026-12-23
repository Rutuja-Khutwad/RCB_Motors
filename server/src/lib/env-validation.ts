import { env } from "../env.js";
import { logger } from "./logger.js";

/**
 * Validates critical environment variables at startup.
 * In production, refuses to start if security requirements are not met.
 */
export function validateCriticalEnv(): void {
  const isProduction = env.NODE_ENV === "production";

  if (!isProduction) {
    logger.debug("Running in development mode — skipping strict env validation");
    return;
  }

  const errors: string[] = [];

  // JWT_SECRET must be at least 32 characters and not an example/placeholder value
  const bannedSecrets = [
    "change-me-to-a-long-random-secret-at-least-32-chars",
    "RCBMotors@2026",
    "REPLACE_WITH_A_STRONG_PASSWORD"
  ];
  const looksLikePlaceholder = (value: string) =>
    /change[-_]?me|replace[-_]?with|example|placeholder|your[-_]/i.test(value);
  if (env.JWT_SECRET.length < 32) {
    errors.push("JWT_SECRET must be at least 32 characters in production");
  }
  if (bannedSecrets.includes(env.JWT_SECRET) || looksLikePlaceholder(env.JWT_SECRET)) {
    errors.push("JWT_SECRET must not be the example/placeholder value in production");
  }

  // OWNER_PASSWORD must not be an example value (including the .env.example literal)
  // and must be at least 12 characters
  if (env.OWNER_PASSWORD.length < 12) {
    errors.push("OWNER_PASSWORD must be at least 12 characters in production");
  }
  if (bannedSecrets.includes(env.OWNER_PASSWORD) || looksLikePlaceholder(env.OWNER_PASSWORD)) {
    errors.push("OWNER_PASSWORD must not be the example/placeholder value in production");
  }

  // Public URLs on real (non-localhost) hosts must be https in production.
  for (const [name, raw] of [
    ["CLIENT_URL", env.CLIENT_URL],
    ["PUBLIC_SITE_URL", env.PUBLIC_SITE_URL]
  ] as const) {
    try {
      const url = new URL(raw);
      const isLocalHost = ["localhost", "127.0.0.1", "::1"].includes(url.hostname);
      if (url.protocol === "http:" && !isLocalHost) {
        errors.push(`${name} must use https:// in production`);
      }
    } catch {
      errors.push(`${name} is not a valid URL`);
    }
  }

  if (errors.length > 0) {
    logger.fatal({ errors }, "Critical environment validation failed");
    throw new Error(`Environment validation failed:\n${errors.join("\n")}`);
  }

  logger.debug("Critical environment validation passed");
}