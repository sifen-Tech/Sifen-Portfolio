
import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import { getAdminSession } from "@/lib/auth";
import Admin from "@/models/Admin";
import Project from "@/models/Project";

// Verify administrator access in database
async function isAdminUser(adminId: string) {
  await connectDB();

  const admin = await Admin.findById(adminId).select("_id role");

  return Boolean(admin && admin.role === "admin");
}

// GET: Retrieve all projects
export async function GET() {
  const session = await getAdminSession();

  if (!session) {
    return NextResponse.json(
      { success: false, message: "Unauthorized." },
      { status: 401 }
    );
  }

  try {
    const authorized = await isAdminUser(session.adminId);

    if (!authorized) {
      return NextResponse.json(
        { success: false, message: "Unauthorized." },
        { status: 401 }
      );
    }

    const projects = await Project.find()
      .sort({ order: 1, createdAt: -1 })
      .lean();

    return NextResponse.json({
      success: true,
      total: projects.length,
      projects,
    });
  } catch (error) {
    console.error("Fetch projects error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to fetch projects." },
      { status: 500 }
    );
  }
}

// POST: Create a new project
export async function POST(request: NextRequest) {
  const session = await getAdminSession();

  if (!session) {
    return NextResponse.json(
      { success: false, message: "Unauthorized." },
      { status: 401 }
    );
  }

  try {
    const authorized = await isAdminUser(session.adminId);

    if (!authorized) {
      return NextResponse.json(
        { success: false, message: "Unauthorized." },
        { status: 401 }
      );
    }

    const body = await request.json();

    const {
      title,
      description,
      technologies,
      image,
      githubUrl,
      liveUrl,
      featured,
      isPublished,
      order,
    } = body;

    // Validate required fields
    if (
      typeof title !== "string" ||
      !title.trim() ||
      typeof description !== "string" ||
      !description.trim()
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Project title and description are required.",
        },
        { status: 400 }
      );
    }

    if (
      title.trim().length > 120 ||
      description.trim().length > 2000
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Title or description exceeds the allowed length.",
        },
        { status: 400 }
      );
    }

    if (
      !Array.isArray(technologies) ||
      technologies.length === 0 ||
      technologies.length > 20 ||
      !technologies.every(
        (item) =>
          typeof item === "string" &&
          item.trim().length > 0 &&
          item.trim().length <= 50
      )
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Provide between 1 and 20 valid technologies.",
        },
        { status: 400 }
      );
    }

    const validateUrl = (value: unknown) => {
      if (value === undefined || value === "") return true;

      if (typeof value !== "string" || value.length > 2048) {
        return false;
      }

      try {
        const parsed = new URL(value);
        return parsed.protocol === "https:" || parsed.protocol === "http:";
      } catch {
        return false;
      }
    };

    if (
      !validateUrl(image) ||
      !validateUrl(githubUrl) ||
      !validateUrl(liveUrl)
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Image and project links must be valid HTTP or HTTPS URLs.",
        },
        { status: 400 }
      );
    }

    if (
      (featured !== undefined && typeof featured !== "boolean") ||
      (isPublished !== undefined && typeof isPublished !== "boolean") ||
      (order !== undefined &&
        (!Number.isInteger(order) || order < 0 || order > 100000))
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid project settings." },
        { status: 400 }
      );
    }

    const project = await Project.create({
      title: title.trim(),
      description: description.trim(),
      technologies: technologies.map((item: string) => item.trim()),
      image: image?.trim() || "",
      githubUrl: githubUrl?.trim() || "",
      liveUrl: liveUrl?.trim() || "",
      featured: featured ?? false,
      isPublished: isPublished ?? true,
      order: order ?? 0,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Project created successfully.",
        project,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create project error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to create project." },
      { status: 500 }
    );
  }
}


