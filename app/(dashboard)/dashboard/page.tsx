"use client";

import useSWR from "swr";
import { motion } from "motion/react";
import { useAuth } from "@/hooks/use-auth";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Users,
  Package,
  UserCheck,
  ClipboardList,
  TrendingUp,
  AlertCircle,
  ArrowUpRight,
  Plus,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import type {
  DashboardData,
  AdminDashboardData,
  StaffDashboardData,
} from "@/types";

const fetcher = (url: string) => fetch(url).then((res) => res.json());

const CHART_COLORS = ["#16a34a", "#22c55e", "#4ade80", "#86efac"];

const priorityColors = {
  LOW: "bg-surface-raised text-subtle",
  MEDIUM: "bg-warning-muted text-warning-fg",
  HIGH: "bg-danger-muted text-danger-fg",
};

interface StatCardProps {
  title: string;
  value: number | string;
  icon: React.ElementType;
  description?: string;
  trend?: string;
  delay?: number;
  isPrimary?: boolean;
}

function StatCard({
  title,
  value,
  icon: Icon,
  description,
  trend,
  delay = 0,
  isPrimary = false,
}: StatCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4 }}
    >
      <Card
        className={`overflow-hidden border-0 transition-shadow hover:shadow-md ${
          isPrimary
            ? "bg-linear-to-br from-brand to-brand-dark text-white shadow-lg shadow-brand/20"
            : "bg-surface shadow-sm"
        }`}
      >
        <CardContent className="p-6">
          <div className="flex items-start justify-between">
            <div className="space-y-3">
              <p
                className={`text-sm font-medium ${
                  isPrimary ? "text-white/70" : "text-subtle"
                }`}
              >
                {title}
              </p>
              <p
                className={`text-4xl font-bold tracking-tight ${
                  isPrimary ? "text-white" : "text-heading"
                }`}
              >
                {value}
              </p>
              {description && (
                <div className="flex items-center gap-1 text-sm">
                  <TrendingUp
                    className={`h-4 w-4 ${
                      isPrimary ? "text-white/60" : "text-brand-fg"
                    }`}
                  />
                  <span className={isPrimary ? "text-white/70" : "text-subtle"}>
                    {description}
                  </span>
                </div>
              )}
            </div>
            <button
              className={`flex h-8 w-8 items-center justify-center rounded-full transition-colors ${
                isPrimary
                  ? "bg-white/20 hover:bg-white/30"
                  : "bg-surface-raised hover:bg-surface-border"
              }`}
            >
              <ArrowUpRight
                className={`h-4 w-4 ${isPrimary ? "text-white" : "text-body"}`}
              />
            </button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

