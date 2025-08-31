import { useUser } from '@/contexts/UserContext';
import { useEnvironments } from '@/contexts/EnvironmentContext';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { useIsMobile } from '@/hooks/use-mobile';
import { Plus, Menu } from 'lucide-react';
import { useState } from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { CreateProjectModal } from './CreateProjectModal';
import { CreateEnvironmentModal } from './CreateEnvironmentModal';
import { ReleaseCycleModal } from './ReleaseCycleModal';

export function Header() {
  const { user, switchUser } = useUser();
  const { projects, selectedProject, setSelectedProject } = useEnvironments();
  const isMobile = useIsMobile();
  const [isManageOpen, setIsManageOpen] = useState(false);
  const [isCreateProjectOpen, setIsCreateProjectOpen] = useState(false);
  const [isCreateEnvironmentOpen, setIsCreateEnvironmentOpen] = useState(false);
  const [isReleaseCycleOpen, setIsReleaseCycleOpen] = useState(false);

  if (!user) return null;

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(part => part[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <header className="bg-white border-b border-border shadow-sm sticky top-0 z-40" data-testid="header">
      <div className="w-full px-3 sm:px-4 lg:px-8">
        <div className="flex justify-between items-center h-14 sm:h-16">
          <div className="flex items-center space-x-2">
            <div className="w-7 h-7 sm:w-8 sm:h-8 bg-primary rounded-full flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-xs sm:text-sm">EM</span>
            </div>
            <h1 className={`font-bold text-foreground ${isMobile ? 'text-base' : 'text-xl'}`}>
              {isMobile ? 'EnvMgr' : 'Environment Manager'}
            </h1>
            
            {!isMobile && (
              <Select 
                value={selectedProject || "all"} 
                onValueChange={(value) => setSelectedProject(value === "all" ? null : value)}
              >
                <SelectTrigger className="ml-8 w-48" data-testid="select-project">
                  <SelectValue placeholder="Select project" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Projects</SelectItem>
                  {projects.map(project => (
                    <SelectItem key={project.id} value={project.id}>
                      {project.name} Project
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>

          <div className="flex items-center space-x-1 sm:space-x-3">
            {!isMobile && (
              <span className="text-sm text-muted-foreground" data-testid="text-user-name">
                {user.displayName}
              </span>
            )}
            <div className="w-7 h-7 sm:w-8 sm:h-8 bg-accent rounded-full flex items-center justify-center">
              <span className="text-accent-foreground text-xs sm:text-sm font-medium" data-testid="text-user-initials">
                {getInitials(user.displayName)}
              </span>
            </div>
            
            {isMobile ? (
              <Sheet open={isManageOpen} onOpenChange={setIsManageOpen}>
                <SheetTrigger asChild>
                  <Button variant="outline" size="sm" data-testid="button-mobile-menu" className="h-8 w-8 p-0">
                    <Menu className="w-4 h-4" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="right" className="w-full sm:w-80 max-w-sm">
                  <SheetHeader>
                    <SheetTitle>Manage</SheetTitle>
                  </SheetHeader>
                  <div className="mt-6 space-y-4">
                    <div>
                      <label className="text-sm font-medium mb-2 block">Current Project</label>
                      <Select 
                        value={selectedProject || "all"} 
                        onValueChange={(value) => setSelectedProject(value === "all" ? null : value)}
                      >
                        <SelectTrigger className="w-full" data-testid="select-project-mobile">
                          <SelectValue placeholder="Select project" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Projects</SelectItem>
                          {projects.map(project => (
                            <SelectItem key={project.id} value={project.id}>
                              {project.name} Project
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div className="pt-4 border-t">
                      <Button 
                        className="w-full mb-3 h-12"
                        variant="outline"
                        onClick={() => {
                          setIsCreateProjectOpen(true);
                          setIsManageOpen(false);
                        }}
                        data-testid="button-create-project"
                      >
                        <Plus className="w-4 h-4 mr-2" />
                        Create Project
                      </Button>
                      <Button 
                        className="w-full mb-3 h-12"
                        variant="outline"
                        onClick={() => {
                          setIsCreateEnvironmentOpen(true);
                          setIsManageOpen(false);
                        }}
                        data-testid="button-create-environment"
                      >
                        <Plus className="w-4 h-4 mr-2" />
                        Create Environment
                      </Button>
                      <Button 
                        className="w-full mb-3 h-12"
                        variant="outline"
                        onClick={() => {
                          setIsReleaseCycleOpen(true);
                          setIsManageOpen(false);
                        }}
                        data-testid="button-release-cycle-mobile"
                      >
                        <Plus className="w-4 h-4 mr-2" />
                        Release Cycle
                      </Button>
                    </div>
                    
                    <div className="pt-4 border-t">
                      <div className="text-sm text-muted-foreground mb-2">Signed in as</div>
                      <div className="text-sm font-medium mb-3">{user.displayName}</div>
                      <Button 
                        variant="outline" 
                        className="w-full h-12"
                        onClick={switchUser}
                        data-testid="button-switch-user-mobile"
                      >
                        Switch User
                      </Button>
                    </div>
                  </div>
                </SheetContent>
              </Sheet>
            ) : (
              <>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => setIsCreateProjectOpen(true)}
                  data-testid="button-create-project"
                  className="text-xs sm:text-sm px-2 sm:px-3"
                >
                  <Plus className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
                  Project
                </Button>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => setIsReleaseCycleOpen(true)}
                  data-testid="button-release-cycle"
                  className="text-xs sm:text-sm px-2 sm:px-3"
                >
                  <Plus className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
                  Release
                </Button>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={switchUser}
                  data-testid="button-switch-user"
                  className="text-xs sm:text-sm px-2 sm:px-3"
                >
                  Switch
                </Button>
              </>
            )}
          </div>
        </div>
      </div>
      
      {/* Modals */}
      <CreateProjectModal 
        isOpen={isCreateProjectOpen} 
        onClose={() => setIsCreateProjectOpen(false)} 
      />
      <CreateEnvironmentModal 
        isOpen={isCreateEnvironmentOpen} 
        onClose={() => setIsCreateEnvironmentOpen(false)} 
      />
      <ReleaseCycleModal 
        isOpen={isReleaseCycleOpen} 
        onClose={() => setIsReleaseCycleOpen(false)} 
      />
    </header>
  );
}