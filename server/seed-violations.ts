import { db } from "./db";
import { violations, cameras } from "@shared/schema";
import { eq } from "drizzle-orm";

async function seedViolations() {
  console.log("🔍 Seeding violations...");

  try {
    // Get cameras for each plant
    const plantACameras = await db.select().from(cameras).where(eq(cameras.plantId, "plant-a"));
    const plantBCameras = await db.select().from(cameras).where(eq(cameras.plantId, "plant-b"));
    const plantCCameras = await db.select().from(cameras).where(eq(cameras.plantId, "plant-c"));

    // Create some recent violations for Plant A
    const now = new Date();
    const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);
    const twoHoursAgo = new Date(now.getTime() - 2 * 60 * 60 * 1000);

    if (plantACameras.length > 0) {
      await db.insert(violations).values([
        {
          cameraId: plantACameras[1].id,
          plantId: "plant-a",
          type: "no_helmet",
          severity: "high",
          location: "Assembly Line 1",
          detectedAt: oneHourAgo,
          acknowledgedBy: null,
        },
        {
          cameraId: plantACameras[3].id,
          plantId: "plant-a",
          type: "no_vest",
          severity: "medium",
          location: "Loading Dock",
          detectedAt: twoHoursAgo,
          acknowledgedBy: null,
        },
        {
          cameraId: plantACameras[4].id,
          plantId: "plant-a",
          type: "no_gloves",
          severity: "low",
          location: "Chemical Storage",
          detectedAt: new Date(now.getTime() - 30 * 60 * 1000),
          acknowledgedBy: null,
        },
      ]).onConflictDoNothing();
    }

    // Create violations for Plant B
    if (plantBCameras.length > 0) {
      await db.insert(violations).values([
        {
          cameraId: plantBCameras[0].id,
          plantId: "plant-b",
          type: "no_helmet",
          severity: "high",
          location: "Assembly Line 2",
          detectedAt: new Date(now.getTime() - 45 * 60 * 1000),
          acknowledgedBy: null,
        },
        {
          cameraId: plantBCameras[1].id,
          plantId: "plant-b",
          type: "no_vest",
          severity: "medium",
          location: "Robot Arm Zone",
          detectedAt: new Date(now.getTime() - 90 * 60 * 1000),
          acknowledgedBy: null,
        },
      ]).onConflictDoNothing();
    }

    // Create violations for Plant C
    if (plantCCameras.length > 0) {
      await db.insert(violations).values([
        {
          cameraId: plantCCameras[0].id,
          plantId: "plant-c",
          type: "no_helmet",
          severity: "high",
          location: "Main Warehouse",
          detectedAt: new Date(now.getTime() - 20 * 60 * 1000),
          acknowledgedBy: null,
        },
        {
          cameraId: plantCCameras[3].id,
          plantId: "plant-c",
          type: "no_gloves",
          severity: "low",
          location: "Loading Bay 1",
          detectedAt: new Date(now.getTime() - 75 * 60 * 1000),
          acknowledgedBy: null,
        },
      ]).onConflictDoNothing();
    }

    console.log("✅ Violations seeded successfully!");
  } catch (error) {
    console.error("❌ Error seeding violations:", error);
    throw error;
  }
}

seedViolations()
  .then(() => process.exit(0))
  .catch(() => process.exit(1));
