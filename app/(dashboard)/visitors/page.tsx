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
import { Input } from "@/components/ui/input";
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import {
  UserPlus,
  LogIn,
  LogOut,
  Phone,
  Calendar,
  Loader2,
} from "lucide-react";
import { SearchInput } from "@/components/ui/search-input";
import { Pagination } from "@/components/ui/pagination";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Visitor } from "@/types";

const ITEMS_PER_PAGE = 10;

const fetcher = (url: string) => fetch(url).then((res) => res.json());

const statusColors = {
  EXPECTED: "bg-warning-muted text-warning-fg",
  CHECKED_IN: "bg-success-muted text-success-fg",
  CHECKED_OUT: "bg-surface-raised text-subtle",
};

function RegisterVisitorDialog() {
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    fullName: "",
    phoneNumber: "",
    purpose: "",
    visitDate: new Date().toISOString().split("T")[0],
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const res = await fetch("/api/visitors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error);
      }

      toast.success("Visitor registered successfully");
      setOpen(false);
      setFormData({
        fullName: "",
        phoneNumber: "",
        purpose: "",
        visitDate: new Date().toISOString().split("T")[0],
      });
      mutate("/api/visitors?today=true");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to register visitor",
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2 bg-linear-to-r from-brand to-brand-dark shadow-lg hover:from-brand-dark hover:to-brand-dark">
          <UserPlus className="h-4 w-4" />
          Register Visitor
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Register New Visitor</DialogTitle>
          <DialogDescription>Enter visitor details below</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="fullName">Full Name</Label>
            <Input
              id="fullName"
              value={formData.fullName}
              onChange={(e) =>
                setFormData({ ...formData, fullName: e.target.value })
              }
              placeholder="John Doe"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="phoneNumber">Phone Number</Label>
            <Input
              id="phoneNumber"
              value={formData.phoneNumber}
              onChange={(e) =>
                setFormData({ ...formData, phoneNumber: e.target.value })
              }
              placeholder="+234 800 000 0000"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="visitDate">Visit Date</Label>
            <Input
              id="visitDate"
              type="date"
              value={formData.visitDate}
              onChange={(e) =>
                setFormData({ ...formData, visitDate: e.target.value })
              }
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="purpose">Purpose of Visit</Label>
            <Textarea
              id="purpose"
              value={formData.purpose}
              onChange={(e) =>
                setFormData({ ...formData, purpose: e.target.value })
              }
              placeholder="Meeting, Interview, Delivery, etc."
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
              Register
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function VisitorActions({ visitor }: { visitor: Visitor }) {
  const [isLoading, setIsLoading] = useState(false);

  const handleAction = async (action: "check-in" | "check-out") => {
    setIsLoading(true);
    try {
      const res = await fetch(`/api/visitors/${visitor.id}/${action}`, {
        method: "POST",
      });

      if (!res.ok) throw new Error("Action failed");

      toast.success(
        action === "check-in" ? "Visitor checked in" : "Visitor checked out",
      );
      mutate("/api/visitors?today=true");
    } catch {
      toast.error("Action failed");
    } finally {
      setIsLoading(false);
    }
  };

  if (visitor.status === "EXPECTED") {
    return (
      <Button
        size="sm"
        variant="outline"
        onClick={() => handleAction("check-in")}
        disabled={isLoading}
        className="gap-1"
      >
        {isLoading ? (
          <Loader2 className="h-3 w-3 animate-spin" />
        ) : (
          <LogIn className="h-3 w-3" />
        )}
        Check In
      </Button>
    );
  }

  if (visitor.status === "CHECKED_IN") {
    return (
      <Button
        size="sm"
        variant="outline"
        onClick={() => handleAction("check-out")}
        disabled={isLoading}
        className="gap-1"
      >
        {isLoading ? (
          <Loader2 className="h-3 w-3 animate-spin" />
        ) : (
          <LogOut className="h-3 w-3" />
        )}
        Check Out
      </Button>
    );
  }

  return null;
}

export default function VisitorsPage() {
  const { user } = useAuth();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [currentPage, setCurrentPage] = useState(1);
  const { data, error, isLoading } = useSWR<{ visitors: Visitor[] }>(
    "/api/visitors?today=true",
    fetcher,
    { refreshInterval: 30000 },
  );

  const filteredVisitors = useMemo(() => {
    if (!data?.visitors) return [];
    let result = data.visitors;
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (v) =>
          v.fullName.toLowerCase().includes(q) ||
          v.phoneNumber.includes(q) ||
          v.purpose.toLowerCase().includes(q),
      );
    }
    if (statusFilter !== "ALL") {
      result = result.filter((v) => v.status === statusFilter);
    }
    return result;
  }, [data?.visitors, search, statusFilter]);

  const totalPages = Math.ceil(filteredVisitors.length / ITEMS_PER_PAGE);
  const paginatedVisitors = filteredVisitors.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE,
  );

  const handleSearch = (value: string) => {
    setSearch(value);
    setCurrentPage(1);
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
            Visitor Management
          </h1>
          <p className="text-lg text-subtle">
            Register and track visitors for today
          </p>
        </div>
        <RegisterVisitorDialog />
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <Card className="border-0 bg-surface shadow-sm">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-brand-fg" />
                  Today&apos;s Visitors
                </CardTitle>
                <CardDescription>
                  {new Date().toLocaleDateString("en-US", {
                    weekday: "long",
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </CardDescription>
              </div>
              <div className="flex items-center gap-3">
                <Select
                  value={statusFilter}
                  onValueChange={(v) => {
                    setStatusFilter(v);
                    setCurrentPage(1);
                  }}
                >
                  <SelectTrigger className="w-36">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">All Status</SelectItem>
                    <SelectItem value="EXPECTED">Expected</SelectItem>
                    <SelectItem value="CHECKED_IN">Checked In</SelectItem>
                    <SelectItem value="CHECKED_OUT">Checked Out</SelectItem>
                  </SelectContent>
                </Select>
                <SearchInput
                  value={search}
                  onChange={handleSearch}
                  placeholder="Search visitors..."
                  className="w-64"
                />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-16 w-full" />
                ))}
              </div>
            ) : error ? (
              <p className="text-center text-danger">Failed to load visitors</p>
            ) : paginatedVisitors.length === 0 ? (
              <div className="py-12 text-center">
                <UserPlus className="mx-auto h-12 w-12 text-hint" />
                <p className="mt-4 text-lg font-medium text-subtle">
                  {search || statusFilter !== "ALL"
                    ? "No visitors match your filters"
                    : "No visitors today"}
                </p>
                <p className="text-sm text-hint">
                  {search || statusFilter !== "ALL"
                    ? "Try adjusting your search or filter"
                    : "Register a visitor to get started"}
                </p>
              </div>
            ) : (
              <>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Visitor</TableHead>
                      <TableHead>Contact</TableHead>
                      <TableHead>Purpose</TableHead>
                      <TableHead>Host</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paginatedVisitors.map((visitor, index) => (
                      <motion.tr
                        key={visitor.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className="group"
                      >
                        <TableCell className="font-medium">
                          {visitor.fullName}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1 text-subtle">
                            <Phone className="h-3 w-3" />
                            {visitor.phoneNumber}
                          </div>
                        </TableCell>
                        <TableCell className="max-w-[200px] truncate">
                          {visitor.purpose}
                        </TableCell>
                        <TableCell>
                          <div>
                            <p className="font-medium">
                              {visitor.host.fullName}
                            </p>
                            <p className="text-xs text-subtle">
                              {visitor.host.department}
                            </p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge className={statusColors[visitor.status]}>
                            {visitor.status.replace("_", " ")}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <VisitorActions visitor={visitor} />
                        </TableCell>
                      </motion.tr>
                    ))}
                  </TableBody>
                </Table>
                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  onPageChange={setCurrentPage}
                  totalItems={filteredVisitors.length}
                  itemsPerPage={ITEMS_PER_PAGE}
                />
              </>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
