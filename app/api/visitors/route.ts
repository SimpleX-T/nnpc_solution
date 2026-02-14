import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { createVisitorSchema } from "@/lib/validations";

// GET visitors
export async function GET(request: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const today = searchParams.get("today") === "true";

    const whereClause = today
      ? {
          visitDate: {
            gte: new Date(new Date().setHours(0, 0, 0, 0)),
            lt: new Date(new Date().setHours(23, 59, 59, 999)),
          },
        }
      : {};

    const visitors = await db.visitor.findMany({
      where: whereClause,
      include: {
        host: {
          select: {
            id: true,
            fullName: true,
            department: true,
          },
        },
      },
      orderBy: { visitDate: "desc" },
    });

    return NextResponse.json({ visitors });
  } catch (error) {
    console.error("Get visitors error:", error);
    return NextResponse.json({ error: "An error occurred" }, { status: 500 });
  }
}

// POST create visitor
export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const validation = createVisitorSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: validation.error.issues[0].message },
        { status: 400 },
      );
    }

    const { fullName, phoneNumber, purpose, visitDate } = validation.data;

    const visitor = await db.visitor.create({
      data: {
        fullName,
        phoneNumber,
        purpose,
        visitDate: new Date(visitDate),
        hostId: session.userId,
        status: "EXPECTED",
      },
      include: {
        host: {
          select: {
            fullName: true,
            department: true,
          },
        },
      },
    });

    return NextResponse.json({ success: true, visitor });
  } catch (error) {
    console.error("Create visitor error:", error);
    return NextResponse.json(
      { error: "An error occurred while registering visitor" },
      { status: 500 },
    );
  }
}
