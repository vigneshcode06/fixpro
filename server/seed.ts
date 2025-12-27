
import { storage } from "./storage";
import { hashPassword } from "./auth";
import { users, missions } from "@shared/schema";
import { db } from "./db";

async function seed() {
  console.log("Seeding database...");

  // clear existing data (optional, be careful in prod)
  // await db.delete(missions);
  // await db.delete(users);

  const adminEmail = "admin@missionfix.com";
  const existingAdmin = await storage.getUserByEmail(adminEmail);

  if (!existingAdmin) {
    const adminPassword = await hashPassword("admin123");
    await storage.createUser({
      email: adminEmail,
      password: adminPassword,
      role: "admin",
      fullName: "Super Admin",
      phone: "9999999999",
      building: "HQ",
      area: "Central",
      city: "Metropolis",
      district: "Central District",
      state: "State",
      pincode: "100001",
    });
    console.log("Admin created");
  }

  const companyEmail = "company@techcorp.com";
  const existingCompany = await storage.getUserByEmail(companyEmail);
  let companyId = existingCompany?.id;

  if (!existingCompany) {
    const companyPassword = await hashPassword("company123");
    const company = await storage.createUser({
      email: companyEmail,
      password: companyPassword,
      role: "company",
      fullName: "Tech Corp",
      phone: "8888888888",
      building: "Tech Park",
      area: "Industrial Area",
      city: "Metropolis",
      district: "Central District",
      state: "State",
      pincode: "100001",
    });
    companyId = company.id;
    console.log("Company created");
  }

  const workerEmail = "worker@fixit.com";
  const existingWorker = await storage.getUserByEmail(workerEmail);
  
  if (!existingWorker) {
    const workerPassword = await hashPassword("worker123");
    await storage.createUser({
      email: workerEmail,
      password: workerPassword,
      role: "worker",
      fullName: "Bob The Builder",
      phone: "7777777777",
      building: "Apt 101",
      area: "Downtown",
      city: "Metropolis",
      district: "Central District",
      state: "State",
      pincode: "100001",
    });
    console.log("Worker created");
  }

  // Create a mission
  if (companyId) {
      const missionsList = await storage.getMissions();
      if (missionsList.length === 0) {
          await storage.createMission({
              title: "Broken Conveyor Belt",
              description: "The main conveyor belt in unit 4 has snapped.",
              machineType: "Conveyor",
              priority: "High",
              images: [],
              status: "pending",
              companyId: companyId,
              city: "Metropolis",
              district: "Central District",
              pincode: "100001"
          });
          console.log("Mission created");
      }
  }

  console.log("Seeding complete");
}

seed().catch(console.error).finally(() => process.exit(0));
