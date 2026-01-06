import { db } from "./db";
import {
  intersections,
  fieldLogs,
  type Intersection,
  type InsertIntersection,
  type FieldLog,
  type InsertFieldLog,
} from "@shared/schema";
import { eq, desc, sql, gte } from "drizzle-orm";

export interface IStorage {
  // Intersections
  getIntersections(): Promise<Intersection[]>;
  getIntersection(id: number): Promise<Intersection | undefined>;
  updateIntersection(id: number, updates: Partial<Intersection>): Promise<Intersection>;
  createIntersection(intersection: InsertIntersection): Promise<Intersection>; // For seeding

  // Logs
  getLogs(intersectionId?: number): Promise<(FieldLog & { intersection?: Intersection })[]>;
  createLog(log: InsertFieldLog): Promise<FieldLog>;
  deleteLog(id: number): Promise<void>;
  
  // Trends
  getIntersectionWithMostLogs(days: number): Promise<{ intersectionName: string; logCount: number; intersectionId: number } | null>;
}

export class DatabaseStorage implements IStorage {
  async getIntersections(): Promise<Intersection[]> {
    return await db.select().from(intersections).orderBy(intersections.locationName);
  }

  async getIntersection(id: number): Promise<Intersection | undefined> {
    const [intersection] = await db.select().from(intersections).where(eq(intersections.id, id));
    return intersection;
  }

  async updateIntersection(id: number, updates: Partial<Intersection>): Promise<Intersection> {
    const [updated] = await db
      .update(intersections)
      .set(updates)
      .where(eq(intersections.id, id))
      .returning();
    return updated;
  }

  async createIntersection(intersection: InsertIntersection): Promise<Intersection> {
    const [created] = await db.insert(intersections).values(intersection).returning();
    return created;
  }

  async getLogs(intersectionId?: number): Promise<(FieldLog & { intersection?: Intersection })[]> {
    const query = db.select({
        id: fieldLogs.id,
        intersectionId: fieldLogs.intersectionId,
        date: fieldLogs.date,
        technician: fieldLogs.technician,
        arrivalStatus: fieldLogs.arrivalStatus,
        weather: fieldLogs.weather,
        controllerModel: fieldLogs.controllerModel,
        mmuStatus: fieldLogs.mmuStatus,
        errorCode: fieldLogs.errorCode,
        affectedPhases: fieldLogs.affectedPhases,
        componentReplaced: fieldLogs.componentReplaced,
        componentSlotId: fieldLogs.componentSlotId,
        workPerformed: fieldLogs.workPerformed,
        rootCauseCategory: fieldLogs.rootCauseCategory,
        notes: fieldLogs.notes,
        followUpNeeded: fieldLogs.followUpNeeded,
        intersection: intersections
      })
      .from(fieldLogs)
      .leftJoin(intersections, eq(fieldLogs.intersectionId, intersections.id))
      .orderBy(desc(fieldLogs.date));

    if (intersectionId) {
      query.where(eq(fieldLogs.intersectionId, intersectionId));
    }

    const results = await query;
    return results.map(row => ({
      ...row,
      intersection: row.intersection || undefined
    }));
  }

  async createLog(log: InsertFieldLog): Promise<FieldLog> {
    const [created] = await db.insert(fieldLogs).values(log).returning();
    return created;
  }

  async deleteLog(id: number): Promise<void> {
    await db.delete(fieldLogs).where(eq(fieldLogs.id, id));
  }

  async getIntersectionWithMostLogs(days: number): Promise<{ intersectionName: string; logCount: number; intersectionId: number } | null> {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);

    const result = await db
      .select({
        intersectionId: fieldLogs.intersectionId,
        intersectionName: intersections.locationName,
        count: sql<number>`count(*)`
      })
      .from(fieldLogs)
      .leftJoin(intersections, eq(fieldLogs.intersectionId, intersections.id))
      .where(gte(fieldLogs.date, cutoffDate))
      .groupBy(fieldLogs.intersectionId, intersections.locationName)
      .orderBy(desc(sql`count(*)`))
      .limit(1);

    if (result.length === 0) return null;

    return {
      intersectionName: result[0].intersectionName || "Unknown",
      logCount: Number(result[0].count),
      intersectionId: result[0].intersectionId
    };
  }
}

export const storage = new DatabaseStorage();
