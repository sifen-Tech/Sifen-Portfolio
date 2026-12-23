
import { NextResponse } from "next/server";

import connectDB from "@/lib/mongodb";
import Project from "@/models/Project";

export async function GET() {
  try {
    await connectDB();

    const projects = await Project.find({
      isPublished: true,
    })
      .sort({ order: 1, createdAt: -1 })
      .select(
        "title description technologies image githubUrl liveUrl featured order createdAt"
      )
      .lean();

    return NextResponse.json({
      success: true,
      total: projects.length,
      projects,
    });
  } catch (error) {
    console.error("Public projects error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to retrieve projects.",
      },
      { status: 500 }
    );
  }
}
