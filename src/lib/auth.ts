import bcrypt from "bcryptjs";
import crypto from "crypto";
import { cookies } from "next/headers";
import { supabaseAdmin } from "@/lib/supabase";

export const SESSION_COOKIE_NAME = "az_pharmacy_session";
export const SESSION_MAX_AGE_SECONDS = 30 * 24 * 60 * 60; // 30 days

export interface AuthUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string | null;
  role: string;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

/**
 * Hash a plain password using bcrypt (cost 10)
 */
export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

/**
 * Verify a plain password against stored bcrypt hash
 */
export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  if (!password || !hash) return false;
  return bcrypt.compare(password, hash);
}

/**
 * Ensures an Account record exists for this user and provider in Supabase
 */
export async function recordAccountProvider(
  userId: string,
  provider = "credentials",
  type = "credentials"
): Promise<void> {
  try {
    const accountId = crypto.randomUUID();
    await supabaseAdmin.from("Account").upsert(
      {
        id: accountId,
        userId,
        type,
        provider,
        providerAccountId: userId,
      },
      { onConflict: "provider,providerAccountId" }
    );
  } catch (err) {
    console.error("Error recording account provider:", err);
  }
}

/**
 * Creates a database session in Session table and sets the HTTP-only cookie
 */
export async function createSession(userId: string): Promise<string> {
  const sessionToken = crypto.randomBytes(32).toString("hex");
  const sessionId = crypto.randomUUID();
  const expires = new Date(Date.now() + SESSION_MAX_AGE_SECONDS * 1000).toISOString();

  // 1. Record session in database
  const { error: sessErr } = await supabaseAdmin.from("Session").insert({
    id: sessionId,
    sessionToken,
    userId,
    expires,
  });

  if (sessErr) {
    console.error("Failed to insert session in database:", sessErr);
    throw new Error("خطا در ایجاد نشست کاربری در پایگاه داده");
  }

  // 2. Ensure Account provider record exists
  await recordAccountProvider(userId, "credentials", "credentials");

  // 3. Set HTTP-only Cookie
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, sessionToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });

  return sessionToken;
}

/**
 * Deletes the current session from database and clears the cookie
 */
export async function destroySession(): Promise<void> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;

    if (token) {
      await supabaseAdmin.from("Session").delete().eq("sessionToken", token);
      cookieStore.delete(SESSION_COOKIE_NAME);
    }
  } catch (err) {
    console.error("Error destroying session:", err);
  }
}

/**
 * Retrieves the currently logged-in user from the database session cookie
 */
export async function getSessionUser(): Promise<AuthUser | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;

    if (!token) return null;

    const nowIso = new Date().toISOString();
    const { data: session, error } = await supabaseAdmin
      .from("Session")
      .select(`
        id,
        expires,
        user:User(
          id,
          email,
          firstName,
          lastName,
          phone,
          role,
          isActive,
          createdAt,
          updatedAt
        )
      `)
      .eq("sessionToken", token)
      .gt("expires", nowIso)
      .maybeSingle();

    if (error || !session || !session.user) {
      return null;
    }

    const u = session.user as unknown as AuthUser;
    if (!u.isActive) return null;

    return {
      id: u.id,
      email: u.email,
      firstName: u.firstName,
      lastName: u.lastName,
      phone: u.phone,
      role: u.role || "CUSTOMER",
      isActive: Boolean(u.isActive),
      createdAt: u.createdAt,
      updatedAt: u.updatedAt,
    };
  } catch (err) {
    console.error("Error retrieving session user:", err);
    return null;
  }
}
