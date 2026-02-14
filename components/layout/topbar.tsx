"use client";

import { useAuth } from "@/hooks/use-auth";
import { useTheme } from "next-themes";
import { Badge } from "@/components/ui/badge";
import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { NotificationDropdown } from "@/components/notifications/notification-dropdown";

export function TopBar() {
  const { user } = useAuth();
  const { theme, setTheme } = useTheme();

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-surface-border bg-surface/80 px-6 backdrop-blur-sm">
      <div className="flex items-center gap-4">
        <h2 className="text-lg font-semibold text-heading">Welcome back</h2>
      </div>

      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          className="h-9 w-9 rounded-lg"
          aria-label="Toggle dark mode"
        >
          <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
          <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
        </Button>

        <NotificationDropdown />

        <div className="hidden items-center gap-2 rounded-lg bg-surface-raised px-3 py-1.5 text-sm sm:flex">
          <span className="text-subtle">Logged in as</span>
          <Badge
            variant={user?.role === "ADMIN" ? "default" : "secondary"}
            className="font-medium"
          >
            {user?.role}
          </Badge>
          <span className="font-medium text-heading">
            {user?.fullName.split(" ")[0]}
          </span>
        </div>
      </div>
    </header>
  );
}
