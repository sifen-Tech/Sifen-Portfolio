import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

const COOKIE_NAME = "sifdev_admin_token";

function getJwtSecret(): Uint8Array {
  const jwtSecret = process.env.JWT_SECRET;

  if (!jwtSecret) {
    throw new Error("Please define JWT_SECRET in environment variables.");
  }

  return new TextEncoder().encode(jwtSecret);
}

export type AdminSession = {
  adminId: string;
  email: string;
  role: "admin";
};

// Create a JWT token
export async function createAdminToken(
  admin: AdminSession
) {
  return await new SignJWT({
    email: admin.email,
    role: admin.role,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(admin.adminId)
    .setIssuedAt()
    .setExpirationTime("1d")
    .sign(getJwtSecret());
}

// Verify a JWT token
export async function verifyAdminToken(
  token: string
): Promise<AdminSession | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecret());

    if (
      typeof payload.sub !== "string" ||
      typeof payload.email !== "string" ||
      payload.role !== "admin"
    ) {
      return null;
    }

    return {
      adminId: payload.sub,
      email: payload.email,
      role: "admin",
    };
  } catch {
    return null;
  }
}

// Set the authentication cookie
export async function setAdminCookie(token: string) {
  const cookieStore = await cookies();

  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24,
  });
}

// Get the authenticated admin
export async function getAdminSession(): Promise<AdminSession | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;

  if (!token) {
    return null;
  }

  return verifyAdminToken(token);
}

// Remove the authentication cookie
export async function clearAdminCookie() {
  const cookieStore = await cookies();

  cookieStore.set(COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}
