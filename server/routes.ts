import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertViolationSchema, insertUserSchema, insertCameraSchema, insertPlantSchema, insertSystemSettingSchema, insertNotificationConfigSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Health check
  app.get("/api/health", async (req, res) => {
    res.json({ status: "ok" });
  });

  // ====================
  // Plants
  // ====================
  app.get("/api/plants", async (req, res) => {
    try {
      const plants = await storage.getAllPlants();
      res.json(plants);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch plants" });
    }
  });

  app.post("/api/plants", async (req, res) => {
    try {
      const validatedData = insertPlantSchema.parse(req.body);
      const plant = await storage.createPlant(validatedData);
      res.status(201).json(plant);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: "Invalid request data", details: error.errors });
      } else {
        res.status(500).json({ error: "Failed to create plant" });
      }
    }
  });

  // ====================
  // Cameras
  // ====================
  app.get("/api/cameras", async (req, res) => {
    try {
      const { plantId } = req.query;
      
      if (plantId && typeof plantId === 'string') {
        const cameras = await storage.getCamerasByPlant(plantId);
        res.json(cameras);
      } else {
        const cameras = await storage.getAllCameras();
        res.json(cameras);
      }
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch cameras" });
    }
  });

  app.post("/api/cameras", async (req, res) => {
    try {
      const validatedData = insertCameraSchema.parse(req.body);
      const camera = await storage.createCamera(validatedData);
      res.status(201).json(camera);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: "Invalid request data", details: error.errors });
      } else {
        res.status(500).json({ error: "Failed to create camera" });
      }
    }
  });

  // ====================
  // Violations
  // ====================
  app.get("/api/violations", async (req, res) => {
    try {
      const { plantId, startDate, endDate, limit } = req.query;
      
      if (startDate && endDate) {
        const violations = await storage.getViolationsByDateRange(
          new Date(startDate as string),
          new Date(endDate as string)
        );
        res.json(violations);
      } else if (plantId && typeof plantId === 'string') {
        const violations = await storage.getViolationsByPlant(
          plantId,
          limit ? parseInt(limit as string) : 10
        );
        res.json(violations);
      } else {
        res.status(400).json({ error: "Missing required query parameters" });
      }
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch violations" });
    }
  });

  // Endpoint for AI device to report violations
  app.post("/api/violations", async (req, res) => {
    try {
      const validatedData = insertViolationSchema.parse(req.body);
      const violation = await storage.createViolation(validatedData);
      res.status(201).json(violation);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: "Invalid request data", details: error.errors });
      } else {
        res.status(500).json({ error: "Failed to create violation" });
      }
    }
  });

  app.patch("/api/violations/:id/acknowledge", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const { userId } = req.body;
      
      if (!userId) {
        res.status(400).json({ error: "userId is required" });
        return;
      }

      const violation = await storage.acknowledgeViolation(id, userId);
      
      if (!violation) {
        res.status(404).json({ error: "Violation not found" });
        return;
      }

      res.json(violation);
    } catch (error) {
      res.status(500).json({ error: "Failed to acknowledge violation" });
    }
  });

  // ====================
  // Analytics
  // ====================
  app.get("/api/analytics/stats", async (req, res) => {
    try {
      const { plantId } = req.query;
      const stats = await storage.getViolationStats(plantId as string | undefined);
      res.json(stats);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch stats" });
    }
  });

  app.get("/api/analytics/weekly", async (req, res) => {
    try {
      const weeklyData = await storage.getWeeklyTrends();
      res.json(weeklyData);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch weekly trends" });
    }
  });

  app.get("/api/analytics/summary", async (req, res) => {
    try {
      const summary = await storage.getViolationSummary();
      res.json(summary);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch summary" });
    }
  });

  app.get("/api/analytics/risk-areas", async (req, res) => {
    try {
      const riskAreas = await storage.getTopRiskAreas();
      res.json(riskAreas);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch risk areas" });
    }
  });

  // ====================
  // Users
  // ====================
  app.get("/api/users", async (req, res) => {
    try {
      const users = await storage.getAllUsers();
      // Don't send passwords to frontend
      const sanitized = users.map(({ password, ...user }) => user);
      res.json(sanitized);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch users" });
    }
  });

  app.post("/api/users", async (req, res) => {
    try {
      const validatedData = insertUserSchema.parse(req.body);
      const user = await storage.createUser(validatedData);
      // Don't send password back
      const { password, ...sanitized } = user;
      res.status(201).json(sanitized);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: "Invalid request data", details: error.errors });
      } else {
        res.status(500).json({ error: "Failed to create user" });
      }
    }
  });

  app.patch("/api/users/:id/role", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const { role } = req.body;
      
      if (!role) {
        res.status(400).json({ error: "role is required" });
        return;
      }

      const user = await storage.updateUserRole(id, role);
      
      if (!user) {
        res.status(404).json({ error: "User not found" });
        return;
      }

      const { password, ...sanitized } = user;
      res.json(sanitized);
    } catch (error) {
      res.status(500).json({ error: "Failed to update user role" });
    }
  });

  // ====================
  // System Settings
  // ====================
  app.get("/api/settings", async (req, res) => {
    try {
      const settings = await storage.getAllSystemSettings();
      res.json(settings);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch settings" });
    }
  });

  app.post("/api/settings", async (req, res) => {
    try {
      const validatedData = insertSystemSettingSchema.parse(req.body);
      const setting = await storage.upsertSystemSetting(validatedData);
      res.status(200).json(setting);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: "Invalid request data", details: error.errors });
      } else {
        res.status(500).json({ error: "Failed to save setting" });
      }
    }
  });

  // ====================
  // Notification Config
  // ====================
  app.get("/api/notifications", async (req, res) => {
    try {
      const configs = await storage.getAllNotificationConfigs();
      res.json(configs);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch notification configs" });
    }
  });

  app.post("/api/notifications", async (req, res) => {
    try {
      const validatedData = insertNotificationConfigSchema.parse(req.body);
      const config = await storage.upsertNotificationConfig(validatedData);
      res.status(200).json(config);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: "Invalid request data", details: error.errors });
      } else {
        res.status(500).json({ error: "Failed to save notification config" });
      }
    }
  });

  return httpServer;
}
