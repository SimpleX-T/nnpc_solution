import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const isAdmin = session.role === "ADMIN";

    // Get today's date range
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);

    if (isAdmin) {
      // Admin dashboard stats
      const [
        totalUsers,
        totalAssets,
        assignedAssets,
        availableAssets,
        visitorsOnSite,
        requisitionsByStatus,
        recentRequisitions,
      ] = await Promise.all([
        db.user.count(),
        db.asset.count(),
        db.asset.count({ where: { status: "ASSIGNED" } }),
        db.asset.count({ where: { status: "AVAILABLE" } }),
        db.visitor.count({ where: { status: "CHECKED_IN" } }),
        db.requisition.groupBy({
          by: ["status"],
          _count: { status: true },
        }),
        db.requisition.findMany({
          take: 5,
          orderBy: { createdAt: "desc" },
          include: {
            requester: {
              select: { fullName: true, department: true },
            },
          },
        }),
      ]);

      // Transform requisitions by status for chart
      const requisitionsChart = requisitionsByStatus.map(
        (item: { status: string; _count: { status: number } }) => ({
          name: item.status.replace("_", " "),
          value: item._count.status,
        }),
      );

      return NextResponse.json({
        isAdmin: true,
        stats: {
          totalUsers,
          totalAssets,
          assignedAssets,
          availableAssets,
          visitorsOnSite,
        },
        charts: {
          requisitionsByStatus: requisitionsChart,
        },
        recentRequisitions,
      });
    } else {
      // Staff dashboard stats
      const [myAssets, myRequisitions, myActiveRequisitions] =
        await Promise.all([
          db.asset.findMany({
            where: { assignedToId: session.userId },
            take: 5,
          }),
          db.requisition.count({
            where: { requesterId: session.userId },
          }),
          db.requisition.findMany({
            where: {
              requesterId: session.userId,
              status: { not: "RESOLVED" },
            },
            orderBy: { createdAt: "desc" },
            take: 5,
          }),
        ]);

      return NextResponse.json({
        isAdmin: false,
        stats: {
          myAssetsCount: myAssets.length,
          myRequisitionsCount: myRequisitions,
          activeRequisitionsCount: myActiveRequisitions.length,
        },
        myAssets,
        myActiveRequisitions,
      });
    }
  } catch (error) {
    console.error("Dashboard error:", error);
    return NextResponse.json({ error: "An error occurred" }, { status: 500 });
  }
}
