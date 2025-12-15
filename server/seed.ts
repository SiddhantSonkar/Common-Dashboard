import { db } from "./db";
import { plants, cameras, users } from "@shared/schema";
import { sql } from "drizzle-orm";

async function seed() {
  console.log("🌱 Seeding database...");

  try {
    // Seed plants
    await db.insert(plants).values([
      { id: "plant-a", name: "Plant A - Main", location: "Main Facility", status: "active" },
      { id: "plant-b", name: "Plant B - Assembly", location: "Assembly Building", status: "active" },
      { id: "plant-c", name: "Plant C - Warehouse", location: "Warehouse Complex", status: "active" },
    ]).onConflictDoNothing();
    console.log("✅ Plants seeded");

    // Seed cameras for Plant A
    await db.insert(cameras).values([
      { plantId: "plant-a", name: "Entrance Gate A", status: "live" },
      { plantId: "plant-a", name: "Assembly Line 1", status: "live" },
      { plantId: "plant-a", name: "Warehouse Zone B", status: "live" },
      { plantId: "plant-a", name: "Loading Dock", status: "recording" },
      { plantId: "plant-a", name: "Chemical Storage", status: "live" },
      { plantId: "plant-a", name: "Perimeter Fence", status: "live" },
    ]).onConflictDoNothing();

    // Seed cameras for Plant B
    await db.insert(cameras).values([
      { plantId: "plant-b", name: "Assembly Line 2", status: "live" },
      { plantId: "plant-b", name: "Robot Arm Zone", status: "live" },
      { plantId: "plant-b", name: "Packing Station", status: "recording" },
      { plantId: "plant-b", name: "Exit Gate B", status: "live" },
    ]).onConflictDoNothing();

    // Seed cameras for Plant C
    await db.insert(cameras).values([
      { plantId: "plant-c", name: "Main Warehouse", status: "live" },
      { plantId: "plant-c", name: "Forklift Path A", status: "live" },
      { plantId: "plant-c", name: "Forklift Path B", status: "live" },
      { plantId: "plant-c", name: "Loading Bay 1", status: "live" },
      { plantId: "plant-c", name: "Loading Bay 2", status: "recording" },
    ]).onConflictDoNothing();
    console.log("✅ Cameras seeded");

    // Seed demo users
    await db.insert(users).values([
      {
        name: "Alice Johnson",
        email: "alice@company.com",
        password: "hashed_password_demo", // In production, use proper password hashing
        role: "admin",
        status: "active"
      },
      {
        name: "Bob Smith",
        email: "bob@company.com",
        password: "hashed_password_demo",
        role: "supervisor",
        status: "active"
      },
      {
        name: "Charlie Davis",
        email: "charlie@company.com",
        password: "hashed_password_demo",
        role: "operator",
        status: "active"
      },
      {
        name: "Diana Evans",
        email: "diana@company.com",
        password: "hashed_password_demo",
        role: "viewer",
        status: "active"
      },
    ]).onConflictDoNothing();
    console.log("✅ Users seeded");

    console.log("🎉 Database seeded successfully!");
  } catch (error) {
    console.error("❌ Error seeding database:", error);
    throw error;
  }
}

seed()
  .then(() => process.exit(0))
  .catch(() => process.exit(1));
