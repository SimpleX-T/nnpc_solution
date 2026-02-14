import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession, requireAdmin } from "@/lib/auth";
import { createRequisitionSchema } from "@/lib/validations";

// GET requisitions
export async function GET(request: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const myRequisitions = searchParams.get("my") === "true";
    const status = searchParams.get("status");

    const whereClause: Record<string, unknown> = {};

    // Staff can only see their own, Admin can see all
    if (myRequisitions || session.role === "STAFF") {
      whereClause.requesterId = session.userId;
    }

    if (status) {
      whereClause.status = status;
    }

    const requisitions = await db.requisition.findMany({
      where: whereClause,
      include: {
        requester: {
          select: {
            id: true,
            fullName: true,
            department: true,
            email: true,
          },
        },
      },
      orderBy: [{ priority: "desc" }, { createdAt: "desc" }],
    });

    return NextResponse.json({ requisitions });
  } catch (error) {
    console.error("Get requisitions error:", error);
    return NextResponse.json({ error: "An error occurred" }, { status: 500 });
  }
}

// POST create requisition
export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const validation = createRequisitionSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: validation.error.issues[0].message },
        { status: 400 },
      );
    }

    const { category, description, priority } = validation.data;

    const requisition = await db.requisition.create({
      data: {
        category,
        description,
        priority,
        status: "PENDING",
        requesterId: session.userId,
      },
      include: {
        requester: {
          select: {
            fullName: true,
            department: true,
          },
        },
      },
    });

    return NextResponse.json({ success: true, requisition });
  } catch (error) {
    console.error("Create requisition error:", error);
    return NextResponse.json(
      { error: "An error occurred while creating requisition" },
      { status: 500 },
    );
  }
}