function AdminDashboard({ data }: { data: AdminDashboardData }) {
  const chartData = data.charts.requisitionsByStatus.map((item, index) => ({
    name:
      item.name.charAt(0) + item.name.slice(1).toLowerCase().replace("_", " "),
    value: item.value,
    color: CHART_COLORS[index % CHART_COLORS.length],
  }));

  return (
    <div className="space-y-8">
      {/* Stats Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Users"
          value={data.stats.totalUsers}
          icon={Users}
          description="Active in system"
          delay={0}
          isPrimary={true}
        />
        <StatCard
          title="Total Assets"
          value={data.stats.totalAssets}
          icon={Package}
          description={`${data.stats.assignedAssets} assigned`}
          delay={0.1}
        />
        <StatCard
          title="Visitors On-Site"
          value={data.stats.visitorsOnSite}
          icon={UserCheck}
          description="Currently checked in"
          delay={0.2}
        />
        <StatCard
          title="Open Requests"
          value={data.charts.requisitionsByStatus.reduce(
            (a, b) => a + (b.name !== "RESOLVED" ? b.value : 0),
            0,
          )}
          icon={ClipboardList}
          description="Pending resolution"
          delay={0.3}
        />
      </div>

      {/* Charts and Recent Activity */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Requisitions Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card className="border-0 bg-surface shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-heading">
                Request Analytics
              </CardTitle>
              <CardDescription>Overview of all requests</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={chartData} barSize={40}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="var(--surface-border)"
                  />
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 12, fill: "var(--subtle)" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 12, fill: "var(--subtle)" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "var(--surface)",
                      border: "none",
                      borderRadius: "12px",
                      boxShadow: "0 4px 20px rgba(0,0,0,0.1)",
                    }}
                  />
                  <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>

        {/* Recent Requisitions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <Card className="border-0 bg-surface shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-lg font-semibold text-heading">
                  Recent Requests
                </CardTitle>
                <CardDescription>Latest submissions</CardDescription>
              </div>
              <Button
                variant="outline"
                size="sm"
                className="gap-1 rounded-lg border-brand-muted text-brand-fg hover:bg-brand-light"
              >
                <Plus className="h-3 w-3" />
                View All
              </Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {data.recentRequisitions.length === 0 ? (
                  <p className="py-8 text-center text-sm text-subtle">
                    No requisitions yet
                  </p>
                ) : (
                  data.recentRequisitions.map((req, index) => (
                    <motion.div
                      key={req.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.6 + index * 0.1 }}
                      className="flex items-center justify-between rounded-xl bg-surface-raised p-4"
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-muted">
                          <ClipboardList className="h-5 w-5 text-brand-fg" />
                        </div>
                        <div>
                          <p className="font-medium text-heading">
                            {req.category.replace("_", " ")}
                          </p>
                          <p className="text-sm text-subtle">
                            {req.requester.fullName}
                          </p>
                        </div>
                      </div>
                      <Badge className={priorityColors[req.priority]}>
                        {req.priority}
                      </Badge>
                    </motion.div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}

function StaffDashboard({ data }: { data: StaffDashboardData }) {
  return (
    <div className="space-y-8">
      {/* Stats Grid */}
      <div className="grid gap-6 md:grid-cols-3">
        <StatCard
          title="My Assets"
          value={data?.stats?.myAssetsCount || ""}
          icon={Package}
          description="Assigned to you"
          delay={0}
          isPrimary={true}
        />
        <StatCard
          title="Total Requests"
          value={data?.stats?.myRequisitionsCount}
          icon={ClipboardList}
          description="All time"
          delay={0.1}
        />
        <StatCard
          title="Active Requests"
          value={data?.stats?.activeRequisitionsCount}
          icon={AlertCircle}
          description="Awaiting response"
          delay={0.2}
        />
      </div>

      {/* My Assets and Active Requests */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* My Assets */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="border-0 bg-surface shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-heading">
                My Assigned Assets
              </CardTitle>
              <CardDescription>Equipment in your possession</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {!data?.myAssets || data.myAssets.length === 0 ? (
                  <p className="py-8 text-center text-sm text-subtle">
                    No assets assigned
                  </p>
                ) : (
                  data.myAssets?.map((asset, index) => (
                    <motion.div
                      key={asset.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.4 + index * 0.1 }}
                      className="flex items-center justify-between rounded-xl bg-surface-raised p-4"
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-muted">
                          <Package className="h-5 w-5 text-brand-fg" />
                        </div>
                        <div>
                          <p className="font-medium text-heading">
                            {asset.name}
                          </p>
                          <p className="text-sm text-subtle">
                            {asset.serialNumber}
                          </p>
                        </div>
                      </div>
                      <Badge
                        variant="secondary"
                        className="bg-brand-muted text-brand-fg"
                      >
                        {asset.category}
                      </Badge>
                    </motion.div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Active Requests */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card className="border-0 bg-surface shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-heading">
                My Active Requests
              </CardTitle>
              <CardDescription>Pending and in-progress</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {!data?.myActiveRequisitions ||
                data.myActiveRequisitions.length === 0 ? (
                  <p className="py-8 text-center text-sm text-subtle">
                    No active requests
                  </p>
                ) : (
                  (data?.myActiveRequisitions || []).map((req, index) => (
                    <motion.div
                      key={req.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.5 + index * 0.1 }}
                      className="flex items-center justify-between rounded-xl bg-surface-raised p-4"
                    >
                      <div>
                        <p className="font-medium text-heading">
                          {req.category.replace("_", " ")}
                        </p>
                        <p className="text-sm text-subtle line-clamp-1">
                          {req.description}
                        </p>
                      </div>
                      <Badge
                        className={
                          req.status === "PENDING"
                            ? "bg-warning-muted text-warning-fg"
                            : "bg-brand-muted text-brand-fg"
                        }
                      >
                        {req.status.replace("_", " ")}
                      </Badge>
                    </motion.div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-8">
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i} className="border-0 bg-surface shadow-sm">
            <CardContent className="p-6">
              <Skeleton className="h-4 w-24 mb-3" />
              <Skeleton className="h-10 w-16 mb-3" />
              <Skeleton className="h-3 w-32" />
            </CardContent>
          </Card>
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="border-0 bg-surface shadow-sm">
          <CardContent className="p-6">
            <Skeleton className="h-64 w-full" />
          </CardContent>
        </Card>
        <Card className="border-0 bg-surface shadow-sm">
          <CardContent className="p-6">
            <Skeleton className="h-64 w-full" />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const { data, error, isLoading } = useSWR<DashboardData>(
    "/api/dashboard",
    fetcher,
  );

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight text-heading">
            Dashboard
          </h1>
          <p className="text-subtle">
            Plan, prioritize, and accomplish your tasks with ease.
          </p>
        </div>
        <div className="flex gap-3">
          <Button className="gap-2 rounded-xl bg-linear-to-r from-brand to-brand-dark px-6 shadow-lg shadow-brand/20 hover:from-brand-dark hover:to-brand-dark">
            <Plus className="h-4 w-4" />
            New Request
          </Button>
        </div>
      </motion.div>

      {/* Content */}
      {isLoading && <DashboardSkeleton />}
      {error && (
        <Card className="border-danger-muted bg-danger-muted">
          <CardContent className="p-6 text-center text-danger">
            Failed to load dashboard data
          </CardContent>
        </Card>
      )}
      {data &&
        (data.isAdmin ? (
          <AdminDashboard data={data as AdminDashboardData} />
        ) : (
          <StaffDashboard data={data as StaffDashboardData} />
        ))}
    </div>
  );
}
