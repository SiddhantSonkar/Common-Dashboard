import {
  type User,
  type InsertUser,
  type Plant,
  type InsertPlant,
  type Camera,
  type InsertCamera,
  type Violation,
  type InsertViolation,
  type SystemSetting,
  type InsertSystemSetting,
  type NotificationConfig,
  type InsertNotificationConfig,
  users,
  plants,
  cameras,
  violations,
  systemSettings,
  notificationConfig,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, gte, lte, sql } from "drizzle-orm";

export interface IStorage {
  // Users
  getUser(id: number): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  getAllUsers(): Promise<User[]>;
  updateUserRole(id: number, role: string): Promise<User | undefined>;
  
  // Plants
  getPlant(id: string): Promise<Plant | undefined>;
  getAllPlants(): Promise<Plant[]>;
  createPlant(plant: InsertPlant): Promise<Plant>;
  
  // Cameras
  getCamera(id: number): Promise<Camera | undefined>;
  getCamerasByPlant(plantId: string): Promise<Camera[]>;
  getAllCameras(): Promise<Camera[]>;
  createCamera(camera: InsertCamera): Promise<Camera>;
  
  // Violations
  getViolation(id: number): Promise<Violation | undefined>;
  getViolationsByPlant(plantId: string, limit?: number): Promise<Violation[]>;
  getViolationsByDateRange(startDate: Date, endDate: Date): Promise<Violation[]>;
  createViolation(violation: InsertViolation): Promise<Violation>;
  acknowledgeViolation(id: number, userId: number): Promise<Violation | undefined>;
  getViolationStats(plantId?: string): Promise<any>;
  getWeeklyTrends(): Promise<any>;
  getViolationSummary(): Promise<any>;
  getTopRiskAreas(): Promise<any>;
  
  // System Settings
  getSystemSetting(key: string): Promise<SystemSetting | undefined>;
  getAllSystemSettings(): Promise<SystemSetting[]>;
  upsertSystemSetting(setting: InsertSystemSetting): Promise<SystemSetting>;
  
  // Notification Config
  getNotificationConfig(type: string): Promise<NotificationConfig | undefined>;
  getAllNotificationConfigs(): Promise<NotificationConfig[]>;
  upsertNotificationConfig(config: InsertNotificationConfig): Promise<NotificationConfig>;
}

export class DatabaseStorage implements IStorage {
  // Users
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async getAllUsers(): Promise<User[]> {
    return await db.select().from(users);
  }

