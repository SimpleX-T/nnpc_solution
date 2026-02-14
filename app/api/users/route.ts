import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import {
  getSession,
  requireAdmin,
  hashPassword,
  generateTempPassword,
} from "@/lib/auth";
import { createUserSchema } from "@/lib/validations";
import { parseUserCSV } from "@/lib/csv";
import { sendWelcomeEmail } from "@/lib/email";

// GET all users (Admin only)
export async function GET() {
  try {
    const isAdmin = await requireAdmin();
    if (!isAdmin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const users = await db.user.findMany({
      select: {
        id: true,
        email: true,
        fullName: true,
        role: true,
        department: true,
        isVerified: true,
        createdAt: true,
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ users });
  } catch (error) {
    console.error("Get users error:", error);
    return NextResponse.json({ error: "An error occurred" }, { status: 500 });
  }
}

// POST create user(s) - single or bulk CSV (Admin only)
export async function POST(request: Request) {
  try {
    const isAdmin = await requireAdmin();
    if (!isAdmin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const contentType = request.headers.get("content-type") || "";

    // Handle CSV upload
    if (
      contentType.includes("text/csv") ||
      contentType.includes("multipart/form-data")
    ) {
      const formData = await request.formData();
      const file = formData.get("file") as File;

      if (!file) {
        return NextResponse.json(
          { error: "No file provided" },
          { status: 400 },
        );
      }

      const csvContent = await file.text();
      const parseResult = parseUserCSV(csvContent);

      if (!parseResult.success) {
        return NextResponse.json(
          { error: "CSV validation failed", details: parseResult.errors },
          { status: 400 },
        );
      }

      const createdUsers = [];
      const errors = [];

      for (const userData of parseResult.data!) {
        try {
          // Check if user already exists
          const existing = await db.user.findUnique({
            where: { email: userData.email.toLowerCase() },
          });

          if (existing) {
            errors.push(`${userData.email}: User already exists`);
            continue;
          }

          // Generate temp password
          const tempPassword = generateTempPassword();
          const hashedPassword = await hashPassword(tempPassword);

          // Create user
          const user = await db.user.create({
            data: {
              email: userData.email.toLowerCase(),
              password: hashedPassword,
              fullName: userData.fullName,
              role: userData.role,
              department: userData.department,
              isVerified: false,
              requiresPasswordChange: true,
            },
          });

          // Send welcome email
          await sendWelcomeEmail(
            userData.fullName,
            userData.email,
            tempPassword,
          );

          createdUsers.push({
            id: user.id,
            email: user.email,
            fullName: user.fullName,
          });
        } catch (err) {
          errors.push(`${userData.email}: Failed to create user`);
          console.error(`Error creating user ${userData.email}:`, err);
        }
      }

      return NextResponse.json({
        success: true,
        created: createdUsers.length,
        users: createdUsers,
        errors: errors.length > 0 ? errors : undefined,
      });
    }

    // Handle single user creation (JSON)
    const body = await request.json();
    const validation = createUserSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: validation.error.issues[0].message },
        { status: 400 },
      );
    }

    const { email, fullName, role, department } = validation.data;

    // Check if user exists
    const existing = await db.user.findUnique({
      where: { email: email.toLowerCase() },
    });

    if (existing) {
      return NextResponse.json(
        { error: "User with this email already exists" },
        { status: 409 },
      );
    }

    // Generate temp password
    const tempPassword = generateTempPassword();
    const hashedPassword = await hashPassword(tempPassword);

    // Create user
    const user = await db.user.create({
      data: {
        email: email.toLowerCase(),
        password: hashedPassword,
        fullName,
        role,
        department,
        isVerified: false,
        requiresPasswordChange: true,
      },
    });

    // Send welcome email
    await sendWelcomeEmail(fullName, email, tempPassword);

    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
      },
      message: "User created and welcome email sent",
    });
  } catch (error) {
    console.error("Create user error:", error);
    return NextResponse.json(
      { error: "An error occurred while creating user" },
      { status: 500 },
    );
  }
}
