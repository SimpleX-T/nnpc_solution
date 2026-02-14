import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Mail, Briefcase, Building, Calendar, Shield } from "lucide-react";

interface UserProfilePageProps {
  params: Promise<{
    userId: string;
  }>;
}

async function getUser(userId: string) {
  const user = await db.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      fullName: true,
      displayName: true,
      email: true,
      role: true,
      department: true,
      bio: true,
      image: true,
      createdAt: true,
    },
  });
  return user;
}

export default async function UserProfilePage({
  params,
}: UserProfilePageProps) {
  const { userId } = await params;
  const user = await getUser(userId);

  if (!user) {
    notFound();
  }

  const getInitials = (name: string) =>
    name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);

  return (
    <div className="flex-1 space-y-6 px-8 py-6">
      <div className="mx-auto max-w-2xl">
        <Card className="overflow-hidden border-0 shadow-lg">
          <div className="h-32 bg-linear-to-r from-brand to-brand-dark" />
          <div className="relative px-6 pb-6">
            <div className="-mt-12 mb-6 flex justify-between items-end">
              <Avatar className="h-24 w-24 border-4 border-white shadow-md">
                <AvatarImage src={user.image || ""} alt={user.fullName} />
                <AvatarFallback className="bg-surface-raised text-xl font-bold text-body">
                  {getInitials(user.fullName)}
                </AvatarFallback>
              </Avatar>
              <Badge
                variant={user.role === "ADMIN" ? "default" : "secondary"}
                className="mb-2"
              >
                {user.role}
              </Badge>
            </div>

            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-bold text-heading">
                  {user.fullName}
                </h1>
                <p className="text-sm font-medium text-brand-fg">
                  @{user.displayName || "user"}
                </p>
                {user.bio && (
                  <p className="mt-2 text-body leading-relaxed max-w-lg">
                    {user.bio}
                  </p>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="flex items-center gap-3 text-sm text-body">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-surface-raised">
                    <Mail className="h-4 w-4 text-subtle" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-xs text-hint">Email</span>
                    <span className="font-medium text-heading">
                      {user.email}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3 text-sm text-body">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-surface-raised">
                    <Briefcase className="h-4 w-4 text-subtle" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-xs text-hint">Department</span>
                    <span className="font-medium text-heading">
                      {user.department}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3 text-sm text-body">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-surface-raised">
                    <Calendar className="h-4 w-4 text-subtle" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-xs text-hint">Member Since</span>
                    <span className="font-medium text-heading">
                      {new Date(user.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
