import { NextRequest, NextResponse } from "next/server";
import { v2 as cloudinary } from "cloudinary";

import connectDB from "@/lib/mongodb";
import { getAdminSession } from "@/lib/auth";
import Admin from "@/models/Admin";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const MAX_RESUME_SIZE = 10 * 1024 * 1024;

const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

function extractErrorDetails(error: unknown) {
  if (!error || typeof error !== "object") {
    return { message: String(error) };
  }

  const err = error as {
    name?: string;
    message?: string;
    code?: string;
    http_code?: number;
    cause?: unknown;
    errors?: Array<{ message?: string; code?: string }>;
  };

  return {
    name: err.name,
    message:
      err.message ||
      err.errors?.map((item) => item.message || item.code).filter(Boolean).join("; ") ||
      undefined,
    code: err.code,
    http_code: err.http_code,
    cause: err.cause instanceof Error ? err.cause.message : undefined,
  };
}

export async function POST(request: NextRequest) {
  try {
    const session = await getAdminSession();

    if (!session) {
      return NextResponse.json(
        { success: false, message: "Unauthorized." },
        { status: 401 }
      );
    }

    await connectDB();

    const admin = await Admin.findById(session.adminId)
      .select("_id role");

    if (!admin || admin.role !== "admin") {
      return NextResponse.json(
        { success: false, message: "Access denied." },
        { status: 403 }
      );
    }

    const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
    const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
    const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();

    if (!cloudName || !apiKey || !apiSecret) {
      return NextResponse.json(
        { success: false, message: "Cloudinary is not configured." },
        { status: 500 }
      );
    }

    const formData = await request.formData();

    const type = formData.get("type");
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { success: false, message: "Please select a file." },
        { status: 400 }
      );
    }

    let folder = "";
    let resourceType: "image" | "raw" = "image";

    if (type === "image") {
      if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
        return NextResponse.json(
          {
            success: false,
            message: "Only JPG, PNG, and WebP images are allowed.",
          },
          { status: 400 }
        );
      }

      if (file.size === 0 || file.size > MAX_IMAGE_SIZE) {
        return NextResponse.json(
          {
            success: false,
            message: "Image must be between 1 byte and 5 MB.",
          },
          { status: 400 }
        );
      }

      folder = "sifdev";
      resourceType = "image";
    } else if (type === "resume") {
      if (
        file.type !== "application/pdf" ||
        !file.name.toLowerCase().endsWith(".pdf")
      ) {
        return NextResponse.json(
          {
            success: false,
            message: "Only PDF resumes are allowed.",
          },
          { status: 400 }
        );
      }

      if (file.size === 0 || file.size > MAX_RESUME_SIZE) {
        return NextResponse.json(
          {
            success: false,
            message: "Resume must be between 1 byte and 10 MB.",
          },
          { status: 400 }
        );
      }

      folder = "sifdev/resumes";
      resourceType = "raw";
    } else {
      return NextResponse.json(
        { success: false, message: "Invalid upload type." },
        { status: 400 }
      );
    }

    const timestamp = Math.floor(Date.now() / 1000);
    const signParams: Record<string, string | number> = {
      folder,
      timestamp,
      ...(type === "resume" ? { type: "upload" } : {}),
    };

    const signature = cloudinary.utils.api_sign_request(signParams, apiSecret);

    const cloudinaryForm = new FormData();
    cloudinaryForm.append("file", file, file.name || "upload");
    cloudinaryForm.append("api_key", apiKey);
    cloudinaryForm.append("timestamp", String(timestamp));
    cloudinaryForm.append("signature", signature);
    cloudinaryForm.append("folder", folder);

    if (type === "resume") {
      cloudinaryForm.append("type", "upload");
    }

    const uploadResponse = await fetch(
      `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/${resourceType}/upload`,
      {
        method: "POST",
        body: cloudinaryForm,
      }
    );

    const uploadData = (await uploadResponse.json()) as {
      secure_url?: string;
      public_id?: string;
      error?: { message?: string };
    };

    if (!uploadResponse.ok || !uploadData.secure_url || !uploadData.public_id) {
      const remoteMessage =
        uploadData.error?.message ||
        `Cloudinary returned status ${uploadResponse.status}.`;

      console.error("Cloudinary upload rejected:", {
        status: uploadResponse.status,
        message: remoteMessage,
        type,
      });

      return NextResponse.json(
        {
          success: false,
          message: `Upload failed: ${remoteMessage}`,
        },
        { status: 502 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "File uploaded successfully.",
      fileUrl: uploadData.secure_url,
      publicId: uploadData.public_id,
      type,
    });
  } catch (error: unknown) {
    const details = extractErrorDetails(error);
    console.error("Upload route error:", details);

    return NextResponse.json(
      {
        success: false,
        message: details.message
          ? `File upload failed: ${details.message}`
          : "File upload failed. Check server logs.",
      },
      { status: 500 }
    );
  }
}
