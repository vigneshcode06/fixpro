import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import session from "express-session";
import connectPgSimple from "connect-pg-simple";
import { pool } from "./db";

const PgSession = connectPgSimple(session);

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // Auth Setup
  app.use(session({
    store: new PgSession({ pool, createTableIfMissing: true }),
    secret: process.env.SESSION_SECRET || "secret",
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 30 * 24 * 60 * 60 * 1000 } // 30 days
  }));

  app.use(passport.initialize());
  app.use(passport.session());

  passport.use(new LocalStrategy(async (username, password, done) => {
    try {
      const user = await storage.getUserByUsername(username);
      if (!user || user.password !== password) { // Plain text for Lite mode/MVP as requested
        return done(null, false, { message: "Invalid credentials" });
      }
      return done(null, user);
    } catch (err) {
      return done(err);
    }
  }));

  passport.serializeUser((user: any, done) => done(null, user.id));
  passport.deserializeUser(async (id: number, done) => {
    try {
      const user = await storage.getUser(id);
      done(null, user);
    } catch (err) {
      done(err);
    }
  });

  // Auth Routes
  app.post(api.auth.register.path, async (req, res, next) => {
    try {
      const existing = await storage.getUserByUsername(req.body.username);
      if (existing) {
        return res.status(400).json({ message: "Username already exists" });
      }
      const user = await storage.createUser(req.body);
      req.login(user, (err) => {
        if (err) return next(err);
        res.status(201).json(user);
      });
    } catch (err) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post(api.auth.login.path, passport.authenticate("local"), (req, res) => {
    res.status(200).json(req.user);
  });

  app.post(api.auth.logout.path, (req, res) => {
    req.logout((err) => {
      if (err) return res.status(500).json({ message: "Logout failed" });
      res.status(200).send();
    });
  });

  app.get(api.auth.me.path, (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).send();
    res.json(req.user);
  });

  // Middleware to check auth
  const requireAuth = (req: any, res: any, next: any) => {
    if (!req.isAuthenticated()) return res.status(401).send();
    next();
  };

  app.get(api.missions.list.path, requireAuth, async (req, res) => {
    const missions = await storage.getMissions();
    res.json(missions);
  });

  app.post(api.missions.create.path, requireAuth, async (req, res) => {
    const user = req.user as any;
    const mission = await storage.createMission({ ...req.body, companyId: user.id });
    res.status(201).json(mission);
  });

  app.get(api.missions.get.path, requireAuth, async (req, res) => {
    const mission = await storage.getMission(Number(req.params.id));
    if (!mission) return res.status(404).send();
    res.json(mission);
  });
  
  app.patch(api.missions.update.path, requireAuth, async (req, res) => {
    const mission = await storage.updateMission(Number(req.params.id), req.body);
    res.json(mission);
  });

  app.post(api.missions.apply.path, requireAuth, async (req, res) => {
    const user = req.user as any;
    const existing = await storage.getApplication(Number(req.params.id), user.id);
    if (existing) return res.status(400).json({ message: "Already applied" });
    
    const app = await storage.createApplication(Number(req.params.id), user.id);
    res.status(201).json(app);
  });

  app.get(api.missions.applications.path, requireAuth, async (req, res) => {
    const apps = await storage.getApplications(Number(req.params.id));
    res.json(apps);
  });

  app.get("/api/my-applications", requireAuth, async (req, res) => {
    const user = req.user as any;
    if (user.role !== "worker") return res.status(403).send();
    
    const apps = await storage.getWorkerApplications(user.id);
    res.json(apps);
  });

  app.post(api.missions.approveWorker.path, requireAuth, async (req, res) => {
    const missionId = Number(req.params.id);
    const { workerId } = req.body;
    
    // Update mission with assigned worker
    await storage.updateMission(missionId, { workerId, status: "in_progress" });
    // Update application status
    const app = await storage.getApplication(missionId, workerId);
    if (app) await storage.updateApplication(app.id, "approved");
    
    const mission = await storage.getMission(missionId);
    res.json(mission);
  });

  app.patch("/api/users/:id", requireAuth, async (req, res) => {
    const userId = Number(req.params.id);
    const currentUser = req.user as any;
    
    if (currentUser.id !== userId && currentUser.role !== "admin") {
      return res.status(403).json({ message: "Forbidden" });
    }
    
    // Admin specific updates
    if (currentUser.role === "admin") {
      const { isBanned, password } = req.body;
      if (isBanned !== undefined) {
        const user = await storage.updateUser(userId, { isBanned });
        return res.json(user);
      }
      if (password !== undefined) {
        const user = await storage.updateUser(userId, { password });
        return res.json(user);
      }
    }
    
    const user = await storage.updateUser(userId, req.body);
    res.json(user);
  });

  app.delete("/api/missions/:id", requireAuth, async (req, res) => {
    const user = req.user as any;
    const mission = await storage.getMission(Number(req.params.id));
    
    if (!mission) return res.status(404).send();
    if (mission.companyId !== user.id && user.role !== "admin") {
      return res.status(403).send();
    }
    
    // We need to implement deleteMission in storage
    // For now, let's just mark it as deleted or actually delete it if supported
    // Since I'm in Build mode, I'll update storage.ts too
    await (storage as any).deleteMission(mission.id);
    res.status(204).send();
  });

  // Users & Reports
  app.get(api.users.list.path, requireAuth, async (req, res) => {
    const users = await storage.getAllUsers();
    res.json(users);
  });

  app.post(api.users.report.path, requireAuth, async (req, res) => {
    const user = req.user as any;
    const report = await storage.createReport({ ...req.body, reporterId: user.id });
    res.status(201).json(report);
  });

  // Reviews
  app.get("/api/reviews/:workerId", requireAuth, async (req, res) => {
    const reviews = await storage.getReviews(Number(req.params.workerId));
    res.json(reviews);
  });

  app.post(api.reviews.create.path, requireAuth, async (req, res) => {
    const user = req.user as any;
    if (user.role !== "company") {
      return res.status(403).json({ message: "Only companies can leave reviews" });
    }

    const { missionId, workerId } = req.body;
    const mission = await storage.getMission(missionId);
    
    if (!mission) {
      return res.status(404).json({ message: "Mission not found" });
    }

    if (mission.companyId !== user.id) {
      return res.status(403).json({ message: "You can only review workers for your own missions" });
    }

    // Check if worker was actually approved for this mission
    const application = await storage.getApplication(missionId, workerId);
    if (!application || application.status !== "approved") {
      return res.status(400).json({ message: "You can only review workers who have been approved for the mission" });
    }

    const review = await storage.createReview(req.body);
    // Update mission status to completed if not already
    if (mission.status !== "completed") {
      await storage.updateMission(mission.id, { status: "completed" });
      const worker = await storage.getUser(workerId);
      if (worker) {
        await storage.updateUser(worker.id, { completedMissions: (worker.completedMissions || 0) + 1 });
      }
    }
    res.status(201).json(review);
  });

  // Portfolios
  app.get("/api/portfolios/:workerId", requireAuth, async (req, res) => {
    const portfolios = await storage.getPortfolios(Number(req.params.workerId));
    res.json(portfolios);
  });

  app.post("/api/portfolios", requireAuth, async (req, res) => {
    const user = req.user as any;
    if (user.role !== "worker") return res.status(403).send();
    const portfolio = await storage.createPortfolio({ ...req.body, workerId: user.id });
    res.status(201).json(portfolio);
  });

  // Admin
  app.get(api.admin.stats.path, requireAuth, async (req, res) => {
    const user = req.user as any;
    if (user.role !== "admin") return res.status(403).send();
    const stats = await storage.getStats();
    res.json(stats);
  });

  app.get(api.admin.reports.path, requireAuth, async (req, res) => {
    const user = req.user as any;
    if (user.role !== "admin") return res.status(403).send();
    const reports = await storage.getReports();
    res.json(reports);
  });

  app.patch(api.admin.resolveReport.path, requireAuth, async (req, res) => {
    const user = req.user as any;
    if (user.role !== "admin") return res.status(403).send();
    const { action } = req.body;
    const report = await storage.updateReport(Number(req.params.id), { status: "resolved", adminAction: action });
    
    if (action === "ban") {
      await storage.updateUser(report.reportedUserId, { isBanned: true } as any);
    } else if (action === "suspend") {
      await storage.updateUser(report.reportedUserId, { isSuspended: true } as any);
    }
    
    res.json(report);
  });

  app.get(api.auth.me.path, (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).send();
    res.json(req.user);
  });

  // Seed Data
  if (process.env.NODE_ENV !== "production") {
    const users = await storage.getAllUsers();
    if (users.length === 0) {
      await storage.createUser({
        username: "admin@missionfix.com",
        password: "admin",
        role: "admin",
        name: "Admin User",
        phone: "1234567890",
        city: "San Francisco",
        pincode: "94105",
        building: "HQ",
        area: "Downtown",
        district: "SF",
        state: "CA"
      });
      console.log("Seeded admin user");

      await storage.createUser({
        username: "company@missionfix.com",
        password: "password",
        role: "company",
        name: "Acme Corp",
        phone: "0987654321",
        city: "San Francisco",
        pincode: "94105",
        building: "Building A",
        area: "Ind. Estate",
        district: "SF",
        state: "CA"
      });
      console.log("Seeded company user");

      await storage.createUser({
        username: "worker@missionfix.com",
        password: "password",
        role: "worker",
        name: "John Fixer",
        phone: "1122334455",
        city: "San Francisco",
        pincode: "94105",
        building: "Apt 1",
        area: "Downtown",
        district: "SF",
        state: "CA",
        experience: "5 years",
      } as any);
      console.log("Seeded worker user");
    }
  }

  return httpServer;
}
