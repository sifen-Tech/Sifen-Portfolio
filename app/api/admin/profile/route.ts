
import { NextRequest, NextResponse } from "next/server";

import connectDB from "@/lib/mongodb";
import { getAdminSession } from "@/lib/auth";
import Admin from "@/models/Admin";

async function getAuthenticatedAdmin(adminId: string) {
  await connectDB();

  const admin = await Admin.findById(adminId)
    .select("_id name email role profileImage profileImagePublicId resumeUrl resumePublicId");

  if (!admin || admin.role !== "admin") {
    return null;
  }

  return admin;
}

// Get profile settings
export async function GET() {
  const session = await getAdminSession();

  if (!session) {
    return NextResponse.json(
      { success: false, message: "Unauthorized." },
      { status: 401 }
    );
  }

  try {
    const admin = await getAuthenticatedAdmin(session.adminId);

    if (!admin) {
      return NextResponse.json(
        { success: false, message: "Unauthorized." },
        { status: 401 }
      );
    }

    return NextResponse.json({
      success: true,
      profile: {
        name: admin.name,
        email: admin.email,
        profileImage: admin.profileImage || "",
        profileImagePublicId: admin.profileImagePublicId || "",
        resumeUrl: admin.resumeUrl || "",
        resumePublicId: admin.resumePublicId || "",
      },
    });
  } catch (error) {
    console.error("Get profile error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to retrieve profile." },
      { status: 500 }
    );
  }
}

// Update profile settings
export async function PUT(request: NextRequest) {
  const session = await getAdminSession();

  if (!session) {
    return NextResponse.json(
      { success: false, message: "Unauthorized." },
      { status: 401 }
    );
  }

  try {
    const admin = await getAuthenticatedAdmin(session.adminId);

    if (!admin) {
      return NextResponse.json(
        { success: false, message: "Unauthorized." },
        { status: 401 }
      );
    }

    const body = await request.json();

    const allowedFields = [
      "profileImage",
      "profileImagePublicId",
      "resumeUrl",
      "resumePublicId",
    ];

    const updates: Record<string, string> = {};

    for (const field of allowedFields) {
      if (body[field] !== undefined) {
        if (typeof body[field] !== "string" || body[field].length > 2048) {
          return NextResponse.json(
            { success: false, message: `Invalid ${field}.` },
            { status: 400 }
          );
        }

        updates[field] = body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json(
        { success: false, message: "No profile changes provided." },
        { status: 400 }
      );
    }

    admin.set(updates);
    await admin.save();

    return NextResponse.json({
      success: true,
      message: "Profile settings updated successfully.",
      profile: {
        profileImage: admin.profileImage || "",
        profileImagePublicId: admin.profileImagePublicId || "",
        resumeUrl: admin.resumeUrl || "",
        resumePublicId: admin.resumePublicId || "",
      },
    });
  } catch (error) {
    console.error("Update profile error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to update profile." },
      { status: 500 }
    );
  }
}
