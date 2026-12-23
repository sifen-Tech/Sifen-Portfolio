
import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Admin from "@/models/Admin";
import { compare } from "bcryptjs";
import {
  createAdminToken,
  setAdminCookie,
} from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const { email, password } = body;

    // Validate input types
    if (
      typeof email !== "string" ||
      typeof password !== "string"
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Email and password are required.",
        },
        { status: 400 }
      );
    }

    const cleanEmail = email.trim().toLowerCase();

    if (
      !cleanEmail ||
      cleanEmail.length > 254 ||
      !password ||
      password.length > 128
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid email or password.",
        },
        { status: 400 }
      );
    }

    // Connect to MongoDB
    await connectDB();

    // Find administrator and retrieve password hash
    const admin = await Admin.findOne({
      email: cleanEmail,
    }).select("+passwordHash");

    // Check whether administrator exists
    if (!admin) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid email or password.",
        },
        { status: 401 }
      );
    }

    // Verify password
    const passwordMatches = await compare(
      password,
      admin.passwordHash
    );

    if (!passwordMatches) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid email or password.",
        },
        { status: 401 }
      );
    }

    // Create JWT token
    const token = await createAdminToken({
      adminId: admin._id.toString(),
      email: admin.email,
      role: "admin",
    });

    // Store token in secure HTTP-only cookie
    await setAdminCookie(token);

    return NextResponse.json(
      {
        success: true,
        message: "Login successful.",
        admin: {
          name: admin.name,
          email: admin.email,
          role: admin.role,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Admin login error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Something went wrong. Please try again.",
      },
      { status: 500 }
    );
  }
}
