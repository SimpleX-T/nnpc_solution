"use client";

import { useState, useMemo } from "react";
import useSWR, { mutate } from "swr";
import { motion } from "motion/react";
import { useAuth } from "@/hooks/use-auth";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import {
  ClipboardList,
  Plus,
  Loader2,
  AlertTriangle,
  Clock,
  CheckCircle,
} from "lucide-react";
import { SearchInput } from "@/components/ui/search-input";
import type { Requisition } from "@/types";

const fetcher = (url: string) => fetch(url).then((res) => res.json());

const statusColors = {
  PENDING: "bg-warning-muted text-warning-fg",
  IN_PROGRESS: "bg-brand-muted text-brand-fg",
  RESOLVED: "bg-success-muted text-success-fg",
};

const priorityColors = {
  LOW: "bg-surface-raised text-subtle",
  MEDIUM: "bg-warning-muted text-warning-fg",
  HIGH: "bg-danger-muted text-danger-fg",
};

const statusIcons = {
  PENDING: Clock,
  IN_PROGRESS: AlertTriangle,
  RESOLVED: CheckCircle,
};

function CreateRequisitionDialog() {
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    category: "IT_SUPPORT" as const,
    priority: "MEDIUM" as const,
    description: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const res = await fetch("/api/requisitions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error);
      }

      toast.success("Request submitted successfully");
      setOpen(false);
      setFormData({
        category: "IT_SUPPORT",
        priority: "MEDIUM",
        description: "",
      });
      mutate("/api/requisitions");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to submit request",
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          id="new-request-btn"
          className="gap-2 bg-linear-to-r from-brand to-brand-dark shadow-lg hover:from-brand-dark hover:to-brand-dark"
        >
          <Plus className="h-4 w-4" />
          New Request
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Submit New Request</DialogTitle>
          <DialogDescription>Describe your issue or request</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label>Category</Label>
            <Select
              value={formData.category}
              onValueChange={(value) =>
                setFormData({
                  ...formData,
                  category: value as typeof formData.category,
                })
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="IT_SUPPORT">🖥️ IT Support</SelectItem>
                <SelectItem value="FACILITY">🏢 Facility</SelectItem>
                <SelectItem value="VEHICLE">🚗 Vehicle</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Priority</Label>
            <Select
              value={formData.priority}
              onValueChange={(value) =>
                setFormData({
                  ...formData,
                  priority: value as typeof formData.priority,
                })
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="LOW">Low</SelectItem>
                <SelectItem value="MEDIUM">Medium</SelectItem>
                <SelectItem value="HIGH">High - Urgent</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              placeholder="Describe your request in detail..."
              rows={4}
              required
            />
          </div>
          <div className="flex justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Submit Request
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function RequisitionCard({
  requisition,
  isAdmin,
}: {
  requisition: Requisition;
  isAdmin: boolean;
}) {
  const [isUpdating, setIsUpdating] = useState(false);
  const StatusIcon = statusIcons[requisition.status];

  const updateStatus = async (status: string) => {
    setIsUpdating(true);
    try {
      const res = await fetch(`/api/requisitions/${requisition.id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });

      if (!res.ok) throw new Error("Failed to update");

      toast.success("Status updated");
      mutate("/api/requisitions");
    } catch {
      toast.error("Failed to update status");
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <Card className="border-0 bg-surface shadow-sm transition-shadow hover:shadow-md">
      <CardContent className="p-5">
        <div className="space-y-4">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-lg ${
                  requisition.status === "PENDING"
                    ? "bg-warning-muted"
                    : requisition.status === "IN_PROGRESS"
                      ? "bg-brand-muted"
                      : "bg-success-muted"
                }`}
              >
                <StatusIcon
                  className={`h-5 w-5 ${
                    requisition.status === "PENDING"
                      ? "text-warning-fg"
                      : requisition.status === "IN_PROGRESS"
                        ? "text-brand-fg"
                        : "text-success-fg"
                  }`}
                />
              </div>
              <div>
                <p className="font-semibold text-heading">
                  {requisition.category.replace("_", " ")}
                </p>
                <p className="text-sm text-subtle">
                  by {requisition.requester.fullName}
                </p>
              </div>
            </div>
            <Badge className={priorityColors[requisition.priority]}>
              {requisition.priority}
            </Badge>
          </div>

          <p className="text-sm text-body line-clamp-2">
            {requisition.description}
          </p>

          <div className="flex items-center justify-between pt-2 border-t border-surface-border">
            <Badge className={statusColors[requisition.status]}>
              {requisition.status.replace("_", " ")}
            </Badge>

            {isAdmin && requisition.status !== "RESOLVED" && (
              <Select
                value={requisition.status}
                onValueChange={updateStatus}
                disabled={isUpdating}
              >
                <SelectTrigger className="w-[140px] h-8">
                  <SelectValue placeholder="Update status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="PENDING">Pending</SelectItem>
                  <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
                  <SelectItem value="RESOLVED">Resolved</SelectItem>
                </SelectContent>
              </Select>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function RequisitionsPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === "ADMIN";
  const [search, setSearch] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("ALL");

  const { data, error, isLoading } = useSWR<{ requisitions: Requisition[] }>(
    "/api/requisitions",
    fetcher,
  );

  const filteredRequisitions = useMemo(() => {
    if (!data?.requisitions) return [];
    let result = data.requisitions;
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (r) =>
          r.description.toLowerCase().includes(q) ||
          r.category.toLowerCase().replace("_", " ").includes(q) ||
          r.requester.fullName.toLowerCase().includes(q),
      );
    }
    if (priorityFilter !== "ALL") {
      result = result.filter((r) => r.priority === priorityFilter);
    }
    return result;
  }, [data?.requisitions, search, priorityFilter]);

  const groupedRequisitions = {
    PENDING: filteredRequisitions.filter((r) => r.status === "PENDING"),
    IN_PROGRESS: filteredRequisitions.filter((r) => r.status === "IN_PROGRESS"),
    RESOLVED: filteredRequisitions.filter((r) => r.status === "RESOLVED"),
  };

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-heading">
            {isAdmin ? "All Requisitions" : "My Requests"}
          </h1>
          <p className="text-lg text-subtle">
            {isAdmin
              ? "Manage all staff requests"
              : "Track your submitted requests"}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Select value={priorityFilter} onValueChange={setPriorityFilter}>
            <SelectTrigger className="w-32">
              <SelectValue placeholder="Priority" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Priority</SelectItem>
              <SelectItem value="LOW">Low</SelectItem>
              <SelectItem value="MEDIUM">Medium</SelectItem>
              <SelectItem value="HIGH">High</SelectItem>
            </SelectContent>
          </Select>
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search requests..."
            className="w-64"
          />
          <CreateRequisitionDialog />
        </div>
      </motion.div>

      {isLoading ? (
        <div className="grid gap-6 md:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="space-y-4">
              <Skeleton className="h-8 w-32" />
              <Skeleton className="h-40 w-full" />
              <Skeleton className="h-40 w-full" />
            </div>
          ))}
        </div>
      ) : error ? (
        <p className="text-center text-danger">Failed to load requisitions</p>
      ) : (
        <div className="grid gap-6 md:grid-cols-3">
          {/* Pending Column */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="space-y-4"
          >
            <div className="flex items-center gap-2">
              <div className="h-3 w-3 rounded-full bg-warning" />
              <h2 className="font-semibold text-body">
                Pending ({groupedRequisitions.PENDING.length})
              </h2>
            </div>
            <div className="space-y-3">
              {groupedRequisitions.PENDING.map((req) => (
                <RequisitionCard
                  key={req.id}
                  requisition={req}
                  isAdmin={isAdmin}
                />
              ))}
              {groupedRequisitions.PENDING.length === 0 && (
                <p className="text-center text-sm text-hint py-8">
                  No pending requests
                </p>
              )}
            </div>
          </motion.div>

          {/* In Progress Column */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="space-y-4"
          >
            <div className="flex items-center gap-2">
              <div className="h-3 w-3 rounded-full bg-brand" />
              <h2 className="font-semibold text-body">
                In Progress ({groupedRequisitions.IN_PROGRESS.length})
              </h2>
            </div>
            <div className="space-y-3">
              {groupedRequisitions.IN_PROGRESS.map((req) => (
                <RequisitionCard
                  key={req.id}
                  requisition={req}
                  isAdmin={isAdmin}
                />
              ))}
              {groupedRequisitions.IN_PROGRESS.length === 0 && (
                <p className="text-center text-sm text-hint py-8">
                  No in-progress requests
                </p>
              )}
            </div>
          </motion.div>

          {/* Resolved Column */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="space-y-4"
          >
            <div className="flex items-center gap-2">
              <div className="h-3 w-3 rounded-full bg-success" />
              <h2 className="font-semibold text-body">
                Resolved ({groupedRequisitions.RESOLVED.length})
              </h2>
            </div>
            <div className="space-y-3">
              {groupedRequisitions.RESOLVED.slice(0, 5).map((req) => (
                <RequisitionCard
                  key={req.id}
                  requisition={req}
                  isAdmin={isAdmin}
                />
              ))}
              {groupedRequisitions.RESOLVED.length === 0 && (
                <p className="text-center text-sm text-hint py-8">
                  No resolved requests
                </p>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
