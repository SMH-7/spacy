import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useEnvironments } from '@/contexts/EnvironmentContext';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { X } from 'lucide-react';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';

const createEnvironmentSchema = z.object({
  projectId: z.string().min(1, 'Project is required'),
  envType: z.string().min(1, 'Environment type is required'),
  status: z.literal('FREE'),
});

type CreateEnvironmentForm = z.infer<typeof createEnvironmentSchema>;

interface CreateEnvironmentModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CreateEnvironmentModal({ isOpen, onClose }: CreateEnvironmentModalProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { projects } = useEnvironments();

  const form = useForm<CreateEnvironmentForm>({
    resolver: zodResolver(createEnvironmentSchema),
    defaultValues: {
      projectId: '',
      envType: '',
      status: 'FREE',
    }
  });

  const createMutation = useMutation({
    mutationFn: async (data: CreateEnvironmentForm) => {
      const response = await apiRequest('POST', '/api/environments', {
        ...data,
        occupiedById: null,
        occupiedAt: null,
        context: null,
        lastRelease: null
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/environments'] });
      toast({
        title: "Environment Created",
        description: "Your environment has been created successfully.",
      });
      form.reset();
      onClose();
    },
    onError: (error) => {
      toast({
        title: "Creation Failed",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  const handleSubmit = (data: CreateEnvironmentForm) => {
    createMutation.mutate(data);
  };

  const handleClose = () => {
    if (createMutation.isPending) return;
    form.reset();
    onClose();
  };

  const selectedProject = projects.find(p => p.id === form.watch('projectId'));

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="w-[95vw] max-w-md" data-testid="modal-create-environment">
        <DialogHeader>
          <div className="flex justify-between items-center">
            <DialogTitle data-testid="heading-create-environment">Create New Environment</DialogTitle>
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={handleClose}
              disabled={createMutation.isPending}
              data-testid="button-close-modal"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        </DialogHeader>
        <DialogDescription>
          Add a new environment to an existing project
        </DialogDescription>
        
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="projectId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Project</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value} disabled={createMutation.isPending}>
                    <FormControl>
                      <SelectTrigger data-testid="select-project">
                        <SelectValue placeholder="Select a project" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {projects.map(project => (
                        <SelectItem key={project.id} value={project.id}>
                          {project.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="envType"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Environment Type</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value} disabled={createMutation.isPending || !selectedProject}>
                    <FormControl>
                      <SelectTrigger data-testid="select-environment-type">
                        <SelectValue placeholder="Select environment type" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {selectedProject?.environments.map(envType => (
                        <SelectItem key={envType} value={envType}>
                          {envType.toUpperCase()} - {envType === 'dev' ? 'Development' : 
                           envType === 'sit' ? 'System Integration Testing' :
                           envType === 'uat' ? 'User Acceptance Testing' : 
                           envType === 'prod' ? 'Production' : envType}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <div className="flex space-x-3 mt-6">
              <Button 
                type="button"
                variant="outline" 
                className="flex-1" 
                onClick={handleClose}
                disabled={createMutation.isPending}
                data-testid="button-cancel-create"
              >
                Cancel
              </Button>
              <Button 
                type="submit"
                className="flex-1 google-button" 
                disabled={createMutation.isPending}
                data-testid="button-confirm-create"
              >
                {createMutation.isPending ? 'Creating...' : 'Create Environment'}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}