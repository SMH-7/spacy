import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { UserProvider } from "@/contexts/UserContext";
import { EnvironmentProvider } from "@/contexts/EnvironmentContext";
import { useUser } from "@/contexts/UserContext";
import Dashboard from "@/pages/Dashboard";
import NotFound from "@/pages/not-found";

function AppWithProviders() {
  const { user } = useUser();
  
  return (
    <EnvironmentProvider userId={user?.id}>
      <Switch>
        <Route path="/" component={Dashboard} />
        <Route component={NotFound} />
      </Switch>
    </EnvironmentProvider>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <UserProvider>
          <AppWithProviders />
        </UserProvider>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