  async updateUserRole(id: number, role: string): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set({ role })
      .where(eq(users.id, id))
      .returning();
    return user || undefined;
  }

  // Plants
  async getPlant(id: string): Promise<Plant | undefined> {
    const [plant] = await db.select().from(plants).where(eq(plants.id, id));
    return plant || undefined;
  }

  async getAllPlants(): Promise<Plant[]> {
    return await db.select().from(plants);
  }

  async createPlant(insertPlant: InsertPlant): Promise<Plant> {
    const [plant] = await db.insert(plants).values(insertPlant).returning();
    return plant;
  }

  // Cameras
  async getCamera(id: number): Promise<Camera | undefined> {
    const [camera] = await db.select().from(cameras).where(eq(cameras.id, id));
    return camera || undefined;
  }

  async getCamerasByPlant(plantId: string): Promise<Camera[]> {
    return await db.select().from(cameras).where(eq(cameras.plantId, plantId));
  }

  async getAllCameras(): Promise<Camera[]> {
    return await db.select().from(cameras);
  }

  async createCamera(insertCamera: InsertCamera): Promise<Camera> {
    const [camera] = await db.insert(cameras).values(insertCamera).returning();
    return camera;
  }

  // Violations
  async getViolation(id: number): Promise<Violation | undefined> {
    const [violation] = await db.select().from(violations).where(eq(violations.id, id));
    return violation || undefined;
  }

  async getViolationsByPlant(plantId: string, limit: number = 10): Promise<Violation[]> {
    return await db
      .select()
      .from(violations)
      .where(eq(violations.plantId, plantId))
      .orderBy(desc(violations.detectedAt))
      .limit(limit);
  }

  async getViolationsByDateRange(startDate: Date, endDate: Date): Promise<Violation[]> {
    return await db
      .select()
      .from(violations)
      .where(
        and(
          gte(violations.detectedAt, startDate),
          lte(violations.detectedAt, endDate)
        )
      )
      .orderBy(desc(violations.detectedAt));
  }

  async createViolation(insertViolation: InsertViolation): Promise<Violation> {
    const [violation] = await db.insert(violations).values(insertViolation).returning();
    return violation;
  }

  async acknowledgeViolation(id: number, userId: number): Promise<Violation | undefined> {
    const [violation] = await db
      .update(violations)
      .set({ acknowledged: true, acknowledgedBy: userId })
      .where(eq(violations.id, id))
      .returning();
    return violation || undefined;
  }

  async getViolationStats(plantId?: string): Promise<any> {
    const whereClause = plantId ? eq(violations.plantId, plantId) : undefined;
    
    const stats = await db
      .select({
        type: violations.type,
        severity: violations.severity,
        count: sql<number>`count(*)::int`,
      })
      .from(violations)
      .where(whereClause)
      .groupBy(violations.type, violations.severity);

    return stats;
  }

  async getWeeklyTrends(): Promise<any> {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const trends = await db
      .select({
        date: sql<string>`to_char(${violations.detectedAt}, 'Dy')`,
        type: violations.type,
        count: sql<number>`count(*)::int`,
      })
      .from(violations)
      .where(gte(violations.detectedAt, sevenDaysAgo))
      .groupBy(sql`to_char(${violations.detectedAt}, 'Dy')`, violations.type);

    // Transform into chart-friendly format
    const dayMap: Record<string, { helmet: number; vest: number; gloves: number }> = {};
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    
    days.forEach(day => {
      dayMap[day] = { helmet: 0, vest: 0, gloves: 0 };
    });

    trends.forEach((t: any) => {
      const day = t.date;
      if (dayMap[day]) {
        if (t.type === 'no_helmet') dayMap[day].helmet = t.count;
        else if (t.type === 'no_vest') dayMap[day].vest = t.count;
        else if (t.type === 'no_gloves') dayMap[day].gloves = t.count;
      }
    });

    return days.map(name => ({
      name,
      helmet: dayMap[name].helmet,
      vest: dayMap[name].vest,
      gloves: dayMap[name].gloves,
    }));
  }

  async getViolationSummary(): Promise<any> {
    const total = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(violations);

    const byType = await db
      .select({
        type: violations.type,
        count: sql<number>`count(*)::int`,
      })
      .from(violations)
      .groupBy(violations.type);

    const byPlant = await db
      .select({
        plantId: violations.plantId,
        count: sql<number>`count(*)::int`,
      })
      .from(violations)
      .groupBy(violations.plantId)
      .orderBy(sql`count(*) ASC`)
      .limit(1);

    const totalCount = total[0]?.count || 0;
    
    // Find most frequent type
    let mostFrequent = { type: 'none', count: 0, percentage: 0 };
    byType.forEach((t: any) => {
      if (t.count > mostFrequent.count) {
        mostFrequent = {
          type: t.type,
          count: t.count,
          percentage: totalCount > 0 ? Math.round((t.count / totalCount) * 100) : 0,
        };
      }
    });

    // Distribution for pie chart
    const distribution = byType.map((t: any) => ({
      name: t.type.replace('no_', 'No ').replace(/\b\w/g, (l: string) => l.toUpperCase()),
      value: t.count,
      color: t.type === 'no_helmet' ? 'hsl(0, 84%, 60%)' : 
             t.type === 'no_vest' ? 'hsl(38, 92%, 50%)' : 
             'hsl(217, 91%, 60%)',
    }));

    return {
      total: totalCount,
      mostFrequent,
      safestPlant: byPlant[0]?.plantId || 'N/A',
      safestPlantCount: byPlant[0]?.count || 0,
      distribution,
    };
  }

  async getTopRiskAreas(): Promise<any> {
    const riskAreas = await db
      .select({
        location: violations.location,
        type: violations.type,
        count: sql<number>`count(*)::int`,
      })
      .from(violations)
      .groupBy(violations.location, violations.type)
      .orderBy(sql`count(*) DESC`)
      .limit(5);

    return riskAreas.map((area: any) => ({
      area: area.location,
      count: area.count,
      type: area.type.replace('no_', 'No ').replace(/\b\w/g, (l: string) => l.toUpperCase()),
    }));
  }

  // System Settings
  async getSystemSetting(key: string): Promise<SystemSetting | undefined> {
    const [setting] = await db.select().from(systemSettings).where(eq(systemSettings.key, key));
    return setting || undefined;
  }

  async getAllSystemSettings(): Promise<SystemSetting[]> {
    return await db.select().from(systemSettings);
  }

  async upsertSystemSetting(insertSetting: InsertSystemSetting): Promise<SystemSetting> {
    const [setting] = await db
      .insert(systemSettings)
      .values(insertSetting)
      .onConflictDoUpdate({
        target: systemSettings.key,
        set: { value: insertSetting.value, updatedAt: new Date() },
      })
      .returning();
    return setting;
  }

  // Notification Config
  async getNotificationConfig(type: string): Promise<NotificationConfig | undefined> {
    const [config] = await db.select().from(notificationConfig).where(eq(notificationConfig.type, type));
    return config || undefined;
  }

  async getAllNotificationConfigs(): Promise<NotificationConfig[]> {
    return await db.select().from(notificationConfig);
  }

  async upsertNotificationConfig(insertConfig: InsertNotificationConfig): Promise<NotificationConfig> {
    const existing = await this.getNotificationConfig(insertConfig.type);
    
    if (existing) {
      const [config] = await db
        .update(notificationConfig)
        .set({ ...insertConfig, updatedAt: new Date() })
        .where(eq(notificationConfig.id, existing.id))
        .returning();
      return config;
    } else {
      const [config] = await db.insert(notificationConfig).values(insertConfig).returning();
      return config;
    }
  }
}

export const storage = new DatabaseStorage();
