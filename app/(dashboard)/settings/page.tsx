import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { ProfileForm } from "@/components/settings/profile-form";
import { NotificationSettings } from "@/components/settings/notification-settings";
import { ChangePasswordForm } from "@/components/auth/change-password-form";

// UI Components
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";

export default async function SettingsPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  // Parse notification preferences if they exist, or use defaults
  const notificationPreferences = user.notificationPreferences || {
    emailNotifications: true,
    browserNotifications: true,
    marketingEmails: false,
    securityAlerts: true,
  };

  return (
    <div className="flex-1 space-y-6 px-8 py-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Settings</h2>
      </div>

      <Tabs defaultValue="profile" className="space-y-4">
        <TabsList>
          <TabsTrigger
            className="data-[state=active]:text-black"
            value="profile"
          >
            Profile
          </TabsTrigger>
          <TabsTrigger
            className="data-[state=active]:text-black"
            value="notifications"
          >
            Notifications
          </TabsTrigger>
          <TabsTrigger
            className="data-[state=active]:text-black"
            value="security"
          >
            Security
          </TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="space-y-4">
          <ProfileForm user={user} />
        </TabsContent>

        <TabsContent value="notifications" className="space-y-4">
          <NotificationSettings preferences={notificationPreferences} />
        </TabsContent>

        <TabsContent value="security" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Change Password</CardTitle>
              <CardDescription>
                Ensure your account is using a long, random password to stay
                secure.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {/* Reusing existing ChangePasswordForm - currently it navigates, providing a simplified version or reuse logic might be needed.
                    However, ChangePasswordForm is likely designed for the standalone page.
                    If it has rigid layout, we might need to wrap it or refactor.
                    For now, let's assume it's usable or we might need to update it.
                */}
              <div className="max-w-md">
                <ChangePasswordForm />
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
