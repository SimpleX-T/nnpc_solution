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
import { Package, Plus, UserCheck, Loader2 } from "lucide-react";
import { SearchInput } from "@/components/ui/search-input";
import { Pagination } from "@/components/ui/pagination";
import type { Asset, User } from "@/types";

const ITEMS_PER_PAGE = 10;

const fetcher = (url: string) => fetch(url).then((res) => res.json());

const statusColors = {
  AVAILABLE: "bg-success-muted text-success-fg",
  ASSIGNED: "bg-brand-muted text-brand-fg",
  MAINTENANCE: "bg-warning-muted text-warning-fg",
};

const categoryIcons = {
  LAPTOP: "💻",
  MONITOR: "🖥️",
  VEHICLE: "🚗",
  OTHER: "📦",
};

function AddAssetDialog() {
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    serialNumber: "",
    category: "LAPTOP" as const,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const res = await fetch("/api/assets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error);
      }

      toast.success("Asset added successfully");
      setOpen(false);
      setFormData({ name: "", serialNumber: "", category: "LAPTOP" });
      mutate("/api/assets");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to add asset",
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2 bg-linear-to-r from-brand to-brand-dark shadow-lg hover:from-brand-dark hover:to-brand-dark">
          <Plus className="h-4 w-4" />
          Add Asset
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add New Asset</DialogTitle>
          <DialogDescription>Enter asset details below</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Asset Name</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              placeholder="Dell Latitude 7420"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="serialNumber">Serial Number</Label>
            <Input
              id="serialNumber"
              value={formData.serialNumber}
              onChange={(e) =>
                setFormData({ ...formData, serialNumber: e.target.value })
              }
              placeholder="SN-12345678"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="category">Category</Label>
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
                <SelectItem value="LAPTOP">💻 Laptop</SelectItem>
                <SelectItem value="MONITOR">🖥️ Monitor</SelectItem>
                <SelectItem value="VEHICLE">🚗 Vehicle</SelectItem>
                <SelectItem value="OTHER">📦 Other</SelectItem>
              </SelectContent>
            </Select>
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
              Add Asset
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function AssignAssetDialog({ asset, users }: { asset: Asset; users: User[] }) {
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedUser, setSelectedUser] = useState("");

  const handleAssign = async () => {
    if (!selectedUser) return;
    setIsLoading(true);

    try {
      const res = await fetch(`/api/assets/${asset.id}/assign`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: selectedUser }),
      });

      if (!res.ok) throw new Error("Failed to assign");

      toast.success("Asset assigned successfully");
      setOpen(false);
      mutate("/api/assets");
    } catch {
      toast.error("Failed to assign asset");
    } finally {
      setIsLoading(false);
    }
  };

  const handleUnassign = async () => {
    setIsLoading(true);
    try {
      const res = await fetch(`/api/assets/${asset.id}/assign`, {
        method: "DELETE",
      });

      if (!res.ok) throw new Error("Failed to unassign");

      toast.success("Asset unassigned");
      setOpen(false);
      mutate("/api/assets");
    } catch {
      toast.error("Failed to unassign asset");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline" className="gap-1">
          <UserCheck className="h-3 w-3" />
          {asset.status === "ASSIGNED" ? "Reassign" : "Assign"}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Assign Asset</DialogTitle>
          <DialogDescription>
            {asset.name} ({asset.serialNumber})
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          {asset.status === "ASSIGNED" && (
            <div className="rounded-lg bg-brand-light p-3 text-sm">
              Currently assigned to:{" "}
              <strong>{asset.assignedTo?.fullName}</strong>
            </div>
          )}
          <div className="space-y-2">
            <Label>Assign to User</Label>
            <Select value={selectedUser} onValueChange={setSelectedUser}>
              <SelectTrigger>
                <SelectValue placeholder="Select a user" />
              </SelectTrigger>
              <SelectContent>
                {users.map((user) => (
                  <SelectItem key={user.id} value={user.id}>
                    {user.fullName} ({user.department})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex justify-end gap-3">
            {asset.status === "ASSIGNED" && (
              <Button
                variant="destructive"
                onClick={handleUnassign}
                disabled={isLoading}
              >
                Unassign
              </Button>
            )}
            <Button
              onClick={handleAssign}
              disabled={isLoading || !selectedUser}
            >
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Assign
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default function AssetsPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === "ADMIN";
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [currentPage, setCurrentPage] = useState(1);

  const {
    data: assetsData,
    error,
    isLoading,
  } = useSWR<{ assets: Asset[] }>(
    isAdmin ? "/api/assets" : "/api/assets?my=true",
    fetcher,
  );

  const { data: usersData } = useSWR<{ users: User[] }>(
    isAdmin ? "/api/users" : null,
    fetcher,
  );

  const filteredAssets = useMemo(() => {
    if (!assetsData?.assets) return [];
    let result = assetsData.assets;
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (a) =>
          a.name.toLowerCase().includes(q) ||
          a.serialNumber.toLowerCase().includes(q),
      );
    }
    if (categoryFilter !== "ALL") {
      result = result.filter((a) => a.category === categoryFilter);
    }
    if (statusFilter !== "ALL") {
      result = result.filter((a) => a.status === statusFilter);
    }
    return result;
  }, [assetsData?.assets, search, categoryFilter, statusFilter]);

  const totalPages = Math.ceil(filteredAssets.length / ITEMS_PER_PAGE);
  const paginatedAssets = filteredAssets.slice(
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
            {isAdmin ? "IT Asset Inventory" : "My Assets"}
          </h1>
          <p className="text-lg text-subtle">
            {isAdmin
              ? "Manage all company assets"
              : "Equipment assigned to you"}
          </p>
        </div>
        {isAdmin && <AddAssetDialog />}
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
                  <Package className="h-5 w-5 text-brand-fg" />
                  {isAdmin ? "All Assets" : "Assigned Assets"}
                </CardTitle>
                <CardDescription>
                  {filteredAssets.length} of {assetsData?.assets?.length || 0}{" "}
                  items
                </CardDescription>
              </div>
              <div className="flex items-center gap-3">
                <Select
                  value={categoryFilter}
                  onValueChange={(v) => {
                    setCategoryFilter(v);
                    setCurrentPage(1);
                  }}
                >
                  <SelectTrigger className="w-32">
                    <SelectValue placeholder="Category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">All Categories</SelectItem>
                    <SelectItem value="LAPTOP">💻 Laptop</SelectItem>
                    <SelectItem value="MONITOR">🖥️ Monitor</SelectItem>
                    <SelectItem value="VEHICLE">🚗 Vehicle</SelectItem>
                    <SelectItem value="OTHER">📦 Other</SelectItem>
                  </SelectContent>
                </Select>
                <Select
                  value={statusFilter}
                  onValueChange={(v) => {
                    setStatusFilter(v);
                    setCurrentPage(1);
                  }}
                >
                  <SelectTrigger className="w-32">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">All Status</SelectItem>
                    <SelectItem value="AVAILABLE">Available</SelectItem>
                    <SelectItem value="ASSIGNED">Assigned</SelectItem>
                    <SelectItem value="MAINTENANCE">Maintenance</SelectItem>
                  </SelectContent>
                </Select>
                <SearchInput
                  value={search}
                  onChange={handleSearch}
                  placeholder="Search assets..."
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
              <p className="text-center text-danger">Failed to load assets</p>
            ) : paginatedAssets.length === 0 ? (
              <div className="py-12 text-center">
                <Package className="mx-auto h-12 w-12 text-hint" />
                <p className="mt-4 text-lg font-medium text-subtle">
                  {search || categoryFilter !== "ALL" || statusFilter !== "ALL"
                    ? "No assets match your filters"
                    : isAdmin
                      ? "No assets registered"
                      : "No assets assigned to you"}
                </p>
              </div>
            ) : (
              <>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Asset</TableHead>
                      <TableHead>Serial Number</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Status</TableHead>
                      {isAdmin && <TableHead>Assigned To</TableHead>}
                      {isAdmin && (
                        <TableHead className="text-right">Actions</TableHead>
                      )}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paginatedAssets.map((asset, index) => (
                      <motion.tr
                        key={asset.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.05 }}
                      >
                        <TableCell className="font-medium">
                          {asset.name}
                        </TableCell>
                        <TableCell className="font-mono text-sm text-subtle">
                          {asset.serialNumber}
                        </TableCell>
                        <TableCell>
                          <span className="text-lg">
                            {categoryIcons[asset.category]}
                          </span>{" "}
                          {asset.category}
                        </TableCell>
                        <TableCell>
                          <Badge className={statusColors[asset.status]}>
                            {asset.status}
                          </Badge>
                        </TableCell>
                        {isAdmin && (
                          <TableCell>
                            {asset.assignedTo ? (
                              <div>
                                <p className="font-medium">
                                  {asset.assignedTo.fullName}
                                </p>
                                <p className="text-xs text-subtle">
                                  {asset.assignedTo.department}
                                </p>
                              </div>
                            ) : (
                              <span className="text-hint">—</span>
                            )}
                          </TableCell>
                        )}
                        {isAdmin && (
                          <TableCell className="text-right">
                            <AssignAssetDialog
                              asset={asset}
                              users={
                                (usersData?.users || []) as unknown as User[]
                              }
                            />
                          </TableCell>
                        )}
                      </motion.tr>
                    ))}
                  </TableBody>
                </Table>
                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  onPageChange={setCurrentPage}
                  totalItems={filteredAssets.length}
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
