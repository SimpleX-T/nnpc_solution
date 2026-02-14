import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import {
  updateSettingsSchema,
  updateNotificationPreferencesSchema,
} from "@/lib/validations";
import { z } from "zod";

export async function PATCH(request: Request) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();

    // Check if we are updating preferences or profile
    if (body.notificationPreferences) {
      const result = updateNotificationPreferencesSchema.safeParse(
        body.notificationPreferences,
      );
      if (!result.success) {
        return NextResponse.json(
          { error: "Invalid input", details: result.error.issues },
          { status: 400 },
        );
      }

      const updatedUser = await db.user.update({
        where: { id: user.id },
        data: {
          notificationPreferences: result.data,
        },
      });

      return NextResponse.json({
        message: "Preferences updated",
        user: updatedUser,
      });
    }

    // Default to updating profile
    const result = updateSettingsSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: "Invalid input", details: result.error.flatten().fieldErrors },
        { status: 400 },
      );
    }

    const { fullName, displayName, bio, image } = result.data;

    // Check displayName uniqueness if being set
    if (displayName) {
      const existing = await db.user.findFirst({
        where: {
          displayName: { equals: displayName, mode: "insensitive" },
          id: { not: user.id },
        },
      });
      if (existing) {
        return NextResponse.json(
          { error: "This display name is already taken" },
          { status: 409 },
        );
      }
    }

    const updatedUser = await db.user.update({
      where: { id: user.id },
      data: {
        fullName,
        displayName,
        bio,
        image,
      },
    });

    return NextResponse.json({
      message: "Profile updated successfully",
      user: updatedUser,
    });
  } catch (error) {
    console.error("Update settings error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
