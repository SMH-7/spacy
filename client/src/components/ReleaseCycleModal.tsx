import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { X, Plus, Package, ExternalLink, Calendar, GitCommit } from 'lucide-react';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { useEnvironments } from '@/contexts/EnvironmentContext';
import type { Release } from '@shared/schema';

const createReleaseSchema = z.object({
  environmentId: z.string().min(1, 'Environment is required'),
  version: z.string().optional(),
  commitUrl: z.string().url('Must be a valid URL').optional().or(z.literal('')),
  pipelineUrl: z.string().url('Must be a valid URL').optional().or(z.literal('')),
  status: z.enum(['PLANNED', 'DEPLOYED', 'FAILED']),
});

type CreateReleaseForm = z.infer<typeof createReleaseSchema>;

interface ReleaseCycleModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ReleaseCycleModal({ isOpen, onClose }: ReleaseCycleModalProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { environments } = useEnvironments();
  const [activeTab, setActiveTab] = useState('view');

  const { data: releases = [], isLoading } = useQuery<Release[]>({
    queryKey: ['/api/releases'],
    enabled: isOpen
  });

  const form = useForm<CreateReleaseForm>({
    resolver: zodResolver(createReleaseSchema),
    defaultValues: {
      environmentId: '',
      version: '',
      commitUrl: '',
      pipelineUrl: '',
      status: 'PLANNED',
    }
  });

  const createMutation = useMutation({
    mutationFn: async (data: CreateReleaseForm) => {
      const cleanData = {
        ...data,
        commitUrl: data.commitUrl || undefined,
        pipelineUrl: data.pipelineUrl || undefined,
        version: data.version || undefined,
        deployedAt: data.status === 'DEPLOYED' ? new Date() : undefined
      };
      const response = await apiRequest('POST', '/api/releases', cleanData);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/releases'] });
      queryClient.invalidateQueries({ queryKey: ['/api/environments'] });
      toast({
        title: "Release Created",
        description: "Release information has been saved successfully.",
      });
      form.reset();
      setActiveTab('view');
    },
    onError: (error) => {
      toast({
        title: "Creation Failed", 
        description: error.message,
        variant: "destructive"
      });
    }
  });

  const handleSubmit = (data: CreateReleaseForm) => {
    createMutation.mutate(data);
  };

  const handleClose = () => {
    if (createMutation.isPending) return;
    form.reset();
    setActiveTab('view');
    onClose();
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, "default" | "secondary" | "destructive"> = {
      PLANNED: 'secondary',
      DEPLOYED: 'default',
      FAILED: 'destructive'
    };
    return <Badge variant={variants[status] || 'secondary'}>{status}</Badge>;
  };

  const getEnvironmentName = (envId: string) => {
    const env = environments.find(e => e.id === envId);
    return env ? `${env.project?.name} ${env.envType.toUpperCase()}` : 'Unknown Environment';
  };

  const formatDate = (date: string | Date) => {
    return new Date(date).toLocaleDateString('en-IE', { 
      day: 'numeric', 
      month: 'short', 
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const upcomingReleases = releases.filter((r: Release) => r.status === 'PLANNED');
  const currentReleases = releases.filter((r: Release) => r.status === 'DEPLOYED');

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="w-[95vw] max-w-2xl max-h-[85vh] sm:max-h-[80vh] overflow-hidden" data-testid="modal-release-cycle">
        <DialogHeader>
          <DialogTitle data-testid="heading-release-cycle">
            <Package className="w-5 h-5 inline mr-2" />
            Release Cycle Management
          </DialogTitle>
          <DialogDescription>
            Track and manage upcoming and current releases across all environments
          </DialogDescription>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 overflow-hidden">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="view" data-testid="tab-view-releases">View Releases</TabsTrigger>
            <TabsTrigger value="create" data-testid="tab-create-release">Add Release</TabsTrigger>
          </TabsList>

          <TabsContent value="view" className="overflow-y-auto max-h-[45vh] sm:max-h-[50vh] mt-4">
            {isLoading ? (
              <div className="space-y-4">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="h-20 bg-muted rounded animate-pulse" />
                ))}
              </div>
            ) : (
              <div className="space-y-6">
                {/* Upcoming Releases */}
                <div>
                  <h3 className="text-lg font-semibold mb-3 flex items-center">
                    <Calendar className="w-4 h-4 mr-2" />
                    Upcoming Releases ({upcomingReleases.length})
                  </h3>
                  {upcomingReleases.length === 0 ? (
                    <p className="text-muted-foreground text-sm">No upcoming releases planned</p>
                  ) : (
                    <div className="space-y-3">
                      {upcomingReleases.map((release: Release) => (
                        <Card key={release.id} className="border-l-4 border-l-blue-500">
                          <CardContent className="p-4">
                            <div className="flex justify-between items-start">
                              <div>
                                <div className="font-medium">{getEnvironmentName(release.environmentId)}</div>
                                {release.version && (
                                  <div className="text-sm text-muted-foreground">Version: {release.version}</div>
                                )}
                                <div className="text-xs text-muted-foreground mt-1">
                                  Created {formatDate(release.createdAt!)}
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                {getStatusBadge(release.status)}
                                <div className="flex gap-1">
                                  {release.commitUrl && (
                                    <Button variant="ghost" size="sm" asChild>
                                      <a href={release.commitUrl} target="_blank" rel="noopener noreferrer">
                                        <GitCommit className="w-3 h-3" />
                                      </a>
                                    </Button>
                                  )}
                                  {release.pipelineUrl && (
                                    <Button variant="ghost" size="sm" asChild>
                                      <a href={release.pipelineUrl} target="_blank" rel="noopener noreferrer">
                                        <ExternalLink className="w-3 h-3" />
                                      </a>
                                    </Button>
                                  )}
                                </div>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}
                </div>

                {/* Current Releases */}
                <div>
                  <h3 className="text-lg font-semibold mb-3 flex items-center">
                    <Package className="w-4 h-4 mr-2" />
                    Current Releases ({currentReleases.length})
                  </h3>
                  {currentReleases.length === 0 ? (
                    <p className="text-muted-foreground text-sm">No current deployments</p>
                  ) : (
                    <div className="space-y-3">
                      {currentReleases.map((release: Release) => (
                        <Card key={release.id} className="border-l-4 border-l-green-500">
                          <CardContent className="p-4">
                            <div className="flex justify-between items-start">
                              <div>
                                <div className="font-medium">{getEnvironmentName(release.environmentId)}</div>
                                {release.version && (
                                  <div className="text-sm text-muted-foreground">Version: {release.version}</div>
                                )}
                                <div className="text-xs text-muted-foreground mt-1">
                                  Deployed {formatDate(release.deployedAt || release.createdAt!)}
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                {getStatusBadge(release.status)}
                                <div className="flex gap-1">
                                  {release.commitUrl && (
                                    <Button variant="ghost" size="sm" asChild>
                                      <a href={release.commitUrl} target="_blank" rel="noopener noreferrer">
                                        <GitCommit className="w-3 h-3" />
                                      </a>
                                    </Button>
                                  )}
                                  {release.pipelineUrl && (
                                    <Button variant="ghost" size="sm" asChild>
                                      <a href={release.pipelineUrl} target="_blank" rel="noopener noreferrer">
                                        <ExternalLink className="w-3 h-3" />
                                      </a>
                                    </Button>
                                  )}
                                </div>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </TabsContent>

          <TabsContent value="create" className="mt-4">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="environmentId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Environment</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value} disabled={createMutation.isPending}>
                        <FormControl>
                          <SelectTrigger data-testid="select-environment">
                            <SelectValue placeholder="Select environment" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {environments.map(env => (
                            <SelectItem key={env.id} value={env.id}>
                              {env.project?.name} {env.envType.toUpperCase()}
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
                  name="status"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Release Status</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value} disabled={createMutation.isPending}>
                        <FormControl>
                          <SelectTrigger data-testid="select-status">
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="PLANNED">Planned</SelectItem>
                          <SelectItem value="DEPLOYED">Deployed</SelectItem>
                          <SelectItem value="FAILED">Failed</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="version"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Version <span className="text-muted-foreground">(optional)</span></FormLabel>
                      <FormControl>
                        <Input
                          placeholder="e.g., v1.2.3, release-2025-01"
                          {...field}
                          disabled={createMutation.isPending}
                          data-testid="input-version"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="commitUrl"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Commit URL <span className="text-muted-foreground">(optional)</span></FormLabel>
                      <FormControl>
                        <Input
                          placeholder="https://github.com/company/repo/commit/abc123"
                          {...field}
                          disabled={createMutation.isPending}
                          data-testid="input-commit-url"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="pipelineUrl"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Pipeline URL <span className="text-muted-foreground">(optional)</span></FormLabel>
                      <FormControl>
                        <Input
                          placeholder="https://jenkins.company.com/job/deploy-123"
                          {...field}
                          disabled={createMutation.isPending}
                          data-testid="input-pipeline-url"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="flex space-x-3 mt-6">
                  <Button 
                    type="button"
                    variant="outline" 
                    className="flex-1" 
                    onClick={() => setActiveTab('view')}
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
                    {createMutation.isPending ? 'Saving...' : 'Save Release'}
                  </Button>
                </div>
              </form>
            </Form>
          </TabsContent>
        </Tabs>

        <div className="flex justify-end mt-4">
          <Button variant="outline" onClick={handleClose} data-testid="button-close-modal">
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}