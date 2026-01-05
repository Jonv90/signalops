import { pgTable, text, serial, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

export const intersections = pgTable("intersections", {
  id: serial("id").primaryKey(),
  customId: text("custom_id").unique(), // User-provided ID
  locationName: text("location_name").notNull(),
  assetHealth: text("asset_health", { enum: ["Green", "Yellow", "Red"] }).notNull().default("Green"),
});

export const fieldLogs = pgTable("field_logs", {
  id: serial("id").primaryKey(),
  intersectionId: integer("intersection_id").notNull(), 
  date: timestamp("date").notNull().defaultNow(),
  errorCode: text("error_code").notNull(),
  fixAction: text("fix_action").notNull(),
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
