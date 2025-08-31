import { 
  type User, 
  type InsertUser, 
  type Project, 
  type InsertProject,
  type Environment,
  type InsertEnvironment,
  type History,
  type InsertHistory,
  type Release,
  type InsertRelease,
  type EnvironmentWithUser
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Projects
  getProjects(): Promise<Project[]>;
  getProject(id: string): Promise<Project | undefined>;
  createProject(project: InsertProject): Promise<Project>;
  
  // Environments
  getEnvironments(): Promise<EnvironmentWithUser[]>;
  getEnvironment(id: string): Promise<EnvironmentWithUser | undefined>;
  getEnvironmentsByProject(projectId: string): Promise<EnvironmentWithUser[]>;
  updateEnvironment(id: string, updates: Partial<Environment>): Promise<Environment>;
  createEnvironment(environment: InsertEnvironment): Promise<Environment>;
  releaseAllEnvironments(): Promise<number>;
  
  // History
  getHistory(limit?: number): Promise<History[]>;
  addHistoryEntry(entry: InsertHistory): Promise<History>;
  getHistoryByUser(userId: string, limit?: number): Promise<History[]>;
  
  // Releases
  getReleases(): Promise<Release[]>;
  getReleasesByEnvironment(environmentId: string): Promise<Release[]>;
  createRelease(release: InsertRelease): Promise<Release>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User> = new Map();
  private projects: Map<string, Project> = new Map();
  private environments: Map<string, Environment> = new Map();
  private history: Map<string, History> = new Map();
  private releases: Map<string, Release> = new Map();

  constructor() {
    this.initializeDefaultData();
    this.setupMidnightReset();
  }

  private initializeDefaultData() {
    // Start with empty data - no hardcoded projects or environments

    // No hardcoded data - users will create their own projects and environments
  }

  // Users
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.email === email);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { 
      ...insertUser, 
      id,
      createdAt: new Date()
    };
    this.users.set(id, user);
    return user;
  }

  // Projects
  async getProjects(): Promise<Project[]> {
    return Array.from(this.projects.values());
  }

  async getProject(id: string): Promise<Project | undefined> {
    return this.projects.get(id);
  }

  async createProject(insertProject: InsertProject): Promise<Project> {
    const id = randomUUID();
    const project: Project = { ...insertProject, id };
    this.projects.set(id, project);
    return project;
  }

  // Environments
  async getEnvironments(): Promise<EnvironmentWithUser[]> {
    const environments = Array.from(this.environments.values());
    const projects = Array.from(this.projects.values());
    const users = Array.from(this.users.values());

    return environments.map(env => ({
      ...env,
      occupiedBy: env.occupiedById ? users.find(u => u.id === env.occupiedById) : undefined,
      project: projects.find(p => p.id === env.projectId)
    }));
  }

  async getEnvironment(id: string): Promise<EnvironmentWithUser | undefined> {
    const env = this.environments.get(id);
    if (!env) return undefined;

    const project = this.projects.get(env.projectId);
    const occupiedBy = env.occupiedById ? this.users.get(env.occupiedById) : undefined;

    return {
      ...env,
      occupiedBy,
      project
    };
  }

  async getEnvironmentsByProject(projectId: string): Promise<EnvironmentWithUser[]> {
    const environments = await this.getEnvironments();
    return environments.filter(env => env.projectId === projectId);
  }

  async updateEnvironment(id: string, updates: Partial<Environment>): Promise<Environment> {
    const existing = this.environments.get(id);
    if (!existing) {
      throw new Error(`Environment ${id} not found`);
    }

    const updated: Environment = {
      ...existing,
      ...updates,
      updatedAt: new Date()
    };

    this.environments.set(id, updated);
    return updated;
  }

  async createEnvironment(insertEnvironment: InsertEnvironment): Promise<Environment> {
    const id = randomUUID();
    const environment: Environment = {
      ...insertEnvironment,
      id,
      updatedAt: new Date(),
      context: insertEnvironment.context || null,
      lastRelease: insertEnvironment.lastRelease || null,
      occupiedById: insertEnvironment.occupiedById || null,
      occupiedAt: insertEnvironment.occupiedAt || null
    };
    this.environments.set(id, environment);
    return environment;
  }

  // History
  async getHistory(limit = 50): Promise<History[]> {
    const histories = Array.from(this.history.values());
    return histories
      .sort((a, b) => b.timestamp!.getTime() - a.timestamp!.getTime())
      .slice(0, limit);
  }

  async addHistoryEntry(insertHistory: InsertHistory): Promise<History> {
    const id = randomUUID();
    const entry: History = {
      ...insertHistory,
      id,
      timestamp: new Date(),
      context: insertHistory.context || null
    };
    this.history.set(id, entry);
    return entry;
  }

  async getHistoryByUser(userId: string, limit = 20): Promise<History[]> {
    const histories = Array.from(this.history.values());
    return histories
      .filter(h => h.userId === userId)
      .sort((a, b) => b.timestamp!.getTime() - a.timestamp!.getTime())
      .slice(0, limit);
  }

  async releaseAllEnvironments(): Promise<number> {
    let count = 0;
    
    for (const env of Array.from(this.environments.values())) {
      if (env.status === 'OCCUPIED') {
        env.status = 'FREE';
        env.occupiedById = null;
        env.occupiedAt = null;
        env.context = null;
        env.updatedAt = new Date();
        count++;
      }
    }
    
    // Add history entry for auto-reset
    if (count > 0) {
      const historyEntry: History = {
        id: randomUUID(),
        environmentId: 'system',
        userId: 'system',
        action: 'AUTO_RESET',
        context: { description: `Released ${count} environments at midnight (Dublin timezone)` },
        timestamp: new Date()
      };
      this.history.set(historyEntry.id, historyEntry);
    }
    
    return count;
  }

  private setupMidnightReset() {
    const scheduleNextReset = () => {
      const now = new Date();
      const dublinTime = new Date(now.toLocaleString("en-US", { timeZone: "Europe/Dublin" }));
      
      // Calculate next midnight in Dublin
      const nextMidnight = new Date(dublinTime);
      nextMidnight.setDate(nextMidnight.getDate() + 1);
      nextMidnight.setHours(0, 0, 0, 0);
      
      // Convert back to local time for setTimeout
      const dublinMidnightUTC = new Date(nextMidnight.toLocaleString("en-US", { timeZone: "UTC" }));
      const timeUntilMidnight = dublinMidnightUTC.getTime() - Date.now();
      
      setTimeout(async () => {
        const releasedCount = await this.releaseAllEnvironments();
        console.log(`[MIDNIGHT RESET] Released ${releasedCount} environments at Dublin midnight`);
        
        // Schedule the next reset
        scheduleNextReset();
      }, timeUntilMidnight);
      
      console.log(`[MIDNIGHT RESET] Next reset scheduled in ${Math.round(timeUntilMidnight / 1000 / 60)} minutes`);
    };
    
    scheduleNextReset();
  }

  // Releases
  async getReleases(): Promise<Release[]> {
    return Array.from(this.releases.values())
      .sort((a, b) => (b.createdAt ? new Date(b.createdAt).getTime() : 0) - (a.createdAt ? new Date(a.createdAt).getTime() : 0));
  }

  async getReleasesByEnvironment(environmentId: string): Promise<Release[]> {
    return Array.from(this.releases.values())
      .filter(r => r.environmentId === environmentId)
      .sort((a, b) => (b.createdAt ? new Date(b.createdAt).getTime() : 0) - (a.createdAt ? new Date(a.createdAt).getTime() : 0));
  }

  async createRelease(insertRelease: InsertRelease): Promise<Release> {
    const id = randomUUID();
    const release: Release = {
      ...insertRelease,
      id,
      status: insertRelease.status || 'PLANNED',
      version: insertRelease.version || null,
      commitUrl: insertRelease.commitUrl || null,
      pipelineUrl: insertRelease.pipelineUrl || null,
      createdAt: new Date(),
      updatedAt: new Date(),
      deployedAt: insertRelease.deployedAt || null
    };
    this.releases.set(id, release);
    return release;
  }
}

export const storage = new MemStorage();
