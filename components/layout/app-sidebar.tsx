"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  UserPlus,
  Package,
  HelpCircle,
  MessageSquare,
  LogOut,
  ChevronLeft,
  Menu,
  Settings,
  Icon,
  Cog,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useAuth } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useState } from "react";

const adminNavItems = [
  {
    href: "/dashboard",
    label: "Dashboard",
    icon: LayoutDashboard,
    id: "dashboard",
  },
  { href: "/visitors", label: "Visitors", icon: UserPlus, id: "visitors" },
  { href: "/assets", label: "Assets", icon: Package, id: "assets" },
  {
    href: "/requisitions",
    label: "Requisitions",
    icon: HelpCircle,
    id: "requisitions",
  },
  { href: "/chat", label: "Team Chat", icon: MessageSquare, id: "chat" },
  { href: "/users", label: "User Management", icon: Users, id: "users" },
];

const staffNavItems = [
  {
    href: "/dashboard",
    label: "Dashboard",
    icon: LayoutDashboard,
    id: "dashboard",
  },
  { href: "/visitors", label: "Visitors", icon: UserPlus, id: "visitors" },
  { href: "/assets", label: "My Assets", icon: Package, id: "assets" },
  {
    href: "/requisitions",
    label: "Requisitions",
    icon: HelpCircle,
    id: "requisitions",
  },
  { href: "/chat", label: "Team Chat", icon: MessageSquare, id: "chat" },
];

export function AppSidebar({
  isCollapsed,
  setIsCollapsed,
}: {
  isCollapsed: boolean;
  setIsCollapsed: (isCollapsed?: boolean) => void;
}) {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  const navItems = user?.role === "ADMIN" ? adminNavItems : staffNavItems;

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <TooltipProvider delayDuration={0}>
      <motion.aside
        initial={false}
        animate={{ width: isCollapsed ? 80 : 280 }}
        transition={{ duration: 0.3, ease: "easeInOut" }}
        className="fixed left-0 top-0 z-40 flex h-screen flex-col border-r border-surface-border bg-surface"
      >
        {/* Header */}
        <div className="flex h-16 items-center justify-between border-b border-surface-border px-4">
          <AnimatePresence mode="wait">
            {!isCollapsed && (
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="flex items-center gap-3"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-linear-to-br from-brand to-brand-dark font-bold text-white shadow-lg shadow-brand/20">
                  N
                </div>
                <div>
                  <h1 className="text-sm font-bold text-heading">
                    NNPC Eighteen
                  </h1>
                  <p className="text-xs text-subtle">Enterprise Portal</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="h-8 w-8 shrink-0 rounded-lg text-hint hover:bg-surface-raised hover:text-body"
          >
            {isCollapsed ? (
              <Menu className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </Button>
        </div>

        {/* Menu Label */}
        {!isCollapsed && (
          <div className="px-6 pt-6 pb-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-hint">
              Menu
            </p>
          </div>
        )}

        {/* Navigation */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-2">
          {navItems.map((item, index) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;

            return (
              <Tooltip key={item.href}>
                <TooltipTrigger asChild>
                  <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <Link
                      href={item.href}
                      id={`nav-${item.id}`}
                      className={cn(
                        "group flex items-center gap-3 rounded-4xl p-5 text-sm font-medium transition-all duration-200",
                        isActive
                          ? "bg-brand text-white shadow-lg shadow-brand/20"
                          : "text-body hover:bg-brand-light hover:text-heading",
                      )}
                    >
                      <Icon
                        className={cn(
                          "h-5 w-5 shrink-0 transition-transform duration-200 group-hover:scale-110",
                          isActive
                            ? "text-white"
                            : "text-hint group-hover:text-brand-fg",
                        )}
                      />
                      <AnimatePresence mode="wait">
                        {!isCollapsed && (
                          <motion.span
                            initial={{ opacity: 0, width: 0 }}
                            animate={{ opacity: 1, width: "auto" }}
                            exit={{ opacity: 0, width: 0 }}
                            className="whitespace-nowrap"
                          >
                            {item.label}
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </Link>
                  </motion.div>
                </TooltipTrigger>
                {isCollapsed && (
                  <TooltipContent side="right">{item.label}</TooltipContent>
                )}
              </Tooltip>
            );
          })}
        </nav>

        {/* General Section */}
        {!isCollapsed && (
          <div className="px-6 pt-4 pb-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-hint">
              General
            </p>
          </div>
        )}

        <div className="px-3 pb-2 space-y-1">
          <Tooltip>
            <TooltipTrigger asChild>
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 9 * 0.05 }}
              >
                <Link
                  href="/settings"
                  id={`nav-settings`}
                  className={cn(
                    "group flex items-center gap-3 rounded-xl px-3 py-2.5  text-sm font-medium transition-all duration-200",
                    pathname === "/settings"
                      ? "bg-brand text-white shadow-lg shadow-brand/20"
                      : "text-body hover:bg-brand-light hover:text-heading",
                  )}
                >
                  <Cog
                    className={cn(
                      "h-5 w-5 shrink-0 transition-transform duration-200 group-hover:scale-110",
                      pathname === "/settings"
                        ? "text-white"
                        : "text-hint group-hover:text-brand-fg",
                    )}
                  />
                  <AnimatePresence mode="wait">
                    {!isCollapsed && (
                      <motion.span
                        initial={{ opacity: 0, width: 0 }}
                        animate={{ opacity: 1, width: "auto" }}
                        exit={{ opacity: 0, width: 0 }}
                        className="whitespace-nowrap"
                      >
                        Settings
                      </motion.span>
                    )}
                  </AnimatePresence>
                </Link>
              </motion.div>
            </TooltipTrigger>
            {isCollapsed && (
              <TooltipContent side="right">Settings</TooltipContent>
            )}
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <button
                onClick={logout}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-body transition-all hover:bg-danger-muted hover:text-danger"
              >
                <LogOut className="h-5 w-5 text-hint" />
                {!isCollapsed && <span>Logout</span>}
              </button>
            </TooltipTrigger>
            {isCollapsed && (
              <TooltipContent side="right">Logout</TooltipContent>
            )}
          </Tooltip>
        </div>

        {/* User Section */}
        <div className="border-t border-surface-border p-3">
          <div
            className={cn(
              "flex items-center gap-3 rounded-xl bg-surface-raised p-3",
              isCollapsed && "justify-center p-2",
            )}
          >
            <Avatar className="h-10 w-10 shrink-0">
              <AvatarFallback className="bg-linear-to-br from-brand to-brand-dark text-sm font-semibold text-white">
                {user ? getInitials(user.fullName) : "?"}
              </AvatarFallback>
            </Avatar>

            <AnimatePresence mode="wait">
              {!isCollapsed && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex-1 overflow-hidden"
                >
                  <p className="truncate text-sm font-semibold text-heading">
                    {user?.fullName}
                  </p>
                  <p className="truncate text-xs text-subtle">{user?.email}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </motion.aside>
    </TooltipProvider>
  );
}
