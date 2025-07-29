import { sql } from "drizzle-orm";
import { pgTable, text, varchar, jsonb, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const rules = pgTable("rules", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  description: text("description"),
  conditions: jsonb("conditions").notNull(),
  actions: jsonb("actions").notNull(),
  expression: text("expression").notNull(),
  event: text("event"),
  userGroup: text("user_group").default("all"),
  basePoints: text("base_points").default("10"),
  multiplierType: text("multiplier_type").default("fixed"),
  multiplierFormula: text("multiplier_formula").default("1.0"),
  badgeMultiplier: text("badge_multiplier").default("1.0"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").default(sql`now()`),
  updatedAt: timestamp("updated_at").default(sql`now()`),
});

export const operators = pgTable("operators", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  category: text("category").notNull(),
  operator: text("operator").notNull(),
  description: text("description"),
  dataTypes: jsonb("data_types").notNull(),
});

export const databaseColumns = pgTable("database_columns", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tableName: text("table_name").notNull(),
  columnName: text("column_name").notNull(),
  dataType: text("data_type").notNull(),
  description: text("description"),
});

// Zod schemas
export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertRuleSchema = createInsertSchema(rules).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertOperatorSchema = createInsertSchema(operators).omit({
  id: true,
});

export const insertDatabaseColumnSchema = createInsertSchema(databaseColumns).omit({
  id: true,
});

// Types
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export type InsertRule = z.infer<typeof insertRuleSchema>;
export type Rule = typeof rules.$inferSelect;

export type InsertOperator = z.infer<typeof insertOperatorSchema>;
export type Operator = typeof operators.$inferSelect;

export type InsertDatabaseColumn = z.infer<typeof insertDatabaseColumnSchema>;
export type DatabaseColumn = typeof databaseColumns.$inferSelect;

// Additional types for frontend
export const conditionSchema = z.object({
  id: z.string(),
  column: z.string(),
  operator: z.string(),
  value: z.string(),
  logical: z.enum(["AND", "OR"]).optional(),
});

export const actionSchema = z.object({
  type: z.string(),
  parameters: z.string().optional(),
});

export type Condition = z.infer<typeof conditionSchema>;
export type Action = z.infer<typeof actionSchema>;
