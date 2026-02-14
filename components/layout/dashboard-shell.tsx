"use client";

import { AuthProvider } from "@/hooks/use-auth";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { TopBar } from "@/components/layout/topbar";
import { useState } from "react";

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const handleCollapse = (value?: boolean) => {
    if (value) {
      setIsCollapsed(value);
    } else {
      setIsCollapsed((prev) => !prev);
    }
  };
  return (
    <AuthProvider>
      <div className="flex min-h-screen bg-background">
        <AppSidebar isCollapsed={isCollapsed} setIsCollapsed={handleCollapse} />
        <main
          className="flex-1 transition-all duration-300"
          style={{
            marginLeft: isCollapsed ? "80px" : "280px",
          }}
        >
          <TopBar />
          <div className="p-6">{children}</div>
        </main>
      </div>
    </AuthProvider>
  );
}
