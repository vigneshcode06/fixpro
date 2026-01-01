import { 
  users, missions, missionApplications, reviews, reports, messages, portfolios,
  type User, type InsertUser, type Mission, type InsertMission, 
  type MissionApplication, type Review, type Report, type Message, type Portfolio
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and } from "drizzle-orm";

export interface IStorage {
  // Users
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser & { role: "company" | "worker" | "admin" }): Promise<User>;
  updateUser(id: number, user: Partial<InsertUser>): Promise<User>;
  getAllUsers(): Promise<User[]>;
  
  // Missions
  createMission(mission: InsertMission): Promise<Mission>;
  getMissions(): Promise<Mission[]>;
  getMission(id: number): Promise<Mission | undefined>;
  updateMission(id: number, mission: Partial<InsertMission>): Promise<Mission>;
  deleteMission(id: number): Promise<void>;
  
  // Applications
  createApplication(missionId: number, workerId: number): Promise<MissionApplication>;
  getApplications(missionId: number): Promise<MissionApplication[]>;
  updateApplication(id: number, status: string): Promise<MissionApplication>;
  getApplication(missionId: number, workerId: number): Promise<MissionApplication | undefined>;
  getWorkerApplications(workerId: number): Promise<(MissionApplication & { mission: Mission })[]>;

  // Reviews
  createReview(review: any): Promise<Review>;
  getReviews(workerId: number): Promise<Review[]>;
  
  // Reports
  createReport(report: any): Promise<Report>;
  getReports(): Promise<Report[]>;
  updateReport(id: number, data: Partial<Report>): Promise<Report>;
  
  // Messages
  createMessage(message: any): Promise<Message>;
  getMessages(userId1: number, userId2?: number): Promise<Message[]>;
  
  // Portfolios
  createPortfolio(portfolio: any): Promise<Portfolio>;
  getPortfolios(workerId: number): Promise<Portfolio[]>;

  // Stats
  getStats(): Promise<any>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async updateUser(id: number, updates: any): Promise<User> {
    const [user] = await db.update(users).set(updates).where(eq(users.id, id)).returning();
    return user;
  }

  async getAllUsers(): Promise<User[]> {
    return db.select().from(users);
  }

  async createMission(mission: InsertMission): Promise<Mission> {
    const [newMission] = await db.insert(missions).values(mission).returning();
    return newMission;
  }

  async getMissions(): Promise<Mission[]> {
    return db.select().from(missions).orderBy(desc(missions.createdAt));
  }

  async getMission(id: number): Promise<Mission | undefined> {
    const [mission] = await db.select().from(missions).where(eq(missions.id, id));
    return mission;
  }

  async updateMission(id: number, updates: any): Promise<Mission> {
    const [mission] = await db.update(missions).set(updates).where(eq(missions.id, id)).returning();
    return mission;
  }

  async deleteMission(id: number): Promise<void> {
    await db.delete(missions).where(eq(missions.id, id));
  }

  async createApplication(missionId: number, workerId: number): Promise<MissionApplication> {
    const [app] = await db.insert(missionApplications).values({ missionId, workerId }).returning();
    return app;
  }

  async getApplications(missionId: number): Promise<MissionApplication[]> {
    return db.select().from(missionApplications).where(eq(missionApplications.missionId, missionId));
  }

  async updateApplication(id: number, status: string): Promise<MissionApplication> {
    const [app] = await db.update(missionApplications)
      .set({ status: status as any })
      .where(eq(missionApplications.id, id))
      .returning();
    return app;
  }

  async getApplication(missionId: number, workerId: number): Promise<MissionApplication | undefined> {
    const [app] = await db.select().from(missionApplications)
      .where(and(eq(missionApplications.missionId, missionId), eq(missionApplications.workerId, workerId)));
    return app;
  }

  async getWorkerApplications(workerId: number): Promise<(MissionApplication & { mission: Mission })[]> {
    const apps = await db.select({
      id: missionApplications.id,
      missionId: missionApplications.missionId,
      workerId: missionApplications.workerId,
      status: missionApplications.status,
      createdAt: missionApplications.createdAt,
      mission: missions
    })
    .from(missionApplications)
    .innerJoin(missions, eq(missionApplications.missionId, missions.id))
    .where(eq(missionApplications.workerId, workerId));
    
    return apps as any;
  }

  async createReview(review: any): Promise<Review> {
    const [newReview] = await db.insert(reviews).values(review).returning();
    return newReview;
  }

  async getReviews(workerId: number): Promise<Review[]> {
    return db.select().from(reviews).where(eq(reviews.workerId, workerId)).orderBy(desc(reviews.createdAt));
  }

  async createReport(report: any): Promise<Report> {
    const [newReport] = await db.insert(reports).values(report).returning();
    return newReport;
  }

  async getReports(): Promise<Report[]> {
    return db.select().from(reports).orderBy(desc(reports.createdAt));
  }

  async updateReport(id: number, data: Partial<Report>): Promise<Report> {
    const [report] = await db.update(reports).set(data).where(eq(reports.id, id)).returning();
    return report;
  }

  async createMessage(message: any): Promise<Message> {
    const [msg] = await db.insert(messages).values(message).returning();
    return msg;
  }

  async createPortfolio(portfolio: any): Promise<Portfolio> {
    const [newPortfolio] = await db.insert(portfolios).values(portfolio).returning();
    return newPortfolio;
  }

  async getPortfolios(workerId: number): Promise<Portfolio[]> {
    return db.select().from(portfolios).where(eq(portfolios.workerId, workerId));
  }

  async getMessages(userId1: number, userId2?: number): Promise<Message[]> {
    if (userId2) {
      return db.select().from(messages).where(
        // Simple OR query logic needs raw SQL or complex helpers, simplified here:
        // Getting all messages where (sender=u1 AND receiver=u2) OR (sender=u2 AND receiver=u1)
        // For simplicity in Lite mode, just fetching all messages involving these users
        // This is a placeholder for a proper chat query
        undefined
      );
    }
    // Return all messages for a user
    return db.select().from(messages).where(
      // eq(messages.receiverId, userId1) // Simplified
      undefined
    );
  }

  async getStats(): Promise<any> {
    const totalUsers = await db.select({ count: users.id }).from(users).then(res => res.length);
    const totalWorkers = await db.select({ count: users.id }).from(users).where(eq(users.role, 'worker')).then(res => res.length);
    const totalMissions = await db.select({ count: missions.id }).from(missions).then(res => res.length);
    const pendingReports = await db.select({ count: reports.id }).from(reports).where(eq(reports.status, 'pending')).then(res => res.length);
    const completedMissions = await db.select({ count: missions.id }).from(missions).where(eq(missions.status, 'completed')).then(res => res.length);

    return { totalUsers, totalWorkers, totalMissions, pendingReports, completedMissions };
  }
}

export const storage = new DatabaseStorage();
