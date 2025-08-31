import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: text("email").notNull().unique(),
  displayName: text("display_name").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const projects = pgTable("projects", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  environments: text("environments").array().notNull(), // ['dev', 'sit', 'pt']
});

export const environments = pgTable("environments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  projectId: varchar("project_id").references(() => projects.id).notNull(),
  envType: text("env_type").notNull(), // 'dev', 'sit', 'uat', 'prod'
  status: text("status").notNull(), // 'FREE', 'OCCUPIED', 'DEPLOYING'
  occupiedById: varchar("occupied_by_id").references(() => users.id),
  occupiedAt: timestamp("occupied_at"),
  context: jsonb("context"), // { description?: string, ticketId?: string, pipelineUrl?: string }
  lastRelease: jsonb("last_release"), // { version?: string, commitUrl?: string, pipelineUrl?: string, deployedAt?: Date }
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const history = pgTable("history", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  environmentId: varchar("environment_id").references(() => environments.id).notNull(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  action: text("action").notNull(), // 'RESERVE', 'RELEASE', 'DEPLOY'
  context: jsonb("context"),
  timestamp: timestamp("timestamp").defaultNow(),
});

export const releases = pgTable("releases", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  environmentId: varchar("environment_id").references(() => environments.id).notNull(),
  version: text("version"),
  commitUrl: text("commit_url"),
  pipelineUrl: text("pipeline_url"),
  status: text("status").notNull().default('PLANNED'), // PLANNED, DEPLOYED, FAILED
  deployedAt: timestamp("deployed_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
});

export const insertProjectSchema = createInsertSchema(projects).omit({
  id: true,
});

export const insertEnvironmentSchema = createInsertSchema(environments).omit({
  id: true,
  updatedAt: true,
});

export const insertHistorySchema = createInsertSchema(history).omit({
  id: true,
  timestamp: true,
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type Project = typeof projects.$inferSelect;
export type InsertProject = z.infer<typeof insertProjectSchema>;

export type Environment = typeof environments.$inferSelect;
export type InsertEnvironment = z.infer<typeof insertEnvironmentSchema>;

export type History = typeof history.$inferSelect;
export type InsertHistory = z.infer<typeof insertHistorySchema>;

// Release schemas
export const insertReleaseSchema = createInsertSchema(releases).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type Release = typeof releases.$inferSelect;
export type InsertRelease = z.infer<typeof insertReleaseSchema>;

// Extended types for frontend
export interface EnvironmentWithUser extends Environment {
  occupiedBy?: User;
  project?: Project;
}

export interface EnvironmentContext {
  description?: string;
  ticketId?: string;
  pipelineUrl?: string;
  ticketUrl?: string;
}

export interface LastRelease {
  version?: string;
  commitUrl?: string;
  pipelineUrl?: string;
  deployedAt?: Date;
}

