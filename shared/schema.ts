import { pgTable, text, varchar, integer, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// User roles enum
export const UserRole = {
  COMPANY: "company",
  WORKER: "worker",
  ADMIN: "admin",
} as const;

export type UserRoleType = (typeof UserRole)[keyof typeof UserRole];

// User status enum
export const UserStatus = {
  ACTIVE: "active",
  BANNED: "banned",
  SUSPENDED: "suspended",
} as const;

export type UserStatusType = (typeof UserStatus)[keyof typeof UserStatus];

// Mission status enum
export const MissionStatus = {
  PENDING: "pending",
  WORKER_ACCEPTED: "worker_accepted",
  WORKER_APPROVED: "worker_approved",
  STARTED: "started",
  COMPLETED: "completed",
} as const;

export type MissionStatusType = (typeof MissionStatus)[keyof typeof MissionStatus];

// Mission priority enum
export const MissionPriority = {
  LOW: "low",
  MEDIUM: "medium",
  HIGH: "high",
} as const;

export type MissionPriorityType = (typeof MissionPriority)[keyof typeof MissionPriority];

// Machine types
export const MachineTypes = [
  "CNC Machine",
  "Lathe Machine",
  "Milling Machine",
  "Drilling Machine",
  "Grinding Machine",
  "Welding Machine",
  "Hydraulic Press",
  "Conveyor System",
  "Compressor",
  "Generator",
  "HVAC System",
  "Electrical Panel",
  "Other",
] as const;

export type MachineType = (typeof MachineTypes)[number];

// Users table
export const users = pgTable("users", {
  id: varchar("id", { length: 36 }).primaryKey(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  fullName: text("full_name").notNull(),
  phone: text("phone").notNull(),
  role: text("role").notNull().$type<UserRoleType>(),
  status: text("status").notNull().$type<UserStatusType>().default("active"),
  buildingStreet: text("building_street").notNull(),
  areaLocality: text("area_locality").notNull(),
  city: text("city").notNull(),
  district: text("district").notNull(),
  state: text("state").notNull(),
  pincode: text("pincode").notNull(),
  avatarUrl: text("avatar_url"),
  averageRating: integer("average_rating").default(0),
  totalRatings: integer("total_ratings").default(0),
  completedMissions: integer("completed_missions").default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

// Missions table
export const missions = pgTable("missions", {
  id: varchar("id", { length: 36 }).primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  machineType: text("machine_type").notNull(),
  priority: text("priority").notNull().$type<MissionPriorityType>(),
  status: text("status").notNull().$type<MissionStatusType>().default("pending"),
  images: text("images").array().notNull(),
  companyId: varchar("company_id", { length: 36 }).notNull(),
  workerId: varchar("worker_id", { length: 36 }),
  buildingStreet: text("building_street").notNull(),
  areaLocality: text("area_locality").notNull(),
  city: text("city").notNull(),
  district: text("district").notNull(),
  state: text("state").notNull(),
  pincode: text("pincode").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Mission updates table for tracking status changes
export const missionUpdates = pgTable("mission_updates", {
  id: varchar("id", { length: 36 }).primaryKey(),
  missionId: varchar("mission_id", { length: 36 }).notNull(),
  userId: varchar("user_id", { length: 36 }).notNull(),
  previousStatus: text("previous_status").$type<MissionStatusType>(),
  newStatus: text("new_status").notNull().$type<MissionStatusType>(),
  comment: text("comment"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Worker ratings table
export const ratings = pgTable("ratings", {
  id: varchar("id", { length: 36 }).primaryKey(),
  missionId: varchar("mission_id", { length: 36 }).notNull(),
  workerId: varchar("worker_id", { length: 36 }).notNull(),
  companyId: varchar("company_id", { length: 36 }).notNull(),
  rating: integer("rating").notNull(),
  comment: text("comment"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Worker portfolio table
export const workerPortfolio = pgTable("worker_portfolio", {
  id: varchar("id", { length: 36 }).primaryKey(),
  workerId: varchar("worker_id", { length: 36 }).notNull(),
  title: text("title").notNull(),
  description: text("description"),
  imageUrl: text("image_url").notNull(),
  isApproved: boolean("is_approved").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Messages table
export const messages = pgTable("messages", {
  id: varchar("id", { length: 36 }).primaryKey(),
  senderId: varchar("sender_id", { length: 36 }).notNull(),
  receiverId: varchar("receiver_id", { length: 36 }).notNull(),
  missionId: varchar("mission_id", { length: 36 }),
  content: text("content").notNull(),
  isRead: boolean("is_read").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// Reports table
export const reports = pgTable("reports", {
  id: varchar("id", { length: 36 }).primaryKey(),
  reporterId: varchar("reporter_id", { length: 36 }).notNull(),
  reportedUserId: varchar("reported_user_id", { length: 36 }).notNull(),
  reason: text("reason").notNull(),
  evidenceUrl: text("evidence_url"),
  status: text("status").notNull().default("pending"),
  adminNotes: text("admin_notes"),
  createdAt: timestamp("created_at").defaultNow(),
  resolvedAt: timestamp("resolved_at"),
});

// Mission acceptance requests (workers requesting to take a mission)
export const missionRequests = pgTable("mission_requests", {
  id: varchar("id", { length: 36 }).primaryKey(),
  missionId: varchar("mission_id", { length: 36 }).notNull(),
  workerId: varchar("worker_id", { length: 36 }).notNull(),
  status: text("status").notNull().default("pending"), // pending, approved, rejected
  createdAt: timestamp("created_at").defaultNow(),
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  averageRating: true,
  totalRatings: true,
  completedMissions: true,
});

export const insertMissionSchema = createInsertSchema(missions).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  status: true,
  workerId: true,
});

export const insertMissionUpdateSchema = createInsertSchema(missionUpdates).omit({
  id: true,
  createdAt: true,
});

export const insertRatingSchema = createInsertSchema(ratings).omit({
  id: true,
  createdAt: true,
});

export const insertPortfolioSchema = createInsertSchema(workerPortfolio).omit({
  id: true,
  createdAt: true,
  isApproved: true,
});

export const insertMessageSchema = createInsertSchema(messages).omit({
  id: true,
  createdAt: true,
  isRead: true,
});

export const insertReportSchema = createInsertSchema(reports).omit({
  id: true,
  createdAt: true,
  resolvedAt: true,
  status: true,
  adminNotes: true,
});

export const insertMissionRequestSchema = createInsertSchema(missionRequests).omit({
  id: true,
  createdAt: true,
  status: true,
});

// Auth schemas
export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const signupSchema = insertUserSchema.extend({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  confirmPassword: z.string(),
  fullName: z.string().min(2, "Name must be at least 2 characters"),
  phone: z.string().min(10, "Phone number must be at least 10 digits"),
  role: z.enum(["company", "worker"]),
  buildingStreet: z.string().min(1, "Building/Street address is required"),
  areaLocality: z.string().min(1, "Area/Locality is required"),
  city: z.string().min(1, "City is required"),
  district: z.string().min(1, "District is required"),
  state: z.string().min(1, "State is required"),
  pincode: z.string().min(6, "Pincode must be 6 digits").max(6),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

// Types
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertMission = z.infer<typeof insertMissionSchema>;
export type Mission = typeof missions.$inferSelect;
export type InsertMissionUpdate = z.infer<typeof insertMissionUpdateSchema>;
export type MissionUpdate = typeof missionUpdates.$inferSelect;
export type InsertRating = z.infer<typeof insertRatingSchema>;
export type Rating = typeof ratings.$inferSelect;
export type InsertPortfolio = z.infer<typeof insertPortfolioSchema>;
export type Portfolio = typeof workerPortfolio.$inferSelect;
export type InsertMessage = z.infer<typeof insertMessageSchema>;
export type Message = typeof messages.$inferSelect;
export type InsertReport = z.infer<typeof insertReportSchema>;
export type Report = typeof reports.$inferSelect;
export type InsertMissionRequest = z.infer<typeof insertMissionRequestSchema>;
export type MissionRequest = typeof missionRequests.$inferSelect;
export type LoginInput = z.infer<typeof loginSchema>;
export type SignupInput = z.infer<typeof signupSchema>;
