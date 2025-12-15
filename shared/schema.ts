import { sql } from "drizzle-orm";
import { pgTable, text, serial, integer, timestamp, boolean, varchar } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Plants table
export const plants = pgTable("plants", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  location: text("location"),
  status: text("status").notNull().default("active"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertPlantSchema = createInsertSchema(plants).omit({
  createdAt: true,
});
export type InsertPlant = z.infer<typeof insertPlantSchema>;
export type Plant = typeof plants.$inferSelect;

// Cameras table
export const cameras = pgTable("cameras", {
  id: serial("id").primaryKey(),
  plantId: text("plant_id").notNull().references(() => plants.id),
  name: text("name").notNull(),
  status: text("status").notNull().default("live"),
  streamUrl: text("stream_url"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertCameraSchema = createInsertSchema(cameras).omit({
  id: true,
  createdAt: true,
});
export type InsertCamera = z.infer<typeof insertCameraSchema>;
export type Camera = typeof cameras.$inferSelect;

// Violations table
export const violations = pgTable("violations", {
  id: serial("id").primaryKey(),
  cameraId: integer("camera_id").notNull().references(() => cameras.id),
  plantId: text("plant_id").notNull().references(() => plants.id),
  type: text("type").notNull(),
  severity: text("severity").notNull(),
  location: text("location").notNull(),
  imageUrl: text("image_url"),
  videoClipUrl: text("video_clip_url"),
  detectedAt: timestamp("detected_at").notNull(),
  acknowledged: boolean("acknowledged").default(false).notNull(),
  acknowledgedBy: integer("acknowledged_by"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertViolationSchema = createInsertSchema(violations).omit({
  id: true,
  createdAt: true,
  acknowledged: true,
});
export type InsertViolation = z.infer<typeof insertViolationSchema>;
export type Violation = typeof violations.$inferSelect;

// Users table
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  role: text("role").notNull(),
  status: text("status").notNull().default("active"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
});
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

// System Settings table
export const systemSettings = pgTable("system_settings", {
  id: serial("id").primaryKey(),
  key: text("key").notNull().unique(),
  value: text("value").notNull(),
  category: text("category").notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertSystemSettingSchema = createInsertSchema(systemSettings).omit({
  id: true,
  updatedAt: true,
});
export type InsertSystemSetting = z.infer<typeof insertSystemSettingSchema>;
export type SystemSetting = typeof systemSettings.$inferSelect;

// Notification Config table
export const notificationConfig = pgTable("notification_config", {
  id: serial("id").primaryKey(),
  type: text("type").notNull(),
  enabled: boolean("enabled").default(false).notNull(),
  config: text("config").notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertNotificationConfigSchema = createInsertSchema(notificationConfig).omit({
  id: true,
  updatedAt: true,
});
export type InsertNotificationConfig = z.infer<typeof insertNotificationConfigSchema>;
export type NotificationConfig = typeof notificationConfig.$inferSelect;
