
import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import { getAdminSession } from "@/lib/auth";
import Admin from "@/models/Admin";
import Contact from "@/models/Contact";

// GET: Retrieve messages that are not in the trash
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

    const admin = await Admin.findById(session.adminId).select("_id role");

    if (!admin || admin.role !== "admin") {
      return NextResponse.json(
        { success: false, message: "Unauthorized." },
        { status: 401 }
      );
    }

    const messages = await Contact.find({
      isDeleted: { $ne: true },
    })
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    return NextResponse.json({
      success: true,
      total: messages.length,
      messages,
    });
  } catch (error) {
    console.error("Fetch messages error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to fetch messages." },
      { status: 500 }
    );
  }
}

// DELETE: Soft-delete a message
export async function DELETE(request: NextRequest) {
  try {
    const session = await getAdminSession();

    if (!session) {
      return NextResponse.json(
        { success: false, message: "Unauthorized." },
        { status: 401 }
      );
    }

    await connectDB();

    const admin = await Admin.findById(session.adminId).select("_id role");

    if (!admin || admin.role !== "admin") {
      return NextResponse.json(
        { success: false, message: "Unauthorized." },
        { status: 401 }
      );
    }

    const messageId = request.nextUrl.searchParams.get("id");

    if (!messageId || !/^[0-9a-fA-F]{24}$/.test(messageId)) {
      return NextResponse.json(
        { success: false, message: "Invalid message ID." },
        { status: 400 }
      );
    }

    const message = await Contact.findOneAndUpdate(
      {
        _id: messageId,
        isDeleted: { $ne: true },
      },
      {
        $set: {
          isDeleted: true,
          deletedAt: new Date(),
        },
      },
      { new: true }
    );

    if (!message) {
      return NextResponse.json(
        { success: false, message: "Message not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Contact message moved to trash successfully.",
    });
  } catch (error) {
    console.error("Soft delete message error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to move message to trash." },
      { status: 500 }
    );
  }
}
