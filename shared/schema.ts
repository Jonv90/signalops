import { pgTable, text, serial, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

export const intersections = pgTable("intersections", {
  id: serial("id").primaryKey(),
  customId: text("custom_id").unique(), // User-provided ID
  locationName: text("location_name").notNull(),
  assetHealth: text("asset_health", { enum: ["Green", "Yellow", "Red"] }).notNull().default("Green"),
  controllerType: text("controller_type"),
  controllerSerial: text("controller_serial"),
  mmuType: text("mmu_type"),
  mmuSerial: text("mmu_serial"),
});

export const fieldLogs = pgTable("field_logs", {
  id: serial("id").primaryKey(),
  intersectionId: integer("intersection_id").notNull(), 
  date: timestamp("date").notNull().defaultNow(),
  technician: text("technician").notNull(),
  
  // Initial State
  arrivalStatus: text("arrival_status", { enum: ["Flash", "Dark", "Normal", "Reported Error"] }).notNull(),
  weather: text("weather", { enum: ["Dry", "Rain", "Snow", "High Heat", "Construction Nearby"] }).notNull(),
  
  // Diagnostic Data
  controllerModel: text("controller_model").notNull(),
  mmuStatus: text("mmu_status", { enum: ["Clear", "Conflict", "Red Fail", "Dual Indication", "24V"] }).notNull(),
  errorCode: text("error_code").notNull(),
  affectedPhases: text("affected_phases").notNull(),
  
  // Action Taken
  componentReplaced: text("component_replaced", { enum: ["Load Switch", "MMU", "Controller", "Power Supply", "Bulb", "None"] }).notNull(),
  componentSlotId: text("component_slot_id"),
  workPerformed: text("work_performed").notNull(),
  
  // Root Cause
  rootCauseCategory: text("root_cause_category", { enum: ["Equipment Failure", "Weather", "Vandalism", "Human Error", "Vibration", "Unknown"] }).notNull(),
  notes: text("notes"),
  
  // Follow-up
  followUpNeeded: text("follow_up_needed", { enum: ["Yes", "No"] }).notNull(),
});

export const intersectionsRelations = relations(intersections, ({ many }) => ({
  logs: many(fieldLogs),
}));

export const fieldLogsRelations = relations(fieldLogs, ({ one }) => ({
  intersection: one(intersections, {
    fields: [fieldLogs.intersectionId],
    references: [intersections.id],
  }),
}));

export const insertIntersectionSchema = createInsertSchema(intersections).omit({ id: true });
export const insertFieldLogSchema = createInsertSchema(fieldLogs).omit({ id: true });

export type Intersection = typeof intersections.$inferSelect;
export type InsertIntersection = z.infer<typeof insertIntersectionSchema>;
export type FieldLog = typeof fieldLogs.$inferSelect;
export type InsertFieldLog = z.infer<typeof insertFieldLogSchema>;

// Export auth models
export * from "./models/auth";
