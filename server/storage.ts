
import { users, missions, workerReviews, portfolioItems, messages, reports, type User, type InsertUser, type Mission, type InsertMission, type Review, type PortfolioItem, type Message, type Report } from "@shared/schema";
import { db } from "./db";
import { eq, and, or, desc } from "drizzle-orm";

export interface IStorage {
  // Users
  getUser(id: number): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUserBanStatus(id: number, isBanned: boolean): Promise<User>;
  getAllUsers(): Promise<User[]>;

  // Missions
  createMission(mission: InsertMission & { companyId: number, city: string, district: string, pincode: string }): Promise<Mission>;
  getMissions(): Promise<Mission[]>;
  getMission(id: number): Promise<Mission | undefined>;
  updateMissionStatus(id: number, status: string): Promise<Mission>;
  updateMissionWorker(id: number, workerId: number): Promise<Mission>;
  
  // Worker features
  createPortfolioItem(item: PortfolioItem): Promise<PortfolioItem>;
  getPortfolio(workerId: number): Promise<PortfolioItem[]>;
  createReview(review: Review): Promise<Review>;
  getWorkerReviews(workerId: number): Promise<Review[]>;

  // Reports & Messages
  createReport(report: Report): Promise<Report>;
  getReports(): Promise<Report[]>;
  createMessage(message: Message): Promise<Message>;
  getMessages(userId: number): Promise<Message[]>;
}

export class DatabaseStorage implements IStorage {
  // Users
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async updateUserBanStatus(id: number, isBanned: boolean): Promise<User> {
      const [user] = await db.update(users).set({ isBanned }).where(eq(users.id, id)).returning();
      return user;
  }

  async getAllUsers(): Promise<User[]> {
      return await db.select().from(users);
  }

  // Missions
  async createMission(mission: InsertMission & { companyId: number, city: string, district: string, pincode: string }): Promise<Mission> {
    const [newMission] = await db.insert(missions).values(mission).returning();
    return newMission;
  }

  async getMissions(): Promise<Mission[]> {
    return await db.select().from(missions).orderBy(desc(missions.createdAt));
  }

  async getMission(id: number): Promise<Mission | undefined> {
    const [mission] = await db.select().from(missions).where(eq(missions.id, id));
    return mission;
  }

  async updateMissionStatus(id: number, status: string): Promise<Mission> {
    const [mission] = await db.update(missions).set({ status: status as any }).where(eq(missions.id, id)).returning();
    return mission;
  }

  async updateMissionWorker(id: number, workerId: number): Promise<Mission> {
    const [mission] = await db.update(missions).set({ workerId }).where(eq(missions.id, id)).returning();
    return mission;
  }

  // Worker
  async createPortfolioItem(item: PortfolioItem): Promise<PortfolioItem> {
      const [newItem] = await db.insert(portfolioItems).values(item).returning();
      return newItem;
  }

  async getPortfolio(workerId: number): Promise<PortfolioItem[]> {
      return await db.select().from(portfolioItems).where(eq(portfolioItems.workerId, workerId));
  }

  async createReview(review: Review): Promise<Review> {
      const [newReview] = await db.insert(workerReviews).values(review).returning();
      return newReview;
  }

  async getWorkerReviews(workerId: number): Promise<Review[]> {
      return await db.select().from(workerReviews).where(eq(workerReviews.workerId, workerId));
  }

  // Reports & Messages
  async createReport(report: Report): Promise<Report> {
      const [newReport] = await db.insert(reports).values(report).returning();
      return newReport;
  }

  async getReports(): Promise<Report[]> {
      return await db.select().from(reports).orderBy(desc(reports.createdAt));
  }

  async createMessage(message: Message): Promise<Message> {
      const [newMessage] = await db.insert(messages).values(message).returning();
      return newMessage;
  }

  async getMessages(userId: number): Promise<Message[]> {
      return await db.select().from(messages).where(
          or(eq(messages.senderId, userId), eq(messages.receiverId, userId))
      ).orderBy(desc(messages.createdAt));
  }
}

export const storage = new DatabaseStorage();
