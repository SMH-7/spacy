import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useUser } from '@/contexts/UserContext';
import { useEnvironments } from '@/contexts/EnvironmentContext';
import { Button } from '@/components/ui/button';
import { History } from '@/types';
import { TimeUtils } from '@/services/timeUtils';

interface SidebarProps {
  onReserveClick: () => void;
}

export function Sidebar({ onReserveClick }: SidebarProps) {
  const { user } = useUser();
  const { environments, releaseAllEnvironments, releaseEnvironment } = useEnvironments();

  // Get user's environments
  const userEnvironments = environments.filter(env => env.occupiedById === user?.id);

  // Get recent activity
  const { data: recentActivity = [] } = useQuery<History[]>({
    queryKey: ['/api/history'],
    queryFn: () => fetch('/api/history?limit=5').then(res => res.json()),
    refetchInterval: 30000 // Refresh every 30 seconds
  });

  const handleReleaseAll = async () => {
    if (userEnvironments.length === 0) return;
    await releaseAllEnvironments();
  };

  const handleCopyLastDeployment = () => {
    // For now, just show a toast - this would copy the last deployment details
    // to clipboard or populate the reserve modal
    console.log('Copy last deployment - to be implemented');
  };

  return (
    <div className="space-y-6" data-testid="sidebar">
      
      {/* Quick Actions */}
      <div className="bg-card border border-border rounded-lg p-6">
        <h3 className="text-lg font-semibold text-foreground mb-4" data-testid="heading-quick-actions">
          Quick Actions
        </h3>
        <div className="space-y-3">
          <Button 
            className="google-button w-full" 
            onClick={onReserveClick}
            data-testid="button-reserve-environment"
          >
            Reserve Environment
          </Button>
          <Button 
            variant="outline" 
            className="w-full" 
            onClick={handleReleaseAll}
            disabled={userEnvironments.length === 0}
            data-testid="button-release-all"
          >
            Release All Mine ({userEnvironments.length})
          </Button>
          <Button 
            variant="outline" 
            className="w-full" 
            onClick={handleCopyLastDeployment}
            data-testid="button-copy-last-deployment"
          >
            Copy Last Deployment
          </Button>
        </div>
      </div>

      {/* My Environments */}
      <div className="bg-card border border-border rounded-lg p-6">
        <h3 className="text-lg font-semibold text-foreground mb-4" data-testid="heading-my-environments">
          My Environments
        </h3>
        <div className="space-y-3">
          {userEnvironments.length === 0 ? (
            <div className="text-sm text-muted-foreground text-center py-4" data-testid="text-no-environments">
              No environments reserved
            </div>
          ) : (
            userEnvironments.map(env => (
              <div 
                key={env.id} 
                className="flex items-center justify-between p-3 bg-muted rounded-md"
                data-testid={`item-my-environment-${env.id}`}
              >
                <div>
                  <div className="font-medium text-sm text-foreground">
                    {env.project?.name} {env.envType.toUpperCase()}
                  </div>
                  {env.occupiedAt && (
                    <div className="text-xs text-muted-foreground">
                      {TimeUtils.formatDuration(new Date(env.occupiedAt))}
                    </div>
                  )}
                </div>
                <Button 
                  variant="destructive" 
                  size="sm"
                  onClick={() => releaseEnvironment(env.id)}
                  data-testid={`button-release-${env.id}`}
                >
                  Release
                </Button>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-card border border-border rounded-lg p-6">
        <h3 className="text-lg font-semibold text-foreground mb-4" data-testid="heading-recent-activity">
          Recent Activity
        </h3>
        <div className="space-y-3">
          {recentActivity.length === 0 ? (
            <div className="text-sm text-muted-foreground text-center py-4">
              No recent activity
            </div>
          ) : (
            recentActivity.slice(0, 5).map(activity => (
              <div 
                key={activity.id} 
                className="history-item pl-3 py-2"
                data-testid={`item-activity-${activity.id}`}
              >
                <div className="text-sm font-medium text-foreground">
                  {activity.action} environment
                </div>
                <div className="text-xs text-muted-foreground">
                  {activity.timestamp && TimeUtils.formatRelativeTime(new Date(activity.timestamp))}
                </div>
              </div>
            ))
          )}
          
          {recentActivity.length > 0 && (
            <Button 
              variant="link" 
              className="w-full text-primary" 
              size="sm"
              data-testid="button-view-full-history"
            >
              View Full History
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
