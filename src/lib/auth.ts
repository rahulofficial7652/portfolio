import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import { z } from "zod";

const adminCredentialsSchema = z.object({
  username: z.string().trim().min(1),
  password: z.string().optional(),
  passwordHash: z.string().optional(),
  sessionSecret: z.string().optional(),
});

const env = adminCredentialsSchema.safeParse({
  username: process.env.ADMIN_USERNAME,
  password: process.env.ADMIN_PASSWORD,
  passwordHash: process.env.ADMIN_PASSWORD_HASH,
  sessionSecret: process.env.ADMIN_SESSION_SECRET,
});

export const adminConfig = env.success ? env.data : null;

export type AdminSession = {
  username: string;
};

function looksLikeBcryptHash(value: string) {
  return /^\$2[aby]\$/.test(value);
}

/**
 * Check whether the current browser session is logged in as admin.
 */
export async function requireAdmin(): Promise<AdminSession | null> {
  if (!adminConfig?.username) {
    return null;
  }

  const cookieStore = await cookies();

  const isLoggedIn =
    cookieStore.get("admin_session")?.value === "authenticated";

  if (!isLoggedIn) {
    return null;
  }

  return {
    username: adminConfig.username,
  };
}

/**
 * Kept for compatibility with existing code.
 */
export async function createAdminSession() {
  if (!adminConfig?.username) {
    return null;
  }

  return "authenticated";
}

/**
 * Create a browser-session cookie.
 *
 * No maxAge or expires:
 * this makes it a session cookie rather than a persistent cookie.
 */
export async function setAdminSession(token?: string) {
  const cookieStore = await cookies();

  cookieStore.set("admin_session", "authenticated", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
  });
}

/**
 * Logout.
 */
export async function clearAdminSession() {
  const cookieStore = await cookies();

  cookieStore.delete("admin_session");
}

/**
 * Check username/password directly against environment variables.
 */
export async function verifyAdminCredentials(username: string, password: string) {
  if (!adminConfig?.username) {
    return false;
  }

  if (username !== adminConfig.username) {
    return false;
  }

  const configuredPasswordHash = adminConfig.passwordHash;
  if (configuredPasswordHash) {
    if (looksLikeBcryptHash(configuredPasswordHash)) {
      return bcrypt.compare(password, configuredPasswordHash);
    }

    return password === configuredPasswordHash;
  }

  const configuredPassword = adminConfig.password;
  if (configuredPassword) {
    return password === configuredPassword;
  }

  return false;
}