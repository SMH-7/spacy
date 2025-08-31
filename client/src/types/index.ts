export * from "@shared/schema";

export interface ReservationDetails {
  description?: string;
  ticketId?: string;
  pipelineUrl?: string;
}

export interface UserSettings {
  email: string;
  displayName: string;
}

export type EnvironmentStatus = 'FREE' | 'OCCUPIED' | 'DEPLOYING';
