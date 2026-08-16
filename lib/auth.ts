import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import bcrypt from "bcryptjs";

const JWT_SECRET = process.env.JWT_SECRET || "";
const SESSION_COOKIE = "scrolltrack_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 30; // 30 days

function secretKey() {
  if (!JWT_SECRET) {
    throw new Error(
      "JWT_SECRET is missing. Copy .env.local.example to .env.local and set it."
    );
  }
  return new TextEncoder().encode(JWT_SECRET);
}

export type SessionPayload = {
  userId: string;
  email: string;
  name: string;
};

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(
  password: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function createSessionToken(
  payload: SessionPayload
): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_TTL_SECONDS}s`)
    .sign(secretKey());
}

export async function verifySessionToken(
  token: string
): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, secretKey());
    return payload as unknown as SessionPayload;
  } catch {
    return null;
  }
}

/** Reads and verifies the session cookie in a Server Component / Route Handler. */
export async function getSession(): Promise<SessionPayload | null> {
  const token = cookies().get(SESSION_COOKIE)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

export function sessionCookieOptions() {
  return {
    name: SESSION_COOKIE,
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  };
}

export const SESSION_COOKIE_NAME = SESSION_COOKIE;

/**
 * Verifies the extension's bearer token (Authorization: Bearer <token>)
 * against a user's stored extensionToken. Kept separate from the web
 * session cookie because a Manifest V3 content-script/service-worker
 * cannot reliably send same-site cookies to http://localhost:3000.
 */
export function getBearerToken(req: Request): string | null {
  const header = req.headers.get("authorization") || "";
  const [scheme, token] = header.split(" ");
  if (scheme?.toLowerCase() !== "bearer" || !token) return null;
  return token.trim();
}

/** Looks up the user that owns a given extension token. Returns null if none matches. */
export async function resolveUserByExtensionToken(token: string) {
  const { connectDB } = await import("@/lib/db");
  const User = (await import("@/models/User")).default;
  await connectDB();
  return User.findOne({ extensionToken: token });
}

/**
 * Resolves the current user from either the web session cookie or an
 * extension bearer token, whichever is present. Used by endpoints (like
 * /api/stats/today) that both the dashboard and the extension popup call.
 */
export async function resolveUserId(req: Request): Promise<string | null> {
  const session = await getSession();
  if (session) return session.userId;

  const token = getBearerToken(req);
  if (!token) return null;
  const user = await resolveUserByExtensionToken(token);
  return user ? user._id.toString() : null;
}
