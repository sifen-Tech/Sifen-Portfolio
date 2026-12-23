
import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import connectDB from "@/lib/mongodb";
import Admin from "@/models/Admin";

export async function GET() {
  try {
    const session = await getAdminSession();

    if (!session) {
      return NextResponse.json(
        { success: false, message: "Unauthorized." },
        { status: 401 }
      );
    }

    await connectDB();

    // Confirm that the administrator still exists in the database.
    const admin = await Admin.findById(session.adminId).select(
      "name email role"
    );

    if (!admin || admin.role !== "admin") {
      return NextResponse.json(
        { success: false, message: "Unauthorized." },
        { status: 401 }
      );
    }

    return NextResponse.json({
      success: true,
      admin: {
        name: admin.name,
        email: admin.email,
        role: admin.role,
      },
    });
  } catch (error) {
    console.error("Admin session error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to verify admin session." },
      { status: 500 }
    );
  }
}
