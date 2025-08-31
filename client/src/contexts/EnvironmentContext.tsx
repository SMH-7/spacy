import { createContext, useContext, ReactNode, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { EnvironmentWithUser, Project, ReservationDetails } from '@/types';
import { apiRequest } from '@/lib/queryClient';
import { localStorageService } from '@/services/storage';
import { useToast } from '@/hooks/use-toast';

interface EnvironmentContextType {
  environments: EnvironmentWithUser[];
  projects: Project[];
  isLoading: boolean;
  selectedProject: string | null;
  setSelectedProject: (projectId: string | null) => void;
  reserveEnvironment: (envId: string, details?: ReservationDetails) => Promise<void>;
  releaseEnvironment: (envId: string) => Promise<void>;
  releaseAllEnvironments: () => Promise<void>;
  refetch: () => void;
}

const EnvironmentContext = createContext<EnvironmentContextType | undefined>(undefined);

export function EnvironmentProvider({ children, userId }: { children: ReactNode; userId?: string }) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Projects query
  const { data: projects = [] } = useQuery<Project[]>({
    queryKey: ['/api/projects'],
    initialData: () => localStorageService.getCachedProjects() || []
  });

  // Environments query
  const { data: environments = [], isLoading, refetch } = useQuery<EnvironmentWithUser[]>({
    queryKey: ['/api/environments'],
    initialData: () => localStorageService.getCachedEnvironments() || []
  });

  // Selected project state
  const [selectedProject, setSelectedProject] = useState<string | null>(null);

  // Reserve environment mutation
  const reserveMutation = useMutation({
    mutationFn: async ({ envId, details }: { envId: string; details?: ReservationDetails }) => {
      if (!userId) throw new Error('User not logged in');
      
      const response = await apiRequest('PATCH', `/api/environments/${envId}/reserve`, {
        userId,
        context: details
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/environments'] });
      toast({
        title: "Environment Reserved",
        description: "You have successfully reserved the environment.",
      });
    },
    onError: (error) => {
      toast({
        title: "Reservation Failed",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  // Release environment mutation
  const releaseMutation = useMutation({
    mutationFn: async (envId: string) => {
      if (!userId) throw new Error('User not logged in');
      
      const response = await apiRequest('PATCH', `/api/environments/${envId}/release`, {
        userId
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/environments'] });
      toast({
        title: "Environment Released",
        description: "The environment has been released and is now available.",
      });
    },
    onError: (error) => {
      toast({
        title: "Release Failed", 
        description: error.message,
        variant: "destructive"
      });
    }
  });

  // Release all environments mutation
  const releaseAllMutation = useMutation({
    mutationFn: async () => {
      if (!userId) throw new Error('User not logged in');
      
      const response = await apiRequest('POST', '/api/environments/release-all', {
        userId
      });
      return response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['/api/environments'] });
      toast({
        title: "All Environments Released",
        description: `Released ${data.released} environment(s).`,
      });
    },
    onError: (error) => {
      toast({
        title: "Release Failed",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  const reserveEnvironment = async (envId: string, details?: ReservationDetails) => {
    await reserveMutation.mutateAsync({ envId, details });
  };

  const releaseEnvironment = async (envId: string) => {
    await releaseMutation.mutateAsync(envId);
  };

  const releaseAllEnvironments = async () => {
    await releaseAllMutation.mutateAsync();
  };

  // Filter environments by selected project
  const filteredEnvironments = selectedProject 
    ? environments.filter(env => env.projectId === selectedProject)
    : environments;

  return (
    <EnvironmentContext.Provider value={{
      environments: filteredEnvironments,
      projects,
      isLoading,
      selectedProject,
      setSelectedProject,
      reserveEnvironment,
      releaseEnvironment,
      releaseAllEnvironments,
      refetch
    }}>
      {children}
    </EnvironmentContext.Provider>
  );
}

export function useEnvironments() {
  const context = useContext(EnvironmentContext);
  if (context === undefined) {
    throw new Error('useEnvironments must be used within an EnvironmentProvider');
  }
  return context;
}
