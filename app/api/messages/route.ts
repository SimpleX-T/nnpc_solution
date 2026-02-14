import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { createMessageSchema } from "@/lib/validations";

// GET messages (for polling)
export async function GET(request: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const after = searchParams.get("after");
    const limit = parseInt(searchParams.get("limit") || "50");

    const whereClause = after ? { createdAt: { gt: new Date(after) } } : {};

    const messages = await db.message.findMany({
      where: whereClause,
      include: {
        sender: {
          select: {
            id: true,
            fullName: true,
            displayName: true,
            role: true,
            department: true,
          },
        },
      },
      orderBy: { createdAt: "asc" },
      take: limit,
    });

    return NextResponse.json({
      messages,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Get messages error:", error);
    return NextResponse.json({ error: "An error occurred" }, { status: 500 });
  }
}

// POST create message
export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const validation = createMessageSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: validation.error.issues[0].message },
        { status: 400 },
      );
    }

    const { content } = validation.data;

    const message = await db.message.create({
      data: {
        content,
        senderId: session.userId,
      },
      include: {
        sender: {
          select: {
            id: true,
            fullName: true,
            displayName: true,
            role: true,
            department: true,
          },
        },
      },
    });

    // Handle @mentions
    const mentionRegex = /@(\w+(?:\s\w+)*)/g;
    const matches = content.match(mentionRegex);

    if (matches) {
      const mentionedNames = matches.map((m) => m.substring(1)); // Remove @

      // Find users with these display names
      const mentionedUsers = await db.user.findMany({
        where: {
          displayName: {
            in: mentionedNames,
            mode: "insensitive",
          },
        },
        select: { id: true, displayName: true },
      });

      // Create notifications
      if (mentionedUsers.length > 0) {
        const senderName =
          message.sender.displayName || message.sender.fullName;
        const usersToNotify = mentionedUsers.filter(
          (u) => u.id !== session.userId,
        );
        if (usersToNotify.length > 0) {
          await db.notification.createMany({
            data: usersToNotify.map((user) => ({
              title: "New Mention",
              message: `@${senderName} mentioned you in a message`,
              type: "INFO",
              userId: user.id,
              link: `/chat?highlight=${message.id}`,
            })),
          });
        }
      }
    }

    return NextResponse.json({ success: true, message });
  } catch (error) {
    console.error("Create message error:", error);
    return NextResponse.json(
      { error: "An error occurred while sending message" },
      { status: 500 },
    );
  }
}
