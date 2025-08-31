import { User, Project, EnvironmentWithUser, UserSettings } from "@/types";

const STORAGE_KEYS = {
  USER: 'env-tool-user',
  ENVIRONMENTS: 'env-tool-environments',
  PROJECTS: 'env-tool-projects',
  HISTORY: 'env-tool-history'
} as const;

export class LocalStorageService {
  // User management
  getUser(): User | null {
    try {
      const userData = localStorage.getItem(STORAGE_KEYS.USER);
      return userData ? JSON.parse(userData) : null;
    } catch {
      return null;
    }
  }

  saveUser(user: User): void {
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
  }

  clearUser(): void {
    localStorage.removeItem(STORAGE_KEYS.USER);
  }

  // Cache management for environments and projects
  cacheEnvironments(environments: EnvironmentWithUser[]): void {
    localStorage.setItem(STORAGE_KEYS.ENVIRONMENTS, JSON.stringify(environments));
  }

  getCachedEnvironments(): EnvironmentWithUser[] | null {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.ENVIRONMENTS);
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  }

  cacheProjects(projects: Project[]): void {
    localStorage.setItem(STORAGE_KEYS.PROJECTS, JSON.stringify(projects));
  }

  getCachedProjects(): Project[] | null {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.PROJECTS);
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  }

  // Settings
  getUserSettings(): UserSettings | null {
    const user = this.getUser();
    return user ? { email: user.email, displayName: user.displayName } : null;
  }

  clearAllCache(): void {
    localStorage.removeItem(STORAGE_KEYS.ENVIRONMENTS);
    localStorage.removeItem(STORAGE_KEYS.PROJECTS);
    localStorage.removeItem(STORAGE_KEYS.HISTORY);
  }
}

export const localStorageService = new LocalStorageService();
