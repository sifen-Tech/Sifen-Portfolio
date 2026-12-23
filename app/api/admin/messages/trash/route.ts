
import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import connectDB from "@/lib/mongodb";
import { getAdminSession } from "@/lib/auth";
import Admin from "@/models/Admin";
import Contact from "@/models/Contact";

// Verify administrator access in database
async function isAdminUser(adminId: string) {
  await connectDB();

  const admin = await Admin.findById(adminId).select("_id role");

  return Boolean(admin && admin.role === "admin");
}

// GET: Retrieve messages in Trash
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

    const messages = await Contact.find({
      isDeleted: true,
    })
      .sort({ deletedAt: -1 })
      .limit(100)
      .lean();

    return NextResponse.json({
      success: true,
      total: messages.length,
      messages,
    });
  } catch (error) {
    console.error("Fetch trash error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to retrieve Trash messages." },
      { status: 500 }
    );
  }
}

// PATCH: Restore a message from Trash
export async function PATCH(request: NextRequest) {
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

    const messageId = request.nextUrl.searchParams.get("id");

    if (!messageId || !mongoose.isValidObjectId(messageId)) {
      return NextResponse.json(
        { success: false, message: "Invalid message ID." },
        { status: 400 }
      );
    }

    const message = await Contact.findOneAndUpdate(
      {
        _id: messageId,
        isDeleted: true,
      },
      {
        $set: {
          isDeleted: false,
          deletedAt: null,
        },
      },
      { new: true }
    );

    if (!message) {
      return NextResponse.json(
        { success: false, message: "Deleted message not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Message restored successfully.",
    });
  } catch (error) {
    console.error("Restore message error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to restore message." },
      { status: 500 }
    );
  }
}

// DELETE: Permanently delete a message from Trash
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

    const messageId = request.nextUrl.searchParams.get("id");

    if (!messageId || !mongoose.isValidObjectId(messageId)) {
      return NextResponse.json(
        { success: false, message: "Invalid message ID." },
        { status: 400 }
      );
    }

    const message = await Contact.findOneAndDelete({
      _id: messageId,
      isDeleted: true,
    });

    if (!message) {
      return NextResponse.json(
        { success: false, message: "Deleted message not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Message permanently deleted from MongoDB.",
    });
  } catch (error) {
    console.error("Permanent delete error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to permanently delete message." },
      { status: 500 }
    );
  }
}
