import { useEnvironments } from '@/contexts/EnvironmentContext';
import { EnvironmentCard } from './EnvironmentCard';
import { TimeUtils } from '@/services/timeUtils';
import { useIsMobile } from '@/hooks/use-mobile';

interface StatusBoardProps {
  onReserveClick: (envId: string) => void;
}

export function StatusBoard({ onReserveClick }: StatusBoardProps) {
  const { environments, isLoading } = useEnvironments();
  const isMobile = useIsMobile();

  if (isLoading) {
    return (
      <div className={`grid gap-4 ${isMobile ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6'}`}>
        {[...Array(6)].map((_, i) => (
          <div key={i} className="bg-card border border-border rounded-lg p-6 animate-pulse">
            <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
            <div className="h-3 bg-muted rounded w-1/2 mb-4"></div>
            <div className="h-8 bg-muted rounded w-full"></div>
          </div>
        ))}
      </div>
    );
  }

  const stats = {
    free: environments.filter(env => env.status === 'FREE').length,
    occupied: environments.filter(env => env.status === 'OCCUPIED').length,
    deploying: environments.filter(env => env.status === 'DEPLOYING').length,
    total: environments.length
  };

  return (
    <div>
      {/* Status Overview */}
      <div className="mb-8">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-4 gap-2">
          <h2 className="text-xl sm:text-2xl font-bold text-foreground" data-testid="heading-environment-status">
            Environment Status
          </h2>
          <div className="flex items-center space-x-2 text-xs sm:text-sm text-muted-foreground">
            <span>Auto-reset:</span>
            <span className="font-medium" data-testid="text-auto-reset-time">
              Tonight at midnight (Dublin)
            </span>
          </div>
        </div>
        
        {/* Quick Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mb-6">
          <div className="bg-card p-3 sm:p-4 rounded-lg border border-border">
            <div className="text-xl sm:text-2xl font-bold text-google-green" data-testid="stat-free-count">
              {stats.free}
            </div>
            <div className="text-xs sm:text-sm text-muted-foreground">Free</div>
          </div>
          <div className="bg-card p-3 sm:p-4 rounded-lg border border-border">
            <div className="text-xl sm:text-2xl font-bold text-google-yellow" data-testid="stat-occupied-count">
              {stats.occupied}
            </div>
            <div className="text-sm text-muted-foreground">Occupied</div>
          </div>
          <div className="bg-card p-3 sm:p-4 rounded-lg border border-border">
            <div className="text-xl sm:text-2xl font-bold text-google-blue" data-testid="stat-deploying-count">
              {stats.deploying}
            </div>
            <div className="text-sm text-muted-foreground">Deploying</div>
          </div>
          <div className="bg-card p-3 sm:p-4 rounded-lg border border-border">
            <div className="text-xl sm:text-2xl font-bold text-foreground" data-testid="stat-total-count">
              {stats.total}
            </div>
            <div className="text-sm text-muted-foreground">Total</div>
          </div>
        </div>
      </div>

      {/* Environment Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6" data-testid="grid-environments">
        {environments.length === 0 ? (
          <div className="col-span-full text-center py-12">
            <p className="text-muted-foreground">No environments available</p>
          </div>
        ) : (
          environments.map(environment => (
            <EnvironmentCard
              key={environment.id}
              environment={environment}
              onReserve={onReserveClick}
            />
          ))
        )}
      </div>
    </div>
  );
}
