
import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { insertUserSchema } from "@shared/schema";
import { setupAuth } from "./auth";
import { z } from "zod";
import multer from "multer";
import path from "path";
import express from "express";

const upload = multer({ dest: "uploads/" });

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  const { hashPassword } = setupAuth(app);

  // Serve uploaded files
  app.use("/uploads", express.static("uploads"));

  // Auth Routes
  app.post(api.auth.register.path, async (req, res, next) => {
    try {
      if (await storage.getUserByEmail(req.body.email)) {
        return res.status(400).json({ message: "Email already exists" });
      }
      const hashedPassword = await hashPassword(req.body.password);
      const user = await storage.createUser({ ...req.body, password: hashedPassword });
      req.login(user, (err) => {
        if (err) return next(err);
        res.status(201).json(user);
      });
    } catch (err) {
      next(err);
    }
  });

  app.post(api.auth.login.path, (req, res, next) => {
    const nextFunc = (err: any) => {
        if (err) return next(err);
        // Custom error handling for failed auth to return JSON
        // Passport default behavior can be tricky with JSON APIs
    }
    // We use passport.authenticate middleware in a custom wrapper or just the standard way
    // But since the frontend expects JSON, let's wrap it
    import("passport").then(passport => {
        passport.default.authenticate("local", (err: any, user: any, info: any) => {
            if (err) return next(err);
            if (!user) return res.status(401).json({ message: "Invalid credentials" });
            req.login(user, (err) => {
                if (err) return next(err);
                res.status(200).json(user);
            });
        })(req, res, next);
    });
  });

  app.post(api.auth.logout.path, (req, res) => {
    req.logout(() => {
      res.status(200).send();
    });
  });

  app.get(api.auth.me.path, (req, res) => {
    if (req.isAuthenticated()) {
      res.json(req.user);
    } else {
      res.status(401).send();
    }
  });

  // Missions
  app.post(api.missions.create.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).send();
    if (req.user!.role !== "company") return res.status(403).json({ message: "Only companies can create missions" });
    
    try {
      const input = api.missions.create.input.parse(req.body);
      const mission = await storage.createMission({
          ...input,
          companyId: req.user!.id,
          city: req.user!.city,
          district: req.user!.district,
          pincode: req.user!.pincode
      });
      res.status(201).json(mission);
    } catch (err) {
      res.status(400).json({ message: "Validation failed" });
    }
  });

  app.get(api.missions.list.path, async (req, res) => {
      if (!req.isAuthenticated()) return res.status(401).send();
      const missions = await storage.getMissions();
      // Filter for workers if needed, but for now return all or filter in frontend
      // Requirements say: "Show only missions in the same: City, District, Pincode"
      if (req.user!.role === 'worker') {
          const filtered = missions.filter(m => 
              m.city === req.user!.city || 
              m.district === req.user!.district || 
              m.pincode === req.user!.pincode
          );
          return res.json(filtered);
      } else if (req.user!.role === 'company') {
          // Company sees their own missions
          return res.json(missions.filter(m => m.companyId === req.user!.id));
      }
      res.json(missions); // Admin sees all
  });

  app.get(api.missions.get.path, async (req, res) => {
      const mission = await storage.getMission(parseInt(req.params.id));
      if (!mission) return res.status(404).send();
      res.json(mission);
  });

  app.patch(api.missions.updateStatus.path, async (req, res) => {
      if (!req.isAuthenticated()) return res.status(401).send();
      const { status } = req.body;
      const mission = await storage.updateMissionStatus(parseInt(req.params.id), status);
      res.json(mission);
  });

  app.patch(api.missions.assign.path, async (req, res) => {
      if (!req.isAuthenticated() || req.user!.role !== 'company') return res.status(403).send();
      const mission = await storage.updateMissionWorker(parseInt(req.params.id), req.body.workerId);
      res.json(mission);
  });

  // File Upload
  app.post("/api/upload", upload.single("file"), (req, res) => {
    if (!req.file) return res.status(400).send("No file uploaded");
    res.json({ url: `/uploads/${req.file.filename}` });
  });

  // Worker Features
  app.post(api.worker.portfolio.create.path, async (req, res) => {
      if (!req.isAuthenticated() || req.user!.role !== 'worker') return res.status(403).send();
      const input = api.worker.portfolio.create.input.parse(req.body);
      const item = await storage.createPortfolioItem({ ...input, workerId: req.user!.id });
      res.status(201).json(item);
  });

  app.get(api.worker.portfolio.list.path, async (req, res) => {
      const items = await storage.getPortfolio(parseInt(req.params.id));
      res.json(items);
  });

  // Reports
  app.post(api.reports.create.path, async (req, res) => {
      if (!req.isAuthenticated()) return res.status(401).send();
      const input = api.reports.create.input.parse(req.body);
      const report = await storage.createReport({ ...input, reporterId: req.user!.id, status: 'pending' });
      res.status(201).json(report);
  });

  app.get(api.reports.list.path, async (req, res) => {
      if (!req.isAuthenticated() || req.user!.role !== 'admin') return res.status(403).send();
      const reports = await storage.getReports();
      res.json(reports);
  });

  // Users (Admin)
  app.get(api.users.list.path, async (req, res) => {
      if (!req.isAuthenticated() || req.user!.role !== 'admin') return res.status(403).send();
      const users = await storage.getAllUsers();
      res.json(users);
  });

  app.patch(api.users.toggleBan.path, async (req, res) => {
      if (!req.isAuthenticated() || req.user!.role !== 'admin') return res.status(403).send();
      const user = await storage.updateUserBanStatus(parseInt(req.params.id), req.body.isBanned);
      res.json(user);
  });

  return httpServer;
}
