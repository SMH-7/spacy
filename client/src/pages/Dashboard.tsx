import { useState } from 'react';
import { Header } from '@/components/Header';
import { StatusBoard } from '@/components/StatusBoard';
import { Sidebar } from '@/components/Sidebar';
import { ReserveModal } from '@/components/ReserveModal';
import { UserSetupModal } from '@/components/UserSetupModal';
import { useUser } from '@/contexts/UserContext';
import { useEnvironments } from '@/contexts/EnvironmentContext';
import { useIsMobile } from '@/hooks/use-mobile';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { User, History } from 'lucide-react';

export default function Dashboard() {
  const { user, isFirstTime } = useUser();
  const { environments } = useEnvironments();
  const isMobile = useIsMobile();
  const [isReserveModalOpen, setIsReserveModalOpen] = useState(false);
  const [selectedEnvironmentId, setSelectedEnvironmentId] = useState<string | undefined>();
  const [isMobileMyEnvsOpen, setIsMobileMyEnvsOpen] = useState(false);

  const handleReserveClick = (envId?: string) => {
    setSelectedEnvironmentId(envId);
    setIsReserveModalOpen(true);
  };

  const handleCloseReserveModal = () => {
    setIsReserveModalOpen(false);
    setSelectedEnvironmentId(undefined);
  };

  if (!user || isFirstTime) {
    return <UserSetupModal />;
  }

  return (
    <div className="min-h-screen bg-background" data-testid="page-dashboard">
      <Header />
      
      <div className="w-full px-3 sm:px-4 lg:px-8 py-4 sm:py-8 pb-20 sm:pb-8">
        <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          
          {/* Main Content */}
          <div className="lg:col-span-3">
            <StatusBoard onReserveClick={handleReserveClick} />
          </div>

          {/* Desktop Sidebar */}
          {!isMobile && (
            <div className="lg:col-span-1">
              <Sidebar onReserveClick={() => handleReserveClick()} />
            </div>
          )}
        </div>
      </div>
      </div>

      {/* Mobile Bottom Actions */}
      {isMobile && (
        <div className="fixed inset-x-0 bottom-0 bg-card border-t border-border p-4 pb-safe" data-testid="mobile-actions">
          <div className="grid grid-cols-2 gap-3">
            <Button 
              className="google-button h-12" 
              onClick={() => handleReserveClick()}
              data-testid="button-mobile-reserve"
            >
              Reserve Environment
            </Button>
            <Button 
              variant="outline" 
              className="h-12"
              onClick={() => setIsMobileMyEnvsOpen(true)}
              data-testid="button-mobile-my-envs"
            >
              <User className="w-4 h-4 mr-2" />
              My Environments
            </Button>
          </div>
        </div>
      )}

      {/* Mobile My Environments Sheet */}
      {isMobile && (
        <Sheet open={isMobileMyEnvsOpen} onOpenChange={setIsMobileMyEnvsOpen}>
          <SheetContent side="bottom" className="h-[70vh]">
            <SheetHeader>
              <SheetTitle>My Environments</SheetTitle>
            </SheetHeader>
            <div className="mt-6">
              <Sidebar onReserveClick={() => {
                setIsMobileMyEnvsOpen(false);
                handleReserveClick();
              }} />
            </div>
          </SheetContent>
        </Sheet>
      )}

      {/* Modals */}
      <ReserveModal
        isOpen={isReserveModalOpen}
        onClose={handleCloseReserveModal}
        selectedEnvironmentId={selectedEnvironmentId}
      />
    </div>
  );
}
