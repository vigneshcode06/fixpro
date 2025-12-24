
import { users, missions, workerPortfolios, reports, messages, type User, type InsertUser, type Mission, type InsertMission, type Portfolio, type Report, type Message } from "@shared/schema";
import { db } from "./db";
import { eq, and } from "drizzle-orm";

export interface IStorage {
  // Users
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: number, updates: Partial<User>): Promise<User>;
  
  // Missions
  createMission(mission: InsertMission & { city: string, pincode: string }): Promise<Mission>;
  getMissions(filters?: { city?: string; pincode?: string; role?: string; userId?: number }): Promise<Mission[]>;
  getMission(id: number): Promise<Mission | undefined>;
  updateMissionStatus(id: number, status: string): Promise<Mission>;
  assignWorker(id: number, workerId: number): Promise<Mission>;
  
  // Portfolio
  createPortfolioItem(item: InsertPortfolio & { workerId: number }): Promise<Portfolio>;
  getPortfolio(workerId: number): Promise<Portfolio[]>;
  
  // Reports
  createReport(report: InsertReport & { reporterId: number }): Promise<Report>;
  getReports(): Promise<Report[]>;
  updateReportStatus(id: number, status: string): Promise<Report>;

  // Session Store
  sessionStore: any;
}

import session from "express-session";
import connectPg from "connect-pg-simple";
import { pool } from "./db";

const PostgresSessionStore = connectPg(session);

export class DatabaseStorage implements IStorage {
  sessionStore: any;

  constructor() {
    this.sessionStore = new PostgresSessionStore({
      pool,
      createTableIfMissing: true,
    });
  }

  // Users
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

  async updateUser(id: number, updates: Partial<User>): Promise<User> {
    const [user] = await db.update(users).set(updates).where(eq(users.id, id)).returning();
    return user;
  }

  // Missions
  async createMission(mission: InsertMission & { city: string, pincode: string }): Promise<Mission> {
    const [newMission] = await db.insert(missions).values(mission).returning();
    return newMission;
  }

  async getMissions(filters?: { city?: string; pincode?: string; role?: string; userId?: number }): Promise<Mission[]> {
    let query = db.select().from(missions);
    const conditions = [];

    if (filters) {
      if (filters.role === 'company' && filters.userId) {
        conditions.push(eq(missions.companyId, filters.userId));
      } else if (filters.role === 'worker') {
        // Workers see missions in their area OR assigned to them
        if (filters.city && filters.pincode) {
           // This logic implies showing open missions in area OR my missions. 
           // For simplicity, just filtering by area for now as per requirement "Show only missions in the same City/Pincode"
           // We might want to include assigned ones too.
           // conditions.push(or(and(eq(missions.city, filters.city), eq(missions.pincode, filters.pincode)), eq(missions.workerId, filters.userId)));
           // Let's stick to strict area filter for 'find work' + maybe a separate call for 'my jobs'
           conditions.push(and(eq(missions.city, filters.city), eq(missions.pincode, filters.pincode)));
        }
      }
    }
    
    if (conditions.length > 0) {
      return await db.select().from(missions).where(and(...conditions));
    }
    
    return await db.select().from(missions);
  }

  async getMission(id: number): Promise<Mission | undefined> {
    const [mission] = await db.select().from(missions).where(eq(missions.id, id));
    return mission;
  }

  async updateMissionStatus(id: number, status: string): Promise<Mission> {
    const [mission] = await db.update(missions).set({ status }).where(eq(missions.id, id)).returning();
    return mission;
  }

  async assignWorker(id: number, workerId: number): Promise<Mission> {
    const [mission] = await db.update(missions).set({ workerId, status: "Accepted" }).where(eq(missions.id, id)).returning();
    return mission;
  }

  // Portfolio
  async createPortfolioItem(item: InsertPortfolio & { workerId: number }): Promise<Portfolio> {
    const [portfolio] = await db.insert(workerPortfolios).values(item).returning();
    return portfolio;
  }

  async getPortfolio(workerId: number): Promise<Portfolio[]> {
    return await db.select().from(workerPortfolios).where(eq(workerPortfolios.workerId, workerId));
  }

  // Reports
  async createReport(report: InsertReport & { reporterId: number }): Promise<Report> {
    const [newReport] = await db.insert(reports).values(report).returning();
    return newReport;
  }

  async getReports(): Promise<Report[]> {
    return await db.select().from(reports);
  }

  async updateReportStatus(id: number, status: string): Promise<Report> {
    const [report] = await db.update(reports).set({ status }).where(eq(reports.id, id)).returning();
    return report;
  }
}

export const storage = new DatabaseStorage();
