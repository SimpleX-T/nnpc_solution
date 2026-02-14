import { redirect } from "next/navigation";
import { db } from "@/lib/db";

interface FindUserPageProps {
  searchParams: Promise<{
    name?: string;
  }>;
}

export default async function FindUserPage({
  searchParams,
}: FindUserPageProps) {
  const { name } = await searchParams;

  if (!name) {
    redirect("/chat"); // Fallback
  }

  // clean the name (remove @ if present, though regex in ChatPage handles it)
  const cleanName = name.replace(/^@/, "");

  const user = await db.user.findFirst({
    where: {
      displayName: {
        equals: cleanName,
        mode: "insensitive",
      },
    },
    select: { id: true },
  });

  if (user) {
    redirect(`/users/${user.id}`);
  } else {
    // Ideally redirect to a "User not found" page or back to chat with an error toast query param
    redirect("/chat?error=user_not_found");
  }
}
