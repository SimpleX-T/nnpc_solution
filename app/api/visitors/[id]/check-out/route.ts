import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    const visitor = await db.visitor.update({
      where: { id },
      data: {
        status: "CHECKED_OUT",
        checkOutTime: new Date(),
      },
    });

    return NextResponse.json({ success: true, visitor });
  } catch (error) {
    console.error("Check-out error:", error);
    return NextResponse.json(
      { error: "An error occurred during check-out" },
      { status: 500 },
    );
  }
}
