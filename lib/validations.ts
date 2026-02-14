import { z } from "zod";

// Email must end with @nnpceighteen.com
const emailSchema = z
  .string()
  .email("Invalid email format")
  .refine((email) => email.toLowerCase().endsWith("@nnpceighteen.com"), {
    message: "Email must end with @nnpceighteen.com",
  });

// Login validation
export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Password is required"),
});

// Change password validation
export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required"),
    newPassword: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
      .regex(/[a-z]/, "Password must contain at least one lowercase letter")
      .regex(/[0-9]/, "Password must contain at least one number"),
    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });

// User creation validation
export const createUserSchema = z.object({
  email: emailSchema,
  fullName: z.string().min(2, "Full name must be at least 2 characters"),
  role: z.enum(["ADMIN", "STAFF"]),
  department: z.string().min(1, "Department is required"),
});

// Bulk user creation (CSV)
export const bulkCreateUserSchema = z.array(createUserSchema);

// Visitor validation
export const createVisitorSchema = z.object({
  fullName: z.string().min(2, "Full name must be at least 2 characters"),
  phoneNumber: z.string().min(10, "Phone number must be at least 10 digits"),
  purpose: z.string().min(3, "Purpose must be at least 3 characters"),
  visitDate: z.string().or(z.date()),
});

// Asset validation
export const createAssetSchema = z.object({
  name: z.string().min(2, "Asset name must be at least 2 characters"),
  serialNumber: z.string().min(3, "Serial number is required"),
  category: z.enum(["LAPTOP", "MONITOR", "VEHICLE", "OTHER"]),
});

export const assignAssetSchema = z.object({
  userId: z.string().min(1, "User ID is required"),
});

// Requisition validation
export const createRequisitionSchema = z.object({
  category: z.enum(["IT_SUPPORT", "FACILITY", "VEHICLE"]),
  description: z.string().min(10, "Description must be at least 10 characters"),
  priority: z.enum(["LOW", "MEDIUM", "HIGH"]),
});

export const updateRequisitionStatusSchema = z.object({
  status: z.enum(["PENDING", "IN_PROGRESS", "RESOLVED"]),
});

// Message validation
export const createMessageSchema = z.object({
  content: z
    .string()
    .min(1, "Message cannot be empty")
    .max(1000, "Message too long"),
});

// Display name validation
export const displayNameSchema = z
  .string()
  .min(2, "Display name must be at least 2 characters")
  .max(30, "Display name must be at most 30 characters")
  .regex(
    /^[a-zA-Z0-9][a-zA-Z0-9 ]*[a-zA-Z0-9]$/,
    "Display name can only contain letters, numbers, and spaces (no leading/trailing spaces)",
  );

// User Settings validation
export const updateSettingsSchema = z.object({
  fullName: z
    .string()
    .min(2, "Full name must be at least 2 characters")
    .optional(),
  displayName: displayNameSchema.optional(),
  bio: z.string().max(500, "Bio must be less than 500 characters").optional(),
  image: z.string().optional(),
});

export const updateNotificationPreferencesSchema = z.object({
  emailNotifications: z.boolean().optional(),
  browserNotifications: z.boolean().optional(),
  marketingEmails: z.boolean().optional(),
  securityAlerts: z.boolean().optional(),
});

// Notification validation
export const markNotificationReadSchema = z.object({
  ids: z.array(z.string()),
});

// Type exports
export type LoginInput = z.infer<typeof loginSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
export type CreateUserInput = z.infer<typeof createUserSchema>;
export type CreateVisitorInput = z.infer<typeof createVisitorSchema>;
export type CreateAssetInput = z.infer<typeof createAssetSchema>;
export type AssignAssetInput = z.infer<typeof assignAssetSchema>;
export type CreateRequisitionInput = z.infer<typeof createRequisitionSchema>;
export type UpdateRequisitionStatusInput = z.infer<
  typeof updateRequisitionStatusSchema
>;
export type CreateMessageInput = z.infer<typeof createMessageSchema>;
export type DisplayNameInput = z.infer<typeof displayNameSchema>;
