
import { pgTable, text, serial, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(), // email
  password: text("password").notNull(),
  fullName: text("full_name").notNull(),
  role: text("role", { enum: ["company", "worker", "admin"] }).notNull(),
  phone: text("phone").notNull(),
  
  // Address Fields
  building: text("building"),
  area: text("area"),
  city: text("city"),
  district: text("district"),
  state: text("state"),
  pincode: text("pincode"),

  // Worker specific
  rating: integer("rating").default(0),
  completedMissions: integer("completed_missions").default(0),
  specialization: text("specialization"), // Mission type they specialize in
  bio: text("bio"), // Worker bio
  
  // Admin specific
  isBanned: boolean("is_banned").default(false),
  isSuspended: boolean("is_suspended").default(false),

  createdAt: timestamp("created_at").defaultNow(),
});

export const missions = pgTable("missions", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  machineType: text("machine_type").notNull(),
  priority: text("priority", { enum: ["Low", "Medium", "High"] }).notNull(),
  images: text("images").array(), // Array of image URLs
  status: text("status", { enum: ["Pending", "Accepted", "Approved", "In Progress", "Completed", "Cancelled"] }).default("Pending"),
  
  companyId: integer("company_id").references(() => users.id).notNull(),
  workerId: integer("worker_id").references(() => users.id), // Nullable until assigned
  
  // Location snapshot from company
  city: text("city").notNull(),
  pincode: text("pincode").notNull(),

  createdAt: timestamp("created_at").defaultNow(),
});

export const workerPortfolios = pgTable("worker_portfolios", {
  id: serial("id").primaryKey(),
  workerId: integer("worker_id").references(() => users.id).notNull(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  images: text("images").array(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const reports = pgTable("reports", {
  id: serial("id").primaryKey(),
  reporterId: integer("reporter_id").references(() => users.id).notNull(),
  reportedUserId: integer("reported_user_id").references(() => users.id).notNull(),
  reason: text("reason").notNull(),
  evidenceImage: text("evidence_image"),
  status: text("status", { enum: ["Pending", "Resolved", "Dismissed"] }).default("Pending"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const messages = pgTable("messages", {
  id: serial("id").primaryKey(),
  senderId: integer("sender_id").references(() => users.id).notNull(),
  receiverId: integer("receiver_id").references(() => users.id).notNull(),
  missionId: integer("mission_id").references(() => missions.id),
  content: text("content").notNull(),
  read: boolean("read").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  missionsAsCompany: many(missions, { relationName: "companyMissions" }),
  missionsAsWorker: many(missions, { relationName: "workerMissions" }),
  portfolio: many(workerPortfolios),
}));

export const missionsRelations = relations(missions, ({ one, many }) => ({
  company: one(users, { fields: [missions.companyId], references: [users.id], relationName: "companyMissions" }),
  worker: one(users, { fields: [missions.workerId], references: [users.id], relationName: "workerMissions" }),
  messages: many(messages),
}));

export const messagesRelations = relations(messages, ({ one }) => ({
  sender: one(users, { fields: [messages.senderId], references: [users.id], relationName: "sentMessages" }),
  receiver: one(users, { fields: [messages.receiverId], references: [users.id], relationName: "receivedMessages" }),
  mission: one(missions, { fields: [messages.missionId], references: [missions.id] }),
}));

// Schemas
export const insertUserSchema = createInsertSchema(users).omit({ id: true, createdAt: true, rating: true, completedMissions: true, isBanned: true, isSuspended: true, specialization: true, bio: true }).extend({
  specialization: z.string().optional(),
  bio: z.string().optional(),
});
export const insertMissionSchema = createInsertSchema(missions).omit({ id: true, createdAt: true, companyId: true, workerId: true, status: true, city: true, pincode: true }); // City/Pincode auto-filled from user profile
export const insertPortfolioSchema = createInsertSchema(workerPortfolios).omit({ id: true, createdAt: true, workerId: true });
export const insertReportSchema = createInsertSchema(reports).omit({ id: true, createdAt: true, reporterId: true, status: true });
export const insertMessageSchema = createInsertSchema(messages).omit({ id: true, createdAt: true, senderId: true, read: true });

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Mission = typeof missions.$inferSelect;
export type InsertMission = z.infer<typeof insertMissionSchema>;
export type Portfolio = typeof workerPortfolios.$inferSelect;
export type Report = typeof reports.$inferSelect;
export type Message = typeof messages.$inferSelect;

export type LoginRequest = { username: string; password: string; };
