import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession, requireAdmin } from "@/lib/auth";
import { createAssetSchema } from "@/lib/validations";

// GET assets
export async function GET(request: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const myAssets = searchParams.get("my") === "true";

    const whereClause = myAssets ? { assignedToId: session.userId } : {};

    const assets = await db.asset.findMany({
      where: whereClause,
      include: {
        assignedTo: {
          select: {
            id: true,
            fullName: true,
            department: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ assets });
  } catch (error) {
    console.error("Get assets error:", error);
    return NextResponse.json({ error: "An error occurred" }, { status: 500 });
  }
}

// POST create asset (Admin only)
export async function POST(request: Request) {
  try {
    const isAdmin = await requireAdmin();
    if (!isAdmin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const body = await request.json();
    const validation = createAssetSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: validation.error.issues[0].message },
        { status: 400 },
      );
    }

    const { name, serialNumber, category } = validation.data;

    // Check if serial number exists
    const existing = await db.asset.findUnique({
      where: { serialNumber },
    });

    if (existing) {
      return NextResponse.json(
        { error: "Asset with this serial number already exists" },
        { status: 409 },
      );
    }

    const asset = await db.asset.create({
      data: {
        name,
        serialNumber,
        category,
        status: "AVAILABLE",
      },
    });

    return NextResponse.json({ success: true, asset });
  } catch (error) {
    console.error("Create asset error:", error);
    return NextResponse.json(
      { error: "An error occurred while creating asset" },
      { status: 500 },
    );
  }
}
