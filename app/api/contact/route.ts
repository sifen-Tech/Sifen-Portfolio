import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import { sendContactEmail } from "@/lib/mail";
import Contact from "@/models/Contact";

const EMAIL_PATTERN =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;

const MAX_NAME_LENGTH = 100;
const MAX_EMAIL_LENGTH = 254;
const MAX_SUBJECT_LENGTH = 150;
const MAX_MESSAGE_LENGTH = 5000;

const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 5;
const rateLimitStore = new Map<string, number[]>();

function getClientIp(request: Request): string {
  const forwardedFor = request.headers.get("x-forwarded-for");
  if (forwardedFor) {
    const firstIp = forwardedFor.split(",")[0]?.trim();
    if (firstIp) return firstIp;
  }

  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;

  return "unknown";
}

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const windowStart = now - RATE_LIMIT_WINDOW_MS;

  // Prune expired entries periodically to prevent unbounded growth.
  if (rateLimitStore.size > 500) {
    for (const [key, timestamps] of rateLimitStore.entries()) {
      const recent = timestamps.filter((ts) => ts > windowStart);
      if (recent.length === 0) {
        rateLimitStore.delete(key);
      } else {
        rateLimitStore.set(key, recent);
      }
    }
  }

  const recentRequests = (rateLimitStore.get(ip) ?? []).filter(
    (ts) => ts > windowStart
  );

  if (recentRequests.length >= RATE_LIMIT_MAX_REQUESTS) {
    rateLimitStore.set(ip, recentRequests);
    return true;
  }

  recentRequests.push(now);
  rateLimitStore.set(ip, recentRequests);
  return false;
}

function sanitizeSingleLine(value: string): string {
  return value.replace(/[\r\n\0\x00-\x1f\x7f]/g, " ").trim();
}

function sanitizeMessage(value: string): string {
  return value.replace(/\0/g, "").replace(/\r\n/g, "\n").trim();
}

export async function POST(request: Request) {
  try {
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, message: "Invalid request payload." },
        { status: 400 }
      );
    }

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        { success: false, message: "Invalid input." },
        { status: 400 }
      );
    }

    const { name, email, subject, message, website } = body as Record<
      string,
      unknown
    >;

    // Basic honeypot spam protection
    if (website !== undefined) {
      if (typeof website !== "string" || website.trim().length > 0) {
        return NextResponse.json(
          { success: false, message: "Invalid submission." },
          { status: 400 }
        );
      }
    }

    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof subject !== "string" ||
      typeof message !== "string"
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid input." },
        { status: 400 }
      );
    }

    const cleanName = sanitizeSingleLine(name);
    const cleanEmail = sanitizeSingleLine(email).toLowerCase();
    const cleanSubject = sanitizeSingleLine(subject);
    const cleanMessage = sanitizeMessage(message);

    if (!cleanName || !cleanEmail || !cleanSubject || !cleanMessage) {
      return NextResponse.json(
        { success: false, message: "All fields are required." },
        { status: 400 }
      );
    }

    if (
      cleanName.length > MAX_NAME_LENGTH ||
      cleanEmail.length > MAX_EMAIL_LENGTH ||
      cleanSubject.length > MAX_SUBJECT_LENGTH ||
      cleanMessage.length > MAX_MESSAGE_LENGTH
    ) {
      return NextResponse.json(
        { success: false, message: "One or more fields are too long." },
        { status: 400 }
      );
    }

    if (cleanEmail.includes("..") || !EMAIL_PATTERN.test(cleanEmail)) {
      return NextResponse.json(
        { success: false, message: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const clientIp = getClientIp(request);
    if (isRateLimited(clientIp)) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Too many messages sent. Please wait a few minutes before trying again.",
        },
        { status: 429 }
      );
    }

    await sendContactEmail({
      name: cleanName,
      email: cleanEmail,
      subject: cleanSubject,
      message: cleanMessage,
      submittedAt: new Date(),
    });

    try {
      await connectDB();
      await Contact.create({
        name: cleanName,
        email: cleanEmail,
        subject: cleanSubject,
        message: cleanMessage,
      });
    } catch (dbError) {
      // Email already succeeded; log DB persistence error without misleading the sender.
      console.error("Contact DB save error:", dbError);
    }

    return NextResponse.json(
      {
        success: true,
        message: "Your message was sent successfully!",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Contact API error:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          "Failed to send your message. Please try again later.",
      },
      { status: 500 }
    );
  }
}
