
import { NextResponse } from "next/server";

import connectDB from "@/lib/mongodb";
import Admin from "@/models/Admin";

export async function GET() {
  try {
    await connectDB();

    const admin = await Admin.findOne({ role: "admin" })
      .select("profileImage resumeUrl")
      .lean();

    return NextResponse.json(
      {
        success: true,
        profile: {
          profileImage: admin?.profileImage || "",
          resumeUrl: admin?.resumeUrl || "",
        },
      },
      {
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  } catch (error) {
    console.error("Public profile error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to retrieve profile.",
      },
      { status: 500 }
    );
  }
}
