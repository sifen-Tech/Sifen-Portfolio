
import { NextResponse } from "next/server";

import connectDB from "@/lib/mongodb";
import Admin from "@/models/Admin";

export async function GET() {
  try {
    await connectDB();

    const admin = await Admin.findOne({ role: "admin" })
      .select("profileImage resumeUrl resumePublicId")
      .lean();

    const hasResume = Boolean(admin?.resumeUrl || admin?.resumePublicId);
    const resumeVersion = admin?.resumePublicId
      ? `?v=${encodeURIComponent(admin.resumePublicId)}`
      : "";

    return NextResponse.json(
      {
        success: true,
        profile: {
          profileImage: admin?.profileImage || "",
          resumeUrl: hasResume ? `/api/profile/resume${resumeVersion}` : "",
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
