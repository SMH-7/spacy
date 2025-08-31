import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertUserSchema, insertHistorySchema, insertProjectSchema, insertEnvironmentSchema, insertReleaseSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Users
  app.post("/api/users", async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      
      // Check if user already exists
      const existingUser = await storage.getUserByEmail(userData.email);
      if (existingUser) {
        return res.json(existingUser);
      }
      
      const user = await storage.createUser(userData);
      res.json(user);
    } catch (error) {
      res.status(400).json({ message: error instanceof Error ? error.message : "Invalid user data" });
    }
  });

  app.get("/api/users/:email", async (req, res) => {
    try {
      const user = await storage.getUserByEmail(req.params.email);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      res.json(user);
    } catch (error) {
      res.status(500).json({ message: "Failed to get user" });
    }
  });

  // Projects
  app.get("/api/projects", async (req, res) => {
    try {
      const projects = await storage.getProjects();
      res.json(projects);
    } catch (error) {
      res.status(500).json({ message: "Failed to get projects" });
    }
  });

  app.post("/api/projects", async (req, res) => {
    try {
      const projectData = insertProjectSchema.parse(req.body);
      const project = await storage.createProject(projectData);
      res.json(project);
    } catch (error) {
      res.status(400).json({ message: error instanceof Error ? error.message : "Invalid project data" });
    }
  });

  // Environments
  app.get("/api/environments", async (req, res) => {
    try {
      const { projectId } = req.query;
      
      if (projectId && typeof projectId === 'string') {
        const environments = await storage.getEnvironmentsByProject(projectId);
        res.json(environments);
      } else {
        const environments = await storage.getEnvironments();
        res.json(environments);
      }
    } catch (error) {
      res.status(500).json({ message: "Failed to get environments" });
    }
  });

  app.patch("/api/environments/:id/reserve", async (req, res) => {
    try {
      const { id } = req.params;
      const { userId, context } = req.body;

      const environment = await storage.getEnvironment(id);
      if (!environment) {
        return res.status(404).json({ message: "Environment not found" });
      }

      if (environment.status !== 'FREE') {
        return res.status(400).json({ message: "Environment is not available" });
      }

      const updatedEnv = await storage.updateEnvironment(id, {
        status: 'OCCUPIED',
        occupiedById: userId,
        occupiedAt: new Date(),
        context: context || null
      });

      // Add history entry
      await storage.addHistoryEntry({
        environmentId: id,
        userId,
        action: 'RESERVE',
        context
      });

      res.json(updatedEnv);
    } catch (error) {
      res.status(500).json({ message: "Failed to reserve environment" });
    }
  });

  app.patch("/api/environments/:id/release", async (req, res) => {
    try {
      const { id } = req.params;
      const { userId } = req.body;

      const environment = await storage.getEnvironment(id);
      if (!environment) {
        return res.status(404).json({ message: "Environment not found" });
      }

      if (environment.occupiedById !== userId) {
        return res.status(403).json({ message: "You can only release environments you reserved" });
      }

      const updatedEnv = await storage.updateEnvironment(id, {
        status: 'FREE',
        occupiedById: null,
        occupiedAt: null,
        context: null
      });

      // Add history entry
      await storage.addHistoryEntry({
        environmentId: id,
        userId,
        action: 'RELEASE',
        context: null
      });

      res.json(updatedEnv);
    } catch (error) {
      res.status(500).json({ message: "Failed to release environment" });
    }
  });

  app.post("/api/environments/release-all", async (req, res) => {
    try {
      const { userId } = req.body;
      
      const environments = await storage.getEnvironments();
      const userEnvironments = environments.filter(env => env.occupiedById === userId);
      
      const updates = await Promise.all(
        userEnvironments.map(async (env) => {
          const updated = await storage.updateEnvironment(env.id, {
            status: 'FREE',
            occupiedById: null,
            occupiedAt: null,
            context: null
          });

          // Add history entry
          await storage.addHistoryEntry({
            environmentId: env.id,
            userId,
            action: 'RELEASE',
            context: null
          });

          return updated;
        })
      );

      res.json({ released: updates.length });
    } catch (error) {
      res.status(500).json({ message: "Failed to release environments" });
    }
  });

  app.post("/api/environments", async (req, res) => {
    try {
      const envData = insertEnvironmentSchema.parse(req.body);
      const environment = await storage.createEnvironment(envData);
      res.json(environment);
    } catch (error) {
      res.status(400).json({ message: error instanceof Error ? error.message : "Invalid environment data" });
    }
  });

  // Releases
  app.get("/api/releases", async (req, res) => {
    try {
      const releases = await storage.getReleases();
      res.json(releases);
    } catch (error) {
      res.status(500).json({ message: "Failed to get releases" });
    }
  });

  app.post("/api/releases", async (req, res) => {
    try {
      const releaseData = insertReleaseSchema.parse(req.body);
      const release = await storage.createRelease(releaseData);
      res.json(release);
    } catch (error) {
      res.status(400).json({ message: error instanceof Error ? error.message : "Invalid release data" });
    }
  });

  app.get("/api/releases/:environmentId", async (req, res) => {
    try {
      const { environmentId } = req.params;
      const releases = await storage.getReleasesByEnvironment(environmentId);
      res.json(releases);
    } catch (error) {
      res.status(500).json({ message: "Failed to get releases for environment" });
    }
  });

  // History
  app.get("/api/history", async (req, res) => {
    try {
      const { limit, userId } = req.query;
      const limitNum = limit ? parseInt(limit as string) : undefined;
      
      if (userId && typeof userId === 'string') {
        const history = await storage.getHistoryByUser(userId, limitNum);
        res.json(history);
      } else {
        const history = await storage.getHistory(limitNum);
        res.json(history);
      }
    } catch (error) {
      res.status(500).json({ message: "Failed to get history" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
