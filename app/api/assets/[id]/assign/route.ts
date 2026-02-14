import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { assignAssetSchema } from "@/lib/validations";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const isAdmin = await requireAdmin();
    if (!isAdmin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const { id } = await params;
    const body = await request.json();
    const validation = assignAssetSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: validation.error.issues[0].message },
        { status: 400 },
      );
    }

    const { userId } = validation.data;

    // Verify user exists
    const user = await db.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const asset = await db.asset.update({
      where: { id },
      data: {
        assignedToId: userId,
        status: "ASSIGNED",
      },
      include: {
        assignedTo: {
          select: {
            fullName: true,
            department: true,
          },
        },
      },
    });

    return NextResponse.json({ success: true, asset });
  } catch (error) {
    console.error("Assign asset error:", error);
    return NextResponse.json(
      { error: "An error occurred while assigning asset" },
      { status: 500 },
    );
  }
}

// DELETE to unassign
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const isAdmin = await requireAdmin();
    if (!isAdmin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const { id } = await params;

    const asset = await db.asset.update({
      where: { id },
      data: {
        assignedToId: null,
        status: "AVAILABLE",
      },
    });

    return NextResponse.json({ success: true, asset });
  } catch (error) {
    console.error("Unassign asset error:", error);
    return NextResponse.json(
      { error: "An error occurred while unassigning asset" },
      { status: 500 },
    );
  }
}
