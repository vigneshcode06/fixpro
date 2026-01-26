import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import bcrypt from "bcryptjs";
import session from "express-session";
import express from "express";
import { 
  insertUserSchema, 
  insertMissionSchema, 
  insertRatingSchema,
  insertPortfolioSchema,
  insertMessageSchema,
  insertReportSchema,
  insertMissionRequestSchema,
  loginSchema,
  signupSchema,
  type User
} from "@shared/schema";
import { z } from "zod";
import multer from "multer";
import path from "path";
import fs from "fs";
import { broadcastNewMessage, broadcastMissionUpdate } from "./websocket";

declare module "express-session" {
  interface SessionData {
    userId?: string;
  }
}

const uploadDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const multerStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});

const upload = multer({ 
  storage: multerStorage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    if (extname && mimetype) {
      return cb(null, true);
    }
    cb(new Error("Only image files are allowed"));
  }
});

async function requireAuth(req: Request, res: Response, next: NextFunction) {
  if (!req.session.userId) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  const user = await storage.getUser(req.session.userId);
  if (!user) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  if (user.status !== "active") {
    return res.status(403).json({ message: "Account is " + user.status });
  }
  (req as any).user = user;
  next();
}

function requireRole(...roles: string[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    const user = (req as any).user as User;
    if (!roles.includes(user.role)) {
      return res.status(403).json({ message: "Forbidden" });
    }
    next();
  };
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  app.use("/uploads", (req, res, next) => {
    res.setHeader("Access-Control-Allow-Origin", "*");
    next();
  }, express.static(uploadDir));

  app.post("/api/upload", upload.array("images", 10), (req: Request, res: Response) => {
    const files = req.files as Express.Multer.File[];
    if (!files || files.length === 0) {
      return res.status(400).json({ message: "No files uploaded" });
    }
    const urls = files.map(f => `/uploads/${f.filename}`);
    console.log("Successfully uploaded files:", urls);
    res.json({ urls });
  });

  app.post("/api/auth/signup", async (req: Request, res: Response) => {
    try {
      const result = signupSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ message: result.error.errors[0].message });
      }
      
      const { confirmPassword, ...userData } = result.data;
      
      const existingUser = await storage.getUserByEmail(userData.email);
      if (existingUser) {
        return res.status(400).json({ message: "Email already registered" });
      }
      
      const hashedPassword = await bcrypt.hash(userData.password, 10);
      
      const user = await storage.createUser({
        ...userData,
        password: hashedPassword,
      });
      
      req.session.userId = user.id;
      
      const { password: _, ...userWithoutPassword } = user;
      res.status(201).json({ user: userWithoutPassword });
    } catch (error) {
      console.error("Signup error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/auth/login", async (req: Request, res: Response) => {
    try {
      const result = loginSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ message: result.error.errors[0].message });
      }
      
      const { email, password } = result.data;
      
      const user = await storage.getUserByEmail(email);
      if (!user) {
        return res.status(401).json({ message: "Invalid email or password" });
      }
      
      const isValidPassword = await bcrypt.compare(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ message: "Invalid email or password" });
      }
      
      if (user.status !== "active") {
        return res.status(403).json({ message: "Account is " + user.status });
      }
      
      req.session.userId = user.id;
      
      const { password: _, ...userWithoutPassword } = user;
      res.json({ user: userWithoutPassword });
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/auth/logout", (req: Request, res: Response) => {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ message: "Could not log out" });
      }
      res.json({ message: "Logged out successfully" });
    });
  });

  app.get("/api/auth/me", async (req: Request, res: Response) => {
    if (!req.session.userId) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    
    const user = await storage.getUser(req.session.userId);
    if (!user) {
      return res.status(401).json({ message: "User not found" });
    }
    
    const { password: _, ...userWithoutPassword } = user;
    res.json({ user: userWithoutPassword });
  });

  app.get("/api/users", requireAuth, requireRole("admin"), async (req: Request, res: Response) => {
    const users = await storage.getAllUsers();
    const usersWithoutPasswords = users.map(({ password, ...user }) => user);
    res.json(usersWithoutPasswords);
  });

  app.get("/api/users/:id", requireAuth, async (req: Request, res: Response) => {
    const user = await storage.getUser(req.params.id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    const { password: _, ...userWithoutPassword } = user;
    res.json(userWithoutPassword);
  });

  app.patch("/api/users/:id", requireAuth, async (req: Request, res: Response) => {
    const currentUser = (req as any).user as User;
    const targetId = req.params.id;
    
    if (currentUser.id !== targetId && currentUser.role !== "admin") {
      return res.status(403).json({ message: "Forbidden" });
    }
    
    const allowedFields = ["fullName", "phone", "avatarUrl", "buildingStreet", "areaLocality", "city", "district", "state", "pincode"];
    const updates: any = {};
    
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }
    
    const user = await storage.updateUser(targetId, updates);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    
    const { password: _, ...userWithoutPassword } = user;
    res.json(userWithoutPassword);
  });

  app.patch("/api/users/:id/status", requireAuth, requireRole("admin"), async (req: Request, res: Response) => {
    const { status } = req.body;
    if (!["active", "banned", "suspended"].includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }
    
    const user = await storage.updateUser(req.params.id, { status });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    
    const { password: _, ...userWithoutPassword } = user;
    res.json(userWithoutPassword);
  });

  app.get("/api/missions", requireAuth, async (req: Request, res: Response) => {
    const user = (req as any).user as User;
    const { status, type } = req.query;
    
    let filters: any = {};
    
    if (user.role === "company") {
      filters.companyId = user.id;
    } else if (user.role === "worker" && type === "my") {
      filters.workerId = user.id;
    }
    
    if (status) {
      filters.status = status as string;
    }
    
    const missions = await storage.getMissions(filters);
    
    const enrichedMissions = await Promise.all(
      missions.map(async (mission) => {
        const company = mission.companyId ? await storage.getUser(mission.companyId) : null;
        const worker = mission.workerId ? await storage.getUser(mission.workerId) : null;
        const requests = await storage.getMissionRequests(mission.id);
        
        const requestsWithWorkers = await Promise.all(
          requests.filter(r => r.status === "pending").map(async (request) => {
            const reqWorker = await storage.getUser(request.workerId);
            return {
              ...request,
              worker: reqWorker ? {
                id: reqWorker.id,
                fullName: reqWorker.fullName,
                email: reqWorker.email,
                avatarUrl: reqWorker.avatarUrl,
                averageRating: reqWorker.averageRating,
                completedMissions: reqWorker.completedMissions,
              } : null,
            };
          })
        );
        
        return {
          ...mission,
          company: company ? { 
            id: company.id, 
            fullName: company.fullName, 
            email: company.email,
            phone: company.phone,
          } : null,
          worker: worker ? { 
            id: worker.id, 
            fullName: worker.fullName, 
            email: worker.email,
            phone: worker.phone,
            avatarUrl: worker.avatarUrl,
            averageRating: worker.averageRating,
            totalRatings: worker.totalRatings,
            completedMissions: worker.completedMissions,
          } : null,
          requests: requestsWithWorkers,
        };
      })
    );
    
    res.json(enrichedMissions);
  });

  app.get("/api/missions/available", requireAuth, requireRole("worker"), async (req: Request, res: Response) => {
    const user = (req as any).user as User;
    const missions = await storage.getAvailableMissions();
    const requests = await storage.getMissionRequestsByWorker(user.id);
    const requestedMissionIds = new Set(requests.map(r => r.missionId));

    // Only show missions that haven't been requested by this worker yet
    const filteredMissions = missions.filter(m => !requestedMissionIds.has(m.id));

    const enrichedMissions = await Promise.all(
      filteredMissions.map(async (mission) => {
        const company = await storage.getUser(mission.companyId);
        return {
          ...mission,
          company: company ? {
            id: company.id,
            fullName: company.fullName,
            email: company.email,
            phone: company.phone,
          } : null,
        };
      })
    );

    res.json(enrichedMissions);
  });

  app.get("/api/missions/worker", requireAuth, requireRole("worker"), async (req: Request, res: Response) => {
    const user = (req as any).user as User;
    
    // Get missions where worker is explicitly assigned
    const assignedMissions = await storage.getMissions({ workerId: user.id });
    
    // Also get missions where worker has an active request (even if not yet approved)
    const requests = await storage.getMissionRequestsByWorker(user.id);
    const requestedMissionIds = requests.map(r => r.missionId);
    
    const requestedMissions = await Promise.all(
      requestedMissionIds.map(id => storage.getMission(id))
    );
    
    // Combine and remove duplicates/nulls
    const allMissions = [...assignedMissions];
    for (const m of requestedMissions) {
      if (m && !allMissions.find(am => am.id === m.id)) {
        allMissions.push(m);
      }
    }

    const enrichedMissions = await Promise.all(
      allMissions.sort((a, b) => 
        new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime()
      ).map(async (mission) => {
        const company = await storage.getUser(mission.companyId);
        return {
          ...mission,
          company: company ? {
            id: company.id,
            fullName: company.fullName,
            email: company.email,
            phone: company.phone,
          } : null,
        };
      })
    );

    res.json(enrichedMissions);
  });

  app.get("/api/missions/:id", requireAuth, async (req: Request, res: Response) => {
    const mission = await storage.getMission(req.params.id);
    if (!mission) {
      return res.status(404).json({ message: "Mission not found" });
    }
    
    const company = await storage.getUser(mission.companyId);
    const worker = mission.workerId ? await storage.getUser(mission.workerId) : null;
    const requests = await storage.getMissionRequests(mission.id);
    const rating = await storage.getRatingByMission(mission.id);
    
    const requestsWithWorkers = await Promise.all(
      requests.filter(r => r.status === "pending").map(async (request) => {
        const reqWorker = await storage.getUser(request.workerId);
        return {
          ...request,
          worker: reqWorker ? {
            id: reqWorker.id,
            fullName: reqWorker.fullName,
            email: reqWorker.email,
            phone: reqWorker.phone,
            avatarUrl: reqWorker.avatarUrl,
            averageRating: reqWorker.averageRating,
            totalRatings: reqWorker.totalRatings,
            completedMissions: reqWorker.completedMissions,
          } : null,
        };
      })
    );
    
    res.json({
      ...mission,
      company: company ? {
        id: company.id,
        fullName: company.fullName,
        email: company.email,
        phone: company.phone,
      } : null,
      worker: worker ? {
        id: worker.id,
        fullName: worker.fullName,
        email: worker.email,
        phone: worker.phone,
        avatarUrl: worker.avatarUrl,
        averageRating: worker.averageRating,
        totalRatings: worker.totalRatings,
        completedMissions: worker.completedMissions,
      } : null,
      requests: requestsWithWorkers,
      rating,
    });
  });

  app.post("/api/missions", requireAuth, requireRole("company"), async (req: Request, res: Response) => {
    try {
      const user = (req as any).user as User;
      const result = insertMissionSchema.safeParse({ ...req.body, companyId: user.id });
      
      if (!result.success) {
        return res.status(400).json({ message: result.error.errors[0].message });
      }
      
      const mission = await storage.createMission(result.data);
      res.status(201).json(mission);
    } catch (error) {
      console.error("Create mission error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.patch("/api/missions/:id", requireAuth, async (req: Request, res: Response) => {
    const user = (req as any).user as User;
    const mission = await storage.getMission(req.params.id);
    
    if (!mission) {
      return res.status(404).json({ message: "Mission not found" });
    }
    
    if (user.role !== "admin" && mission.companyId !== user.id) {
      return res.status(403).json({ message: "Forbidden" });
    }
    
    const allowedFields = ["title", "description", "machineType", "priority", "images", "buildingStreet", "areaLocality", "city", "district", "state", "pincode"];
    const updates: any = {};
    
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }
    
    const updated = await storage.updateMission(req.params.id, updates);
    res.json(updated);
  });

  app.delete("/api/missions/:id", requireAuth, async (req: Request, res: Response) => {
    const user = (req as any).user as User;
    const mission = await storage.getMission(req.params.id);
    
    if (!mission) {
      return res.status(404).json({ message: "Mission not found" });
    }
    
    if (user.role !== "admin" && mission.companyId !== user.id) {
      return res.status(403).json({ message: "Forbidden" });
    }
    
    await storage.deleteMission(req.params.id);
    res.json({ message: "Mission deleted" });
  });

  app.post("/api/missions/:id/request", requireAuth, requireRole("worker"), async (req: Request, res: Response) => {
    const user = (req as any).user as User;
    const mission = await storage.getMission(req.params.id);
    
    if (!mission) {
      return res.status(404).json({ message: "Mission not found" });
    }
    
    if (mission.status !== "pending") {
      return res.status(400).json({ message: "Mission is not available" });
    }
    
    const existingRequests = await storage.getMissionRequests(mission.id);
    const alreadyRequested = existingRequests.find(r => r.workerId === user.id);
    if (alreadyRequested) {
      return res.status(400).json({ message: "Already requested this mission" });
    }
    
    const request = await storage.createMissionRequest({
      missionId: mission.id,
      workerId: user.id,
    });
    
    await storage.updateMission(mission.id, { status: "worker_accepted" });
    
    await storage.createMissionUpdate({
      missionId: mission.id,
      userId: user.id,
      previousStatus: mission.status,
      newStatus: "worker_accepted",
      comment: "Worker requested to accept this mission",
    });
    
    res.status(201).json(request);
  });

  app.get("/api/missions/:id/requests", requireAuth, async (req: Request, res: Response) => {
    const user = (req as any).user as User;
    const mission = await storage.getMission(req.params.id);
    
    if (!mission) {
      return res.status(404).json({ message: "Mission not found" });
    }
    
    if (user.role !== "admin" && mission.companyId !== user.id) {
      return res.status(403).json({ message: "Forbidden" });
    }
    
    const requests = await storage.getMissionRequests(mission.id);
    
    const requestsWithWorkers = await Promise.all(
      requests.map(async (request) => {
        const worker = await storage.getUser(request.workerId);
        return {
          ...request,
          worker: worker ? { 
            id: worker.id, 
            fullName: worker.fullName, 
            email: worker.email,
            avatarUrl: worker.avatarUrl,
            averageRating: worker.averageRating,
            completedMissions: worker.completedMissions
          } : null,
        };
      })
    );
    
    res.json(requestsWithWorkers);
  });

  app.post("/api/mission-requests/:id/approve", requireAuth, requireRole("company"), async (req: Request, res: Response) => {
    const request = await storage.getMissionRequest(req.params.id);
    
    if (!request) {
      return res.status(404).json({ message: "Request not found" });
    }
    
    const mission = await storage.getMission(request.missionId);
    if (!mission) {
      return res.status(404).json({ message: "Mission not found" });
    }
    
    const user = (req as any).user as User;
    if (mission.companyId !== user.id) {
      return res.status(403).json({ message: "Forbidden" });
    }
    
    await storage.updateMissionRequest(request.id, "approved");
    
    const otherRequests = await storage.getMissionRequests(mission.id);
    for (const other of otherRequests) {
      if (other.id !== request.id) {
        await storage.updateMissionRequest(other.id, "rejected");
      }
    }
    
    await storage.updateMission(mission.id, { 
      status: "worker_approved", 
      workerId: request.workerId 
    });
    
    await storage.createMissionUpdate({
      missionId: mission.id,
      userId: user.id,
      previousStatus: mission.status,
      newStatus: "worker_approved",
      comment: "Company approved worker for this mission",
    });
    
    res.json({ message: "Worker approved" });
  });

  app.post("/api/mission-requests/:id/reject", requireAuth, requireRole("company"), async (req: Request, res: Response) => {
    const request = await storage.getMissionRequest(req.params.id);
    
    if (!request) {
      return res.status(404).json({ message: "Request not found" });
    }
    
    const mission = await storage.getMission(request.missionId);
    if (!mission) {
      return res.status(404).json({ message: "Mission not found" });
    }
    
    const user = (req as any).user as User;
    if (mission.companyId !== user.id) {
      return res.status(403).json({ message: "Forbidden" });
    }
    
    await storage.updateMissionRequest(request.id, "rejected");
    
    const remainingRequests = await storage.getMissionRequests(mission.id);
    const pendingRequests = remainingRequests.filter(r => r.status === "pending");
    
    if (pendingRequests.length === 0) {
      await storage.updateMission(mission.id, { status: "pending" });
    }
    
    res.json({ message: "Worker rejected" });
  });

  app.post("/api/missions/:id/start", requireAuth, requireRole("worker"), async (req: Request, res: Response) => {
    const user = (req as any).user as User;
    const mission = await storage.getMission(req.params.id);
    
    if (!mission) {
      return res.status(404).json({ message: "Mission not found" });
    }
    
    if (mission.workerId !== user.id) {
      return res.status(403).json({ message: "Forbidden" });
    }
    
    if (mission.status !== "worker_approved") {
      return res.status(400).json({ message: "Mission cannot be started" });
    }
    
    await storage.updateMission(mission.id, { status: "started" });
    
    await storage.createMissionUpdate({
      missionId: mission.id,
      userId: user.id,
      previousStatus: mission.status,
      newStatus: "started",
      comment: req.body.comment || "Work has begun",
    });
    
    res.json({ message: "Mission started" });
  });

  app.post("/api/missions/:id/complete", requireAuth, async (req: Request, res: Response) => {
    try {
      const user = (req as any).user as User;
      const mission = await storage.getMission(req.params.id);
      
      if (!mission) {
        return res.status(404).json({ message: "Mission not found" });
      }
      
      // Both assigned worker and company owner can mark as complete
      if (mission.workerId !== user.id && mission.companyId !== user.id && user.role !== "admin") {
        return res.status(403).json({ message: "Forbidden" });
      }
      
      if (mission.status !== "started") {
        return res.status(400).json({ message: "Mission cannot be completed" });
      }
      
      await storage.updateMission(mission.id, { status: "completed" });
      
      await storage.createMissionUpdate({
        missionId: mission.id,
        userId: user.id,
        previousStatus: mission.status,
        newStatus: "completed",
        comment: req.body.comment || "Work completed",
      });
      
      await storage.updateUser(mission.workerId!, { 
        completedMissions: (user.completedMissions || 0) + 1 
      });
      
      res.json({ message: "Mission completed" });
    } catch (error) {
      console.error("Complete mission error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/missions/:id/updates", requireAuth, async (req: Request, res: Response) => {
    const updates = await storage.getMissionUpdates(req.params.id);
    res.json(updates);
  });

  app.get("/api/workers/:id", requireAuth, async (req: Request, res: Response) => {
    const user = await storage.getUser(req.params.id);
    if (!user || user.role !== "worker") {
      return res.status(404).json({ message: "Worker not found" });
    }
    const { password: _, ...userWithoutPassword } = user;
    res.json(userWithoutPassword);
  });

  app.get("/api/workers/:id/ratings", requireAuth, async (req: Request, res: Response) => {
    const ratings = await storage.getRatings(req.params.id);
    
    const ratingsWithCompanies = await Promise.all(
      ratings.map(async (rating) => {
        const company = await storage.getUser(rating.companyId);
        return {
          ...rating,
          companyName: company?.fullName || "Unknown",
        };
      })
    );
    
    res.json(ratingsWithCompanies);
  });

  app.post("/api/missions/:id/rate", requireAuth, requireRole("company"), async (req: Request, res: Response) => {
    const user = (req as any).user as User;
    const mission = await storage.getMission(req.params.id);
    
    if (!mission) {
      return res.status(404).json({ message: "Mission not found" });
    }
    
    if (mission.companyId !== user.id) {
      return res.status(403).json({ message: "Forbidden" });
    }
    
    if (mission.status !== "completed") {
      return res.status(400).json({ message: "Mission is not completed" });
    }
    
    if (!mission.workerId) {
      return res.status(400).json({ message: "No worker assigned" });
    }
    
    const existingRating = await storage.getRatingByMission(mission.id);
    if (existingRating) {
      return res.status(400).json({ message: "Already rated" });
    }
    
    const result = insertRatingSchema.safeParse({
      missionId: mission.id,
      workerId: mission.workerId,
      companyId: user.id,
      rating: req.body.rating,
      comment: req.body.comment,
    });
    
    if (!result.success) {
      return res.status(400).json({ message: result.error.errors[0].message });
    }
    
    const rating = await storage.createRating(result.data);
    res.status(201).json(rating);
  });

  app.get("/api/workers/:id/portfolio", requireAuth, async (req: Request, res: Response) => {
    const portfolio = await storage.getPortfolio(req.params.id);
    res.json(portfolio);
  });

  app.get("/api/portfolio", requireAuth, async (req: Request, res: Response) => {
    const user = (req as any).user as User;
    if (user.role === "worker") {
      const items = await storage.getPortfolio(user.id);
      return res.json(items);
    }
    const items = await storage.getAllPortfolios();
    res.json(items);
  });

  app.post("/api/portfolio", requireAuth, requireRole("worker"), async (req: Request, res: Response) => {
    const user = (req as any).user as User;
    
    const result = insertPortfolioSchema.safeParse({
      ...req.body,
      workerId: user.id,
    });
    
    if (!result.success) {
      return res.status(400).json({ message: result.error.errors[0].message });
    }
    
    const item = await storage.createPortfolioItem(result.data);
    res.status(201).json(item);
  });

  app.patch("/api/portfolio/:id", requireAuth, requireRole("worker"), async (req: Request, res: Response) => {
    const user = (req as any).user as User;
    const items = await storage.getPortfolio(user.id);
    const targetItem = items.find(p => p.id === req.params.id);
    
    if (!targetItem) {
      return res.status(404).json({ message: "Portfolio item not found" });
    }
    
    const updated = await storage.updatePortfolioItem(req.params.id, req.body);
    res.json(updated);
  });

  app.delete("/api/portfolio/:id", requireAuth, requireRole("worker"), async (req: Request, res: Response) => {
    const user = (req as any).user as User;
    const items = await storage.getPortfolio(user.id);
    const item = items.find(i => i.id === req.params.id);
    
    if (!item) {
      return res.status(404).json({ message: "Portfolio item not found" });
    }
    
    await storage.deletePortfolioItem(req.params.id);
    res.json({ message: "Portfolio item deleted" });
  });

  app.post("/api/messages/mark-read/:senderId", requireAuth, async (req: Request, res: Response) => {
    const user = (req as any).user as User;
    await storage.markMessagesAsRead(req.params.senderId, user.id);
    res.json({ success: true });
  });

  app.get("/api/messages/unread-count", requireAuth, async (req: Request, res: Response) => {
    const user = (req as any).user as User;
    const count = await storage.getUnreadCount(user.id);
    res.json(count);
  });

  app.delete("/api/missions/:id", requireAuth, requireRole("company"), async (req: Request, res: Response) => {
    try {
      const user = (req as any).user as User;
      const mission = await storage.getMission(req.params.id);
      
      if (!mission) {
        return res.status(404).json({ message: "Mission not found" });
      }
      
      if (mission.companyId !== user.id && user.role !== "admin") {
        return res.status(403).json({ message: "Forbidden" });
      }
      
      if (mission.status !== "pending") {
        return res.status(400).json({ message: "Only pending missions can be deleted" });
      }
      
      await storage.deleteMission(mission.id);
      res.sendStatus(204);
    } catch (error) {
      console.error("Delete mission error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/messages", requireAuth, async (req: Request, res: Response) => {
    const user = (req as any).user as User;
    const messages = await storage.getMessages(user.id);
    
    const conversationMap = new Map<string, any>();
    
    for (const msg of messages) {
      const otherUserId = msg.senderId === user.id ? msg.receiverId : msg.senderId;
      
      if (!conversationMap.has(otherUserId)) {
        const otherUser = await storage.getUser(otherUserId);
        conversationMap.set(otherUserId, {
          userId: otherUserId,
          userName: otherUser?.fullName || "Unknown",
          userAvatar: otherUser?.avatarUrl,
          lastMessage: msg.content,
          lastMessageTime: msg.createdAt,
          unreadCount: 0,
        });
      }
      
      if (msg.receiverId === user.id && !msg.isRead) {
        const conv = conversationMap.get(otherUserId)!;
        conv.unreadCount++;
      }
    }
    
    res.json(Array.from(conversationMap.values()));
  });

  app.get("/api/messages/:userId", requireAuth, async (req: Request, res: Response) => {
    const user = (req as any).user as User;
    const messages = await storage.getConversation(user.id, req.params.userId);
    
    await storage.markMessagesAsRead(req.params.userId, user.id);
    
    res.json(messages);
  });

  app.post("/api/messages", requireAuth, async (req: Request, res: Response) => {
    const user = (req as any).user as User;
    
    const result = insertMessageSchema.safeParse({
      ...req.body,
      senderId: user.id,
    });
    
    if (!result.success) {
      return res.status(400).json({ message: result.error.errors[0].message });
    }
    
    const message = await storage.createMessage(result.data);
    broadcastNewMessage(user.id, result.data.receiverId, message);
    res.status(201).json(message);
  });

  app.get("/api/messages/unread/count", requireAuth, async (req: Request, res: Response) => {
    const user = (req as any).user as User;
    const count = await storage.getUnreadCount(user.id);
    res.json({ count });
  });

  app.patch("/api/portfolio/:id", requireAuth, requireRole("worker"), async (req: Request, res: Response) => {
    const user = (req as any).user as User;
    const items = await storage.getPortfolio(user.id);
    const targetItem = items.find(p => p.id === req.params.id);
    
    if (!targetItem) {
      return res.status(404).json({ message: "Portfolio item not found" });
    }
    
    const updated = await storage.updatePortfolioItem(req.params.id, req.body);
    res.json(updated);
  });

  app.get("/api/reports", requireAuth, requireRole("admin"), async (req: Request, res: Response) => {
    const reports = await storage.getReports();
    
    const reportsWithUsers = await Promise.all(
      reports.map(async (report) => {
        const reporter = await storage.getUser(report.reporterId);
        const reported = await storage.getUser(report.reportedUserId);
        return {
          ...report,
          reporterName: reporter?.fullName || "Unknown",
          reportedName: reported?.fullName || "Unknown",
        };
      })
    );
    
    res.json(reportsWithUsers);
  });

  app.post("/api/reports", requireAuth, async (req: Request, res: Response) => {
    const user = (req as any).user as User;
    
    const result = insertReportSchema.safeParse({
      ...req.body,
      reporterId: user.id,
    });
    
    if (!result.success) {
      return res.status(400).json({ message: result.error.errors[0].message });
    }
    
    const report = await storage.createReport(result.data);
    res.status(201).json(report);
  });

  app.patch("/api/reports/:id", requireAuth, requireRole("admin"), async (req: Request, res: Response) => {
    const { status, adminNotes } = req.body;
    
    const updates: any = {};
    if (status) updates.status = status;
    if (adminNotes !== undefined) updates.adminNotes = adminNotes;
    if (status === "resolved") updates.resolvedAt = new Date();
    
    const report = await storage.updateReport(req.params.id, updates);
    
    if (!report) {
      return res.status(404).json({ message: "Report not found" });
    }
    
    res.json(report);
  });

  app.get("/api/admin/stats", requireAuth, requireRole("admin"), async (req: Request, res: Response) => {
    const users = await storage.getAllUsers();
    const missions = await storage.getMissions({});
    const reports = await storage.getReports();
    
    res.json({
      totalUsers: users.length,
      totalCompanies: users.filter(u => u.role === "company").length,
      totalWorkers: users.filter(u => u.role === "worker").length,
      totalMissions: missions.length,
      pendingMissions: missions.filter(m => m.status === "pending").length,
      completedMissions: missions.filter(m => m.status === "completed").length,
      pendingReports: reports.filter(r => r.status === "pending").length,
      resolvedReports: reports.filter(r => r.status === "resolved").length,
    });
  });

  app.get("/api/admin/missions", requireAuth, requireRole("admin"), async (req: Request, res: Response) => {
    const missions = await storage.getMissions({});
    
    const missionsWithUsers = await Promise.all(
      missions.map(async (mission) => {
        const company = await storage.getUser(mission.companyId);
        const worker = mission.workerId ? await storage.getUser(mission.workerId) : null;
        return {
          ...mission,
          companyName: company?.fullName || "Unknown",
          workerName: worker?.fullName || null,
        };
      })
    );
    
    res.json(missionsWithUsers);
  });

  return httpServer;
}
