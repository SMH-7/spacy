import { useUser } from '@/contexts/UserContext';
import { useEnvironments } from '@/contexts/EnvironmentContext';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { useIsMobile } from '@/hooks/use-mobile';
import { LinkGenerator } from '@/services/linkGenerator';
import { TimeUtils } from '@/services/timeUtils';
import type { EnvironmentWithUser } from '@shared/schema';

interface EnvironmentCardProps {
  environment: EnvironmentWithUser;
  onReserve: (envId: string) => void;
}

export function EnvironmentCard({ environment, onReserve }: EnvironmentCardProps) {
  const { user } = useUser();
  const { releaseEnvironment } = useEnvironments();
  const isMobile = useIsMobile();
  const linkGenerator = new LinkGenerator();

  const isOwnedByUser = environment.occupiedById === user?.id;
  const canInteract = environment.status === 'FREE' || isOwnedByUser;

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case 'FREE': return 'bg-google-green text-white';
      case 'OCCUPIED': return 'bg-google-yellow text-white';
      case 'DEPLOYING': return 'bg-google-blue text-white';
      default: return 'bg-gray-500 text-white';
    }
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(part => part[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const handleAction = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (environment.status === 'FREE') {
      onReserve(environment.id);
    } else if (isOwnedByUser) {
      releaseEnvironment(environment.id);
    }
  };

  const envName = `${environment.project?.name} ${environment.envType.toUpperCase()}`;
  const envDescription = `${environment.envType === 'dev' ? 'Development' : 
                          environment.envType === 'sit' ? 'System Integration Testing' :
                          environment.envType === 'pt' ? 'Pre-Production Testing' : 
                          'Production'} Environment`;

  return (
    <div 
      className={`environment-card bg-card border border-border rounded-lg shadow-sm transition-all duration-200 hover:shadow-lg p-4 sm:p-6 ${!isMobile ? 'hover:-translate-y-1' : ''} ${canInteract ? 'cursor-pointer' : ''}`}
      data-testid={`card-environment-${environment.id}`}
    >
      <div className="flex justify-between items-start mb-3 sm:mb-4">
        <div>
          <h3 className="text-base sm:text-lg font-semibold text-foreground leading-tight" data-testid={`text-env-name-${environment.id}`}>
            {envName}
          </h3>
          <p className="text-xs sm:text-sm text-muted-foreground" data-testid={`text-env-description-${environment.id}`}>
            {envDescription}
          </p>
        </div>
        <Badge 
          className={`status-badge ${getStatusBadgeClass(environment.status)}`}
          data-testid={`badge-status-${environment.id}`}
        >
          {environment.status}
        </Badge>
      </div>
      
      {environment.status === 'OCCUPIED' && environment.occupiedBy && (
        <div className="space-y-2 sm:space-y-3 mb-3 sm:mb-4">
          <div className="flex items-center space-x-2">
            <div className="w-5 h-5 sm:w-6 sm:h-6 bg-accent rounded-full flex items-center justify-center">
              <span className="text-xs font-medium text-accent-foreground" data-testid={`text-occupied-initials-${environment.id}`}>
                {getInitials(environment.occupiedBy.displayName)}
              </span>
            </div>
            <span className="text-xs sm:text-sm font-medium text-foreground" data-testid={`text-occupied-name-${environment.id}`}>
              {environment.occupiedBy.displayName}
            </span>
          </div>
          
          {(environment.context as any)?.description && (
            <div className="text-xs sm:text-sm text-muted-foreground" data-testid={`text-context-description-${environment.id}`}>
              {(environment.context as any).description}
            </div>
          )}
          
          <div className="flex items-center space-x-2 sm:space-x-4 text-xs sm:text-sm">
            {(environment.context as any)?.ticketId && (
              <span className="text-muted-foreground" data-testid={`text-ticket-${environment.id}`}>
                {(environment.context as any).ticketId}
              </span>
            )}
            {environment.occupiedAt && (
              <span className="text-muted-foreground" data-testid={`text-occupied-duration-${environment.id}`}>
                Started {TimeUtils.formatDuration(new Date(environment.occupiedAt))} ago
              </span>
            )}
          </div>
        </div>
      )}

      {environment.status === 'DEPLOYING' && environment.occupiedBy && (
        <div className="space-y-2 sm:space-y-3 mb-3 sm:mb-4">
          <div className="flex items-center space-x-2">
            <div className="w-5 h-5 sm:w-6 sm:h-6 bg-accent rounded-full flex items-center justify-center">
              <span className="text-xs font-medium text-accent-foreground">
                {getInitials(environment.occupiedBy.displayName)}
              </span>
            </div>
            <span className="text-xs sm:text-sm font-medium text-foreground">
              {environment.occupiedBy.displayName}
            </span>
          </div>
          
          {(environment.context as any)?.description && (
            <div className="text-xs sm:text-sm text-muted-foreground">
              {(environment.context as any).description}
            </div>
          )}
          
          <div className="flex items-center space-x-2 sm:space-x-4 text-xs sm:text-sm">
            {(environment.context as any)?.pipelineUrl && (
              <a 
                href={(environment.context as any).pipelineUrl} 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-primary hover:underline"
              >
                Pipeline
              </a>
            )}
            <span className="text-muted-foreground">Progress: 60%</span>
          </div>
          
          <Progress value={60} className="w-full" />
        </div>
      )}

      {environment.status === 'FREE' && (
        <div className="space-y-2 text-xs sm:text-sm text-muted-foreground mb-3 sm:mb-4">
          {environment.occupiedAt && (
            <div className="flex items-center justify-between">
              <span>Last used:</span>
              <span data-testid={`text-last-used-${environment.id}`}>
                {TimeUtils.formatRelativeTime(new Date(environment.occupiedAt))}
              </span>
            </div>
          )}
          {(environment.lastRelease as any)?.version && (
            <div className="flex items-center justify-between">
              <span>Last deploy:</span>
              <span data-testid={`text-last-deploy-${environment.id}`}>
                {(environment.lastRelease as any).version}
              </span>
            </div>
          )}
        </div>
      )}
      
      <Button
        className={`w-full h-12 sm:h-14 text-sm font-medium ${environment.status === 'FREE' ? 'google-button' : 'google-button-secondary'}`}
        onClick={handleAction}
        disabled={!canInteract || environment.status === 'DEPLOYING'}
        data-testid={`button-environment-action-${environment.id}`}
      >
        {environment.status === 'FREE' && 'Reserve Environment'}
        {environment.status === 'OCCUPIED' && !isOwnedByUser && `Occupied by ${environment.occupiedBy?.displayName}`}
        {environment.status === 'OCCUPIED' && isOwnedByUser && 'Release Environment'}
        {environment.status === 'DEPLOYING' && 'Deployment in Progress'}
      </Button>
    </div>
  );
}