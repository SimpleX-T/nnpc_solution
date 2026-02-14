import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { updateRequisitionStatusSchema } from "@/lib/validations";

export async function PATCH(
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
    const validation = updateRequisitionStatusSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: validation.error.issues[0].message },
        { status: 400 },
      );
    }

    const { status } = validation.data;

    const requisition = await db.requisition.update({
      where: { id },
      data: { status },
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
    console.error("Update requisition status error:", error);
    return NextResponse.json(
      { error: "An error occurred while updating status" },
      { status: 500 },
    );
  }
}
