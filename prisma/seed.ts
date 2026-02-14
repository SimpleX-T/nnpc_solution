import { db } from "../lib/db";
import { hashPassword } from "../lib/auth";

async function main() {
  console.log("🌱 Starting database seed...");

  // 1. Create Admin User
  const adminEmail = "admin@nnpceighteen.com";
  const adminPassword = "Nothing@123";
  let adminUser = await db.user.findUnique({ where: { email: adminEmail } });

  if (!adminUser) {
    const hashedPassword = await hashPassword(adminPassword);
    adminUser = await db.user.create({
      data: {
        email: adminEmail,
        password: hashedPassword,
        fullName: "System Administrator",
        role: "ADMIN",
        department: "IT",
        isVerified: true,
        requiresPasswordChange: true,
        hasSeenWalkthrough: false,
        bio: "IT Systems Administrator responsible for maintaining the platform.",
        displayName: "System Admin",
        notificationPreferences: {
          emailNotifications: true,
          browserNotifications: true,
          marketingEmails: false,
          securityAlerts: true,
        },
      },
    });
    console.log("✅ Admin user created");
  } else {
    console.log("⚠️  Admin user already exists");
  }

  // 2. Create Staff User
  const staffEmail = "staff@nnpceighteen.com";
  const staffPassword = "Password123@";
  let staffUser = await db.user.findUnique({ where: { email: staffEmail } });

  if (!staffUser) {
    const hashedPassword = await hashPassword(staffPassword);
    staffUser = await db.user.create({
      data: {
        email: staffEmail,
        password: hashedPassword,
        fullName: "Test Staff Member",
        role: "STAFF",
        department: "Operations",
        isVerified: true,
        requiresPasswordChange: true,
        hasSeenWalkthrough: false,
        bio: "Operations staff member.",
        displayName: "Staff Member",
        notificationPreferences: {
          emailNotifications: true,
          browserNotifications: true,
          marketingEmails: false,
          securityAlerts: true,
        },
      },
    });
    console.log("✅ Staff user created");
  } else {
    console.log("⚠️  Staff user already exists");
  }

  // 3. Create Assets
  // We'll create a few assets, some assigned to the staff user
  const assets = [
    {
      name: "Dell XPS 15",
      serialNumber: "DELL-XPS-1001",
      category: "LAPTOP" as const,
      status: "ASSIGNED" as const,
      assignedToId: staffUser?.id,
    },
    {
      name: "HP Monitor 27inch",
      serialNumber: "HP-MON-2001",
      category: "MONITOR" as const,
      status: "ASSIGNED" as const,
      assignedToId: staffUser?.id,
    },
    {
      name: "Toyota Hilux",
      serialNumber: "TOY-HIL-3001",
      category: "VEHICLE" as const,
      status: "AVAILABLE" as const,
    },
    {
      name: "MacBook Pro 16",
      serialNumber: "MAC-PRO-1002",
      category: "LAPTOP" as const,
      status: "AVAILABLE" as const,
    },
    {
      name: "Pool Car - Corolla",
      serialNumber: "TOY-COR-3002",
      category: "VEHICLE" as const,
      status: "MAINTENANCE" as const,
    },
  ];

  for (const asset of assets) {
    const existingAsset = await db.asset.findUnique({
      where: { serialNumber: asset.serialNumber },
    });
    if (!existingAsset) {
      await db.asset.create({ data: asset });
    }
  }
  console.log("✅ Assets seeded");

  // 4. Create Requisitions
  if (staffUser) {
    const requisitions = [
      {
        category: "IT_SUPPORT" as const,
        description: "Laptop battery is draining too fast.",
        priority: "MEDIUM" as const,
        status: "PENDING" as const,
        requesterId: staffUser.id,
      },
      {
        category: "FACILITY" as const,
        description: "Office chair wheel is broken.",
        priority: "LOW" as const,
        status: "RESOLVED" as const,
        requesterId: staffUser.id,
      },
      {
        category: "VEHICLE" as const,
        description: "Requesting pool car for site visit on Friday.",
        priority: "HIGH" as const,
        status: "IN_PROGRESS" as const,
        requesterId: staffUser.id,
      },
    ];

    // Check if we already have requisitions for this user to avoid duplicates on re-run
    const existingReqs = await db.requisition.count({
      where: { requesterId: staffUser.id },
    });

    if (existingReqs === 0) {
      for (const req of requisitions) {
        await db.requisition.create({ data: req });
      }
      console.log("✅ Requisitions seeded");
    } else {
      console.log("⚠️  Requisitions already exist for staff user");
    }
  }

  // 5. Create Visitors
  if (staffUser) {
    const visitors = [
      {
        fullName: "John Doe",
        phoneNumber: "08012345678",
        purpose: "Business Meeting",
        status: "EXPECTED" as const,
        visitDate: new Date(new Date().setDate(new Date().getDate() + 1)), // Tomorrow
        hostId: staffUser.id,
      },
      {
        fullName: "Jane Smith",
        phoneNumber: "08098765432",
        purpose: "Maintenance Inspection",
        status: "CHECKED_IN" as const,
        visitDate: new Date(),
        checkInTime: new Date(),
        hostId: staffUser.id,
      },
    ];

    const existingVisitors = await db.visitor.count({
      where: { hostId: staffUser.id },
    });

    if (existingVisitors === 0) {
      for (const visitor of visitors) {
        await db.visitor.create({ data: visitor });
      }
      console.log("✅ Visitors seeded");
    } else {
      console.log("⚠️  Visitors already exist for staff user");
    }
  }

  // 6. Create Messages (Optional - mainly for chat testing)
  if (staffUser && adminUser) {
    const existingMessages = await db.message.count();
    if (existingMessages === 0) {
      await db.message.create({
        data: {
          content: "Welcome to the new platform!",
          senderId: adminUser.id,
        },
      });
      await db.message.create({
        data: {
          content: "Thanks, excited to be here.",
          senderId: staffUser.id,
        },
      });
      console.log("✅ Messages seeded");
    }
  }

  // 7. Create Notifications
  if (staffUser) {
    const existingNotifs = await db.notification.count({
      where: { userId: staffUser.id },
    });
    if (existingNotifs === 0) {
      await db.notification.createMany({
        data: [
          {
            title: "Welcome!",
            message: "Welcome to the NNPC Eighteen Dashboard.",
            type: "INFO" as const,
            userId: staffUser.id,
          },
          {
            title: "Password Update",
            message: "Please update your password for security.",
            type: "WARNING" as const,
            userId: staffUser.id,
          },
          {
            title: "Requisition Approved",
            message: "Your facility request has been approved.",
            type: "SUCCESS" as const,
            userId: staffUser.id,
          },
        ],
      });
      console.log("✅ Notifications seeded");
    }
  }

  console.log("\n🎉 Database seeding completed!");
}

main()
  .catch((e) => {
    console.error("❌ Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
