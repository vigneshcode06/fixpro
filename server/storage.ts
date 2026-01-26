import { 
  type User, type InsertUser,
  type Mission, type InsertMission,
  type MissionUpdate, type InsertMissionUpdate,
  type Rating, type InsertRating,
  type Portfolio, type InsertPortfolio,
  type Message, type InsertMessage,
  type Report, type InsertReport,
  type MissionRequest, type InsertMissionRequest,
  type MissionStatusType
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<User>): Promise<User | undefined>;
  getAllUsers(): Promise<User[]>;
  deleteUser(id: string): Promise<boolean>;
  
  getMission(id: string): Promise<Mission | undefined>;
  getMissions(filters?: { companyId?: string; workerId?: string; status?: string }): Promise<Mission[]>;
  getAvailableMissions(): Promise<Mission[]>;
  createMission(mission: InsertMission): Promise<Mission>;
  updateMission(id: string, updates: Partial<Mission>): Promise<Mission | undefined>;
  deleteMission(id: string): Promise<boolean>;
  
  getMissionUpdates(missionId: string): Promise<MissionUpdate[]>;
  createMissionUpdate(update: InsertMissionUpdate): Promise<MissionUpdate>;
  
  getRatings(workerId: string): Promise<Rating[]>;
  createRating(rating: InsertRating): Promise<Rating>;
  getRatingByMission(missionId: string): Promise<Rating | undefined>;
  
  getPortfolio(workerId: string): Promise<Portfolio[]>;
  createPortfolioItem(item: InsertPortfolio): Promise<Portfolio>;
  updatePortfolioItem(id: string, updates: Partial<Portfolio>): Promise<Portfolio | undefined>;
  deletePortfolioItem(id: string): Promise<boolean>;
  
  getMessages(userId: string): Promise<Message[]>;
  getConversation(userId1: string, userId2: string): Promise<Message[]>;
  createMessage(message: InsertMessage): Promise<Message>;
  markMessagesAsRead(senderId: string, receiverId: string): Promise<void>;
  getUnreadCount(userId: string): Promise<number>;
  
  getReports(): Promise<Report[]>;
  getReport(id: string): Promise<Report | undefined>;
  createReport(report: InsertReport): Promise<Report>;
  updateReport(id: string, updates: Partial<Report>): Promise<Report | undefined>;
  
  getMissionRequests(missionId: string): Promise<MissionRequest[]>;
  getMissionRequestsByWorker(workerId: string): Promise<MissionRequest[]>;
  createMissionRequest(request: InsertMissionRequest): Promise<MissionRequest>;
  updateMissionRequest(id: string, status: string): Promise<MissionRequest | undefined>;
  getMissionRequest(id: string): Promise<MissionRequest | undefined>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private missions: Map<string, Mission>;
  private missionUpdates: Map<string, MissionUpdate>;
  private ratings: Map<string, Rating>;
  private portfolio: Map<string, Portfolio>;
  private messages: Map<string, Message>;
  private reports: Map<string, Report>;
  private missionRequests: Map<string, MissionRequest>;

  constructor() {
    this.users = new Map();
    this.missions = new Map();
    this.missionUpdates = new Map();
    this.ratings = new Map();
    this.portfolio = new Map();
    this.messages = new Map();
    this.reports = new Map();
    this.missionRequests = new Map();
    
    this.seedAdminUser();
    this.seedDummyUsers();
  }

  private async seedDummyUsers() {
    const bcrypt = await import("bcryptjs");
    const hashedPassword = await bcrypt.hash("password123", 10);
    
    const worker: User = {
      id: "worker-001",
      email: "worker@test.com",
      password: hashedPassword,
      fullName: "Test Worker",
      phone: "1234567890",
      role: "worker",
      status: "active",
      buildingStreet: "123 Worker St",
      areaLocality: "Worker Area",
      city: "Mumbai",
      district: "Mumbai",
      state: "Maharashtra",
      pincode: "400001",
      avatarUrl: null,
      averageRating: 0,
      totalRatings: 0,
      completedMissions: 0,
      createdAt: new Date(),
    };

    const company: User = {
      id: "company-001",
      email: "company@test.com",
      password: hashedPassword,
      fullName: "Test Company",
      phone: "0987654321",
      role: "company",
      status: "active",
      buildingStreet: "456 Company Ave",
      areaLocality: "Company Hub",
      city: "Mumbai",
      district: "Mumbai",
      state: "Maharashtra",
      pincode: "400001",
      avatarUrl: null,
      averageRating: 0,
      totalRatings: 0,
      completedMissions: 0,
      createdAt: new Date(),
    };

    this.users.set(worker.id, worker);
    this.users.set(company.id, company);
  }

  private async seedAdminUser() {
    const bcrypt = await import("bcryptjs");
    const hashedPassword = await bcrypt.hash("admin123", 10);
    const adminUser: User = {
      id: "admin-001",
      email: "admin@missionfix.com",
      password: hashedPassword,
      fullName: "System Admin",
      phone: "0000000000",
      role: "admin",
      status: "active",
      buildingStreet: "Admin Office",
      areaLocality: "Central",
      city: "Mumbai",
      district: "Mumbai",
      state: "Maharashtra",
      pincode: "400001",
      avatarUrl: null,
      averageRating: 0,
      totalRatings: 0,
      completedMissions: 0,
      createdAt: new Date(),
    };
    this.users.set(adminUser.id, adminUser);
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.email.toLowerCase() === email.toLowerCase()
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { 
      ...insertUser, 
      id,
      avatarUrl: insertUser.avatarUrl || null,
      averageRating: 0,
      totalRatings: 0,
      completedMissions: 0,
      createdAt: new Date(),
      status: (insertUser.status as any) || "active",
      role: insertUser.role as any,
    };
    this.users.set(id, user);
    return user;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    const updated = { ...user, ...updates };
    this.users.set(id, updated);
    return updated;
  }

  async getAllUsers(): Promise<User[]> {
    return Array.from(this.users.values());
  }

  async deleteUser(id: string): Promise<boolean> {
    return this.users.delete(id);
  }

  async getMission(id: string): Promise<Mission | undefined> {
    return this.missions.get(id);
  }

  async getMissions(filters?: { companyId?: string; workerId?: string; status?: string }): Promise<Mission[]> {
    let missions = Array.from(this.missions.values());
    
    if (filters?.companyId) {
      missions = missions.filter(m => m.companyId === filters.companyId);
    }
    if (filters?.workerId) {
      missions = missions.filter(m => m.workerId === filters.workerId);
    }
    if (filters?.status) {
      missions = missions.filter(m => m.status === filters.status);
    }
    
    return missions.sort((a, b) => 
      new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime()
    );
  }

  async getAvailableMissions(): Promise<Mission[]> {
    return Array.from(this.missions.values())
      .filter(m => m.status === "pending")
      .sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime());
  }

  async createMission(insertMission: InsertMission): Promise<Mission> {
    const id = randomUUID();
    const mission: Mission = {
      ...insertMission,
      id,
      status: "pending",
      workerId: null,
      priority: insertMission.priority as any,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.missions.set(id, mission);
    return mission;
  }

  async updateMission(id: string, updates: Partial<Mission>): Promise<Mission | undefined> {
    const mission = this.missions.get(id);
    if (!mission) return undefined;
    const updated = { ...mission, ...updates, updatedAt: new Date() };
    this.missions.set(id, updated);
    return updated;
  }

  async deleteMission(id: string): Promise<boolean> {
    return this.missions.delete(id);
  }

  async getMissionUpdates(missionId: string): Promise<MissionUpdate[]> {
    return Array.from(this.missionUpdates.values())
      .filter(u => u.missionId === missionId)
      .sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime());
  }

  async createMissionUpdate(insertUpdate: InsertMissionUpdate): Promise<MissionUpdate> {
    const id = randomUUID();
    const update: MissionUpdate = {
      ...insertUpdate,
      id,
      previousStatus: (insertUpdate.previousStatus as MissionStatusType) || null,
      comment: insertUpdate.comment || null,
      createdAt: new Date(),
      newStatus: insertUpdate.newStatus as MissionStatusType,
    };
    this.missionUpdates.set(id, update);
    return update;
  }

  async getRatings(workerId: string): Promise<Rating[]> {
    return Array.from(this.ratings.values())
      .filter(r => r.workerId === workerId)
      .sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime());
  }

  async createRating(insertRating: InsertRating): Promise<Rating> {
    const id = randomUUID();
    const rating: Rating = {
      ...insertRating,
      id,
      comment: insertRating.comment || null,
      createdAt: new Date(),
    };
    this.ratings.set(id, rating);
    
    const worker = await this.getUser(insertRating.workerId);
    if (worker) {
      const ratings = await this.getRatings(worker.id);
      const totalRatings = ratings.length;
      const avgRating = Math.round(ratings.reduce((sum, r) => sum + r.rating, 0) / totalRatings);
      await this.updateUser(worker.id, { averageRating: avgRating, totalRatings });
    }
    
    return rating;
  }

  async getRatingByMission(missionId: string): Promise<Rating | undefined> {
    return Array.from(this.ratings.values()).find(r => r.missionId === missionId);
  }

  async getPortfolio(workerId: string): Promise<Portfolio[]> {
    return Array.from(this.portfolio.values())
      .filter(p => p.workerId === workerId)
      .sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime());
  }

  async getAllPortfolios(): Promise<Portfolio[]> {
    return Array.from(this.portfolio.values())
      .sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime());
  }

  async createPortfolioItem(insertItem: InsertPortfolio): Promise<Portfolio> {
    const id = randomUUID();
    const item: Portfolio = {
      ...insertItem,
      id,
      description: insertItem.description || null,
      isApproved: true,
      createdAt: new Date(),
    };
    this.portfolio.set(id, item);
    return item;
  }

  async updatePortfolioItem(id: string, updates: Partial<Portfolio>): Promise<Portfolio | undefined> {
    const item = this.portfolio.get(id);
    if (!item) return undefined;
    const updated = { ...item, ...updates };
    this.portfolio.set(id, updated);
    return updated;
  }

  async deletePortfolioItem(id: string): Promise<boolean> {
    return this.portfolio.delete(id);
  }

  async getMessages(userId: string): Promise<Message[]> {
    return Array.from(this.messages.values())
      .filter(m => m.senderId === userId || m.receiverId === userId)
      .sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime());
  }

  async getConversation(userId1: string, userId2: string): Promise<Message[]> {
    return Array.from(this.messages.values())
      .filter(m => 
        (m.senderId === userId1 && m.receiverId === userId2) ||
        (m.senderId === userId2 && m.receiverId === userId1)
      )
      .sort((a, b) => new Date(a.createdAt!).getTime() - new Date(b.createdAt!).getTime());
  }

  async createMessage(insertMessage: InsertMessage): Promise<Message> {
    const id = randomUUID();
    const message: Message = {
      ...insertMessage,
      id,
      missionId: insertMessage.missionId || null,
      isRead: false,
      createdAt: new Date(),
    };
    this.messages.set(id, message);
    return message;
  }

  async markMessagesAsRead(senderId: string, receiverId: string): Promise<void> {
    Array.from(this.messages.values())
      .filter(m => m.senderId === senderId && m.receiverId === receiverId && !m.isRead)
      .forEach(m => {
        this.messages.set(m.id, { ...m, isRead: true });
      });
  }

  async getUnreadCount(userId: string): Promise<number> {
    return Array.from(this.messages.values())
      .filter(m => m.receiverId === userId && !m.isRead)
      .length;
  }

  async getReports(): Promise<Report[]> {
    return Array.from(this.reports.values())
      .sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime());
  }

  async getReport(id: string): Promise<Report | undefined> {
    return this.reports.get(id);
  }

  async createReport(insertReport: InsertReport): Promise<Report> {
    const id = randomUUID();
    const report: Report = {
      ...insertReport,
      id,
      status: "pending",
      adminNotes: null,
      evidenceUrl: insertReport.evidenceUrl || null,
      createdAt: new Date(),
      resolvedAt: null,
    };
    this.reports.set(id, report);
    return report;
  }

  async updateReport(id: string, updates: Partial<Report>): Promise<Report | undefined> {
    const report = this.reports.get(id);
    if (!report) return undefined;
    const updated = { ...report, ...updates };
    this.reports.set(id, updated);
    return updated;
  }

  async getMissionRequests(missionId: string): Promise<MissionRequest[]> {
    return Array.from(this.missionRequests.values())
      .filter(r => r.missionId === missionId)
      .sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime());
  }

  async getMissionRequestsByWorker(workerId: string): Promise<MissionRequest[]> {
    return Array.from(this.missionRequests.values())
      .filter(r => r.workerId === workerId)
      .sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime());
  }

  async createMissionRequest(insertRequest: InsertMissionRequest): Promise<MissionRequest> {
    const id = randomUUID();
    const request: MissionRequest = {
      ...insertRequest,
      id,
      status: "pending",
      createdAt: new Date(),
    };
    this.missionRequests.set(id, request);
    return request;
  }

  async updateMissionRequest(id: string, status: string): Promise<MissionRequest | undefined> {
    const request = this.missionRequests.get(id);
    if (!request) return undefined;
    const updated = { ...request, status };
    this.missionRequests.set(id, updated);
    return updated;
  }

  async getMissionRequest(id: string): Promise<MissionRequest | undefined> {
    return this.missionRequests.get(id);
  }
}

export const storage = new MemStorage();