// PUT: Update an existing project
export async function PUT(request: NextRequest) {
  const session = await getAdminSession();

  if (!session) {
    return NextResponse.json(
      { success: false, message: "Unauthorized." },
      { status: 401 }
    );
  }

  try {
    const authorized = await isAdminUser(session.adminId);

    if (!authorized) {
      return NextResponse.json(
        { success: false, message: "Unauthorized." },
        { status: 401 }
      );
    }

    const projectId = request.nextUrl.searchParams.get("id");

    if (!projectId || !/^[0-9a-fA-F]{24}$/.test(projectId)) {
      return NextResponse.json(
        { success: false, message: "Invalid project ID." },
        { status: 400 }
      );
    }

    const body = await request.json();

    const allowedFields = [
      "title",
      "description",
      "technologies",
      "image",
      "githubUrl",
      "liveUrl",
      "featured",
      "isPublished",
      "order",
    ];

    const updates: Record<string, unknown> = {};

    for (const field of allowedFields) {
      if (Object.prototype.hasOwnProperty.call(body, field)) {
        updates[field] = body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json(
        { success: false, message: "No valid fields provided." },
        { status: 400 }
      );
    }

    if (
      "title" in updates &&
      (typeof updates.title !== "string" ||
        !updates.title.trim() ||
        updates.title.trim().length > 120)
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid project title." },
        { status: 400 }
      );
    }

    if (
      "description" in updates &&
      (typeof updates.description !== "string" ||
        !updates.description.trim() ||
        updates.description.trim().length > 2000)
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid project description." },
        { status: 400 }
      );
    }

    if ("technologies" in updates) {
      const technologies = updates.technologies;

      if (
        !Array.isArray(technologies) ||
        technologies.length === 0 ||
        technologies.length > 20 ||
        !technologies.every(
          (item) =>
            typeof item === "string" &&
            item.trim().length > 0 &&
            item.trim().length <= 50
        )
      ) {
        return NextResponse.json(
          { success: false, message: "Invalid technologies." },
          { status: 400 }
        );
      }

      updates.technologies = technologies.map((item: string) =>
        item.trim()
      );
    }

    for (const field of ["image", "githubUrl", "liveUrl"] as const) {
      if (field in updates) {
        const value = updates[field];

        if (typeof value !== "string" || value.length > 2048) {
          return NextResponse.json(
            { success: false, message: `Invalid ${field}.` },
            { status: 400 }
          );
        }

        if (value.trim()) {
          try {
            const parsed = new URL(value);

            if (
              parsed.protocol !== "https:" &&
              parsed.protocol !== "http:"
            ) {
              throw new Error("Invalid protocol");
            }
          } catch {
            return NextResponse.json(
              { success: false, message: `Invalid ${field} URL.` },
              { status: 400 }
            );
          }
        }

        updates[field] = value.trim();
      }
    }

    for (const field of ["featured", "isPublished"] as const) {
      if (field in updates && typeof updates[field] !== "boolean") {
        return NextResponse.json(
          { success: false, message: `Invalid ${field} value.` },
          { status: 400 }
        );
      }
    }

    if (
      "order" in updates &&
      (!Number.isInteger(updates.order) ||
        (updates.order as number) < 0 ||
        (updates.order as number) > 100000)
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid project order." },
        { status: 400 }
      );
    }

    if ("title" in updates) {
      updates.title = (updates.title as string).trim();
    }

    if ("description" in updates) {
      updates.description = (updates.description as string).trim();
    }

    const project = await Project.findByIdAndUpdate(
      projectId,
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!project) {
      return NextResponse.json(
        { success: false, message: "Project not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Project updated successfully.",
      project,
    });
  } catch (error) {
    console.error("Update project error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to update project." },
      { status: 500 }
    );
  }
}

// DELETE: Permanently delete a project
export async function DELETE(request: NextRequest) {
  const session = await getAdminSession();

  if (!session) {
    return NextResponse.json(
      { success: false, message: "Unauthorized." },
      { status: 401 }
    );
  }

  try {
    const authorized = await isAdminUser(session.adminId);

    if (!authorized) {
      return NextResponse.json(
        { success: false, message: "Unauthorized." },
        { status: 401 }
      );
    }

    const projectId = request.nextUrl.searchParams.get("id");

    if (!projectId || !/^[0-9a-fA-F]{24}$/.test(projectId)) {
      return NextResponse.json(
        { success: false, message: "Invalid project ID." },
        { status: 400 }
      );
    }

    const project = await Project.findByIdAndDelete(projectId);

    if (!project) {
      return NextResponse.json(
        { success: false, message: "Project not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Project deleted successfully.",
    });
  } catch (error) {
    console.error("Delete project error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to delete project." },
      { status: 500 }
    );
  }
}
