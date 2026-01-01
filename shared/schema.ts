import { pgTable, text, serial, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

// === USERS ===
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(), // email
  password: text("password").notNull(),
  role: text("role", { enum: ["company", "worker", "admin"] }).notNull(),
  name: text("name").notNull(),
  phone: text("phone").notNull(),
  // Address fields
  building: text("building"),
  area: text("area"),
  city: text("city").notNull(),
  district: text("district"),
  state: text("state"),
  pincode: text("pincode").notNull(),
  // Admin control
  isBanned: boolean("is_banned").default(false),
  isSuspended: boolean("is_suspended").default(false),
  // Worker specific
  experience: text("experience"),
  completedMissions: integer("completed_missions").default(0),
  specialties: text("specialties").array(), // For labels
  customSpecialty: text("custom_specialty"), // For text box
  bio: text("bio"),
});

export const insertUserSchema = createInsertSchema(users).omit({ 
  id: true, 
  isBanned: true, 
  isSuspended: true, 
  completedMissions: true 
});

// === MISSIONS ===
export const missions = pgTable("missions", {
  id: serial("id").primaryKey(),
  companyId: integer("company_id").notNull(),
  workerId: integer("worker_id"), // Assigned worker
  title: text("title").notNull(),
  description: text("description").notNull(),
  machineType: text("machine_type").notNull(),
  priority: text("priority", { enum: ["Low", "Medium", "High"] }).notNull(),
  images: text("images").array(), // URLs
  status: text("status", { enum: ["pending", "open", "in_progress", "completed", "cancelled"] }).default("open").notNull(),
  city: text("city").notNull(), // Auto-filled from company
  pincode: text("pincode").notNull(), // Auto-filled from company
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertMissionSchema = createInsertSchema(missions).omit({ 
  id: true, 
  workerId: true,
  status: true,
  createdAt: true 
});

// === MISSION APPLICATIONS (Workers applying to missions) ===
export const missionApplications = pgTable("mission_applications", {
  id: serial("id").primaryKey(),
  missionId: integer("mission_id").notNull(),
  workerId: integer("worker_id").notNull(),
  status: text("status", { enum: ["pending", "approved", "rejected"] }).default("pending"),
  createdAt: timestamp("created_at").defaultNow(),
});

// === REVIEWS ===
export const reviews = pgTable("reviews", {
  id: serial("id").primaryKey(),
  missionId: integer("mission_id").notNull(),
  companyId: integer("company_id").notNull(),
  workerId: integer("worker_id").notNull(),
  rating: integer("rating").notNull(),
  comment: text("comment"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertReviewSchema = createInsertSchema(reviews).omit({ id: true, createdAt: true });

// === REPORTS ===
export const reports = pgTable("reports", {
  id: serial("id").primaryKey(),
  reporterId: integer("reporter_id").notNull(),
  reportedUserId: integer("reported_user_id").notNull(),
  reason: text("reason").notNull(),
  evidenceImage: text("evidence_image"),
  status: text("status", { enum: ["pending", "resolved"] }).default("pending"),
  adminAction: text("admin_action"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertReportSchema = createInsertSchema(reports).omit({ id: true, status: true, adminAction: true, createdAt: true });

// === MESSAGES ===
export const messages = pgTable("messages", {
  id: serial("id").primaryKey(),
  senderId: integer("sender_id").notNull(),
  receiverId: integer("receiver_id").notNull(),
  missionId: integer("mission_id"), // Optional context
  content: text("content").notNull(),
  read: boolean("read").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertMessageSchema = createInsertSchema(messages).omit({ id: true, read: true, createdAt: true });

// === PORTFOLIO ===
export const portfolios = pgTable("portfolios", {
  id: serial("id").primaryKey(),
  workerId: integer("worker_id").notNull(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  images: text("images").array(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertPortfolioSchema = createInsertSchema(portfolios).omit({ id: true, createdAt: true });

// === TYPES ===
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Mission = typeof missions.$inferSelect;
export type InsertMission = z.infer<typeof insertMissionSchema>;
export type MissionApplication = typeof missionApplications.$inferSelect;
export type Review = typeof reviews.$inferSelect;
export type Report = typeof reports.$inferSelect;
export type Message = typeof messages.$inferSelect;
export type Portfolio = typeof portfolios.$inferSelect;
