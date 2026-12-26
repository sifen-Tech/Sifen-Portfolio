import { NextRequest, NextResponse } from "next/server";
import { v2 as cloudinary } from "cloudinary";

import connectDB from "@/lib/mongodb";
import Admin from "@/models/Admin";

interface CloudinaryTarget {
  publicId: string;
  resourceType: "raw" | "image";
  deliveryType: string;
}

function extractCloudinaryTarget(
  resumeUrl?: string,
  resumePublicId?: string
): CloudinaryTarget | null {
  let resourceType: "raw" | "image" = "raw";
  let deliveryType = "upload";
  let parsedPublicId = "";

  if (resumeUrl) {
    try {
      const parsed = new URL(resumeUrl);
      if (parsed.hostname.endsWith("cloudinary.com")) {
        const match = parsed.pathname.match(
          /\/(raw|image|video)\/(upload|authenticated|private)\/(?:v\d+\/)?(.+)$/
        );
        if (match) {
          resourceType = match[1] === "image" ? "image" : "raw";
          deliveryType = match[2];
          parsedPublicId = decodeURIComponent(match[3]);
        }
      }
    } catch {
      // Ignore malformed URL and rely on resumePublicId if present.
    }
  }

  const publicId = resumePublicId?.trim() || parsedPublicId;
  if (!publicId) {
    return null;
  }

  return { publicId, resourceType, deliveryType };
}

async function fetchResumeFromCloudinary(
  target: CloudinaryTarget
): Promise<Response | null> {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();

  if (!cloudName || !apiKey || !apiSecret) {
    return null;
  }

  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
  });

  const attempts: Array<{ resourceType: "raw" | "image"; format: string }> =
    target.resourceType === "image"
      ? [
          { resourceType: "image", format: "pdf" },
          { resourceType: "raw", format: "" },
        ]
      : [
          { resourceType: "raw", format: "" },
          { resourceType: "image", format: "pdf" },
        ];

  for (const attempt of attempts) {
    const signedUrl = cloudinary.utils.private_download_url(
      target.publicId,
      attempt.format,
      {
        resource_type: attempt.resourceType,
        type: target.deliveryType,
      }
    );

    const response = await fetch(signedUrl, { cache: "no-store" });
    if (response.ok && response.body) {
      return response;
    }
  }

  return null;
}

export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const admin = await Admin.findOne({ role: "admin" })
      .select("resumeUrl resumePublicId")
      .lean<{ resumeUrl?: string; resumePublicId?: string } | null>();

    const resumeUrl = admin?.resumeUrl?.trim() || "";
    const resumePublicId = admin?.resumePublicId?.trim() || "";

    if (!resumeUrl && !resumePublicId) {
      return NextResponse.json(
        { success: false, message: "Resume not found." },
        { status: 404 }
      );
    }

    let upstream: Response | null = null;
    const cloudinaryTarget = extractCloudinaryTarget(resumeUrl, resumePublicId);

    if (cloudinaryTarget) {
      upstream = await fetchResumeFromCloudinary(cloudinaryTarget);
    }

    if (!upstream && resumeUrl) {
      const directResponse = await fetch(resumeUrl, { cache: "no-store" });
      if (directResponse.ok && directResponse.body) {
        upstream = directResponse;
      }
    }

    if (!upstream || !upstream.body) {
      return NextResponse.json(
        { success: false, message: "Unable to load resume file." },
        { status: 502 }
      );
    }

    const downloadParam = request.nextUrl.searchParams.get("download");
    const disposition =
      downloadParam === "1" || downloadParam === "true"
        ? "attachment"
        : "inline";

    const headers = new Headers({
      "Content-Type": "application/pdf",
      "Content-Disposition": `${disposition}; filename="Sifen_Beyan_CV.pdf"`,
      "Cache-Control": "no-store, max-age=0",
    });

    const contentLength = upstream.headers.get("content-length");
    if (contentLength) {
      headers.set("Content-Length", contentLength);
    }

    return new NextResponse(upstream.body, {
      status: 200,
      headers,
    });
  } catch (error) {
    console.error("Serve resume error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to retrieve resume." },
      { status: 500 }
    );
  }
}
