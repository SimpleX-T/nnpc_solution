import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

// GET /api/users/search?q=<query>&exact=true
export async function GET(request: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const query = searchParams.get("q") || "";
    const exact = searchParams.get("exact") === "true";

    if (!query || query.length < 1) {
      return NextResponse.json({ users: [] });
    }

    const users = await db.user.findMany({
      where: {
        displayName: exact
          ? { equals: query, mode: "insensitive" }
          : { startsWith: query, mode: "insensitive" },
      },
      select: {
        id: true,
        displayName: true,
        fullName: true,
        department: true,
      },
      take: 10,
    });

    return NextResponse.json({ users });
  } catch (error) {
    console.error("User search error:", error);
    return NextResponse.json({ error: "An error occurred" }, { status: 500 });
  }
}
