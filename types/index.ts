// User types
export interface User {
  id: string;
  email: string;
  fullName: string;
  displayName?: string | null;
  role: "ADMIN" | "STAFF";
  department: string;
  isVerified: boolean;
  requiresPasswordChange: boolean;
  hasSeenWalkthrough: boolean;
  notificationPreferences?: NotificationPreferences;
}

export interface NotificationPreferences {
  emailNotifications: boolean;
  browserNotifications: boolean;
  marketingEmails: boolean;
  securityAlerts: boolean;
}

// Visitor types
export interface Visitor {
  id: string;
  fullName: string;
  phoneNumber: string;
  purpose: string;
  status: "EXPECTED" | "CHECKED_IN" | "CHECKED_OUT";
  visitDate: string;
  checkInTime?: string;
  checkOutTime?: string;
  host: {
    id: string;
    fullName: string;
    department: string;
  };
}

// Asset types
export interface Asset {
  id: string;
  name: string;
  serialNumber: string;
  category: "LAPTOP" | "MONITOR" | "VEHICLE" | "OTHER";
  status: "AVAILABLE" | "ASSIGNED" | "MAINTENANCE";
  assignedTo?: {
    id: string;
    fullName: string;
    department: string;
  };
}

// Requisition types
export interface Requisition {
  id: string;
  category: "IT_SUPPORT" | "FACILITY" | "VEHICLE";
  description: string;
  priority: "LOW" | "MEDIUM" | "HIGH";
  status: "PENDING" | "IN_PROGRESS" | "RESOLVED";
  createdAt: string;
  requester: {
    id: string;
    fullName: string;
    department: string;
    email: string;
  };
}

// Message types
export interface Message {
  id: string;
  content: string;
  createdAt: string;
  sender: {
    id: string;
    fullName: string;
    displayName?: string | null;
    role: "ADMIN" | "STAFF";
    department: string;
  };
}

// Dashboard types
export interface AdminDashboardData {
  isAdmin: true;
  stats: {
    totalUsers: number;
    totalAssets: number;
    assignedAssets: number;
    availableAssets: number;
    visitorsOnSite: number;
  };
  charts: {
    requisitionsByStatus: { name: string; value: number }[];
  };
  recentRequisitions: Requisition[];
}

export interface StaffDashboardData {
  isAdmin: false;
  stats: {
    myAssetsCount: number;
    myRequisitionsCount: number;
    activeRequisitionsCount: number;
  };
  myAssets: Asset[];
  myActiveRequisitions: Requisition[];
}

export type DashboardData = AdminDashboardData | StaffDashboardData;
