import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Badge } from '@/components/ui/badge';
import { X, Plus } from 'lucide-react';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';

const createProjectSchema = z.object({
  name: z.string().min(1, 'Project name is required').max(50, 'Project name must be less than 50 characters'),
  environments: z.array(z.string()).min(1, 'At least one environment is required')
});

type CreateProjectForm = z.infer<typeof createProjectSchema>;

interface CreateProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CreateProjectModal({ isOpen, onClose }: CreateProjectModalProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [newEnvName, setNewEnvName] = useState('');

  const form = useForm<CreateProjectForm>({
    resolver: zodResolver(createProjectSchema),
    defaultValues: {
      name: '',
      environments: ['dev', 'sit', 'pt']
    }
  });

  const createMutation = useMutation({
    mutationFn: async (data: CreateProjectForm) => {
      const response = await apiRequest('POST', '/api/projects', data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/projects'] });
      queryClient.invalidateQueries({ queryKey: ['/api/environments'] });
      toast({
        title: "Project Created",
        description: "Your project has been created successfully.",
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

  const handleSubmit = (data: CreateProjectForm) => {
    createMutation.mutate(data);
  };

  const addEnvironment = () => {
    if (newEnvName.trim()) {
      const currentEnvs = form.getValues('environments');
      if (!currentEnvs.includes(newEnvName.trim().toLowerCase())) {
        form.setValue('environments', [...currentEnvs, newEnvName.trim().toLowerCase()]);
        setNewEnvName('');
      }
    }
  };

  const removeEnvironment = (envToRemove: string) => {
    const currentEnvs = form.getValues('environments');
    form.setValue('environments', currentEnvs.filter(env => env !== envToRemove));
  };

  const handleClose = () => {
    if (createMutation.isPending) return;
    form.reset();
    setNewEnvName('');
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="w-[95vw] max-w-md" data-testid="modal-create-project">
        <DialogHeader>
          <div className="flex justify-between items-center">
            <DialogTitle data-testid="heading-create-project">Create New Project</DialogTitle>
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
          Create a new project with custom environments
        </DialogDescription>
        
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Project Name</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="e.g., PRA, RFA, MyApp"
                      {...field}
                      disabled={createMutation.isPending}
                      data-testid="input-project-name"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <div>
              <Label>Environments</Label>
              <div className="flex gap-2 mt-2 mb-3">
                <Input
                  placeholder="Environment name (e.g., prod)"
                  value={newEnvName}
                  onChange={(e) => setNewEnvName(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addEnvironment())}
                  disabled={createMutation.isPending}
                  data-testid="input-environment-name"
                />
                <Button 
                  type="button" 
                  onClick={addEnvironment}
                  disabled={createMutation.isPending}
                  data-testid="button-add-environment"
                >
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {form.watch('environments').map((env) => (
                  <Badge key={env} variant="secondary" className="flex items-center gap-1">
                    {env}
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="h-auto p-0 ml-1"
                      onClick={() => removeEnvironment(env)}
                      disabled={createMutation.isPending}
                      data-testid={`button-remove-env-${env}`}
                    >
                      <X className="w-3 h-3" />
                    </Button>
                  </Badge>
                ))}
              </div>
            </div>

            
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
                {createMutation.isPending ? 'Creating...' : 'Create Project'}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}