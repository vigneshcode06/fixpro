
import { pgTable, text, serial, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  role: text("role", { enum: ["company", "worker", "admin"] }).notNull(),
  fullName: text("full_name").notNull(),
  phone: text("phone").notNull(),
  // Address fields
  building: text("building").notNull(),
  area: text("area").notNull(),
  city: text("city").notNull(),
  district: text("district").notNull(),
  state: text("state").notNull(),
  pincode: text("pincode").notNull(),
  // Status
  isBanned: boolean("is_banned").default(false),
  isSuspended: boolean("is_suspended").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const missions = pgTable("missions", {
  id: serial("id").primaryKey(),
  companyId: integer("company_id").notNull(), // Foreign key to users
  workerId: integer("worker_id"), // Assigned worker
  title: text("title").notNull(),
  description: text("description").notNull(),
  machineType: text("machine_type").notNull(),
  priority: text("priority", { enum: ["Low", "Medium", "High"] }).notNull(),
  images: text("images").array(), // Array of image URLs
  status: text("status", { enum: ["pending", "accepted", "approved", "in_progress", "completed"] }).default("pending"),
  // Location (auto-filled from company)
  city: text("city").notNull(),
  district: text("district").notNull(),
  pincode: text("pincode").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const workerReviews = pgTable("worker_reviews", {
  id: serial("id").primaryKey(),
  workerId: integer("worker_id").notNull(),
  companyId: integer("company_id").notNull(),
  missionId: integer("mission_id").notNull(),
  rating: integer("rating").notNull(),
  comment: text("comment"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const portfolioItems = pgTable("portfolio_items", {
  id: serial("id").primaryKey(),
  workerId: integer("worker_id").notNull(),
  imageUrl: text("image_url").notNull(),
  description: text("description").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const messages = pgTable("messages", {
  id: serial("id").primaryKey(),
  senderId: integer("sender_id").notNull(),
  receiverId: integer("receiver_id").notNull(),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const reports = pgTable("reports", {
  id: serial("id").primaryKey(),
  reporterId: integer("reporter_id").notNull(),
  reportedUserId: integer("reported_user_id").notNull(),
  reason: text("reason").notNull(),
  evidenceImage: text("evidence_image"),
  status: text("status", { enum: ["pending", "resolved"] }).default("pending"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  missions: many(missions),
  reviewsReceived: many(workerReviews),
  portfolio: many(portfolioItems),
}));

export const missionsRelations = relations(missions, ({ one }) => ({
  company: one(users, { fields: [missions.companyId], references: [users.id] }),
  worker: one(users, { fields: [missions.workerId], references: [users.id] }),
}));

// Schemas
export const insertUserSchema = createInsertSchema(users).omit({ id: true, createdAt: true, isBanned: true, isSuspended: true });
export const insertMissionSchema = createInsertSchema(missions).omit({ id: true, createdAt: true, companyId: true, city: true, district: true, pincode: true }); // These are set by backend
export const insertReviewSchema = createInsertSchema(workerReviews).omit({ id: true, createdAt: true });
export const insertPortfolioSchema = createInsertSchema(portfolioItems).omit({ id: true, createdAt: true });
export const insertMessageSchema = createInsertSchema(messages).omit({ id: true, createdAt: true });
export const insertReportSchema = createInsertSchema(reports).omit({ id: true, createdAt: true, status: true });

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Mission = typeof missions.$inferSelect;
export type InsertMission = z.infer<typeof insertMissionSchema>;
export type Review = typeof workerReviews.$inferSelect;
export type PortfolioItem = typeof portfolioItems.$inferSelect;
export type Message = typeof messages.$inferSelect;
export type Report = typeof reports.$inferSelect;
