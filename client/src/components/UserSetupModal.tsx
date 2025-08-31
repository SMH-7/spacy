import { useState } from 'react';
import { useUser } from '@/contexts/UserContext';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export function UserSetupModal() {
  const { setupUser, isFirstTime, isLoading } = useUser();
  const [email, setEmail] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!email.trim() || !displayName.trim()) return;

    setIsSubmitting(true);
    try {
      await setupUser({
        email: email.trim(),
        displayName: displayName.trim()
      });
    } catch (error) {
      // Error handling is done in the context
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && email.trim() && displayName.trim()) {
      handleSubmit();
    }
  };

  if (isLoading) return null;

  return (
    <Dialog open={isFirstTime} onOpenChange={() => {}}>
      <DialogContent 
        className="max-w-md" 
        data-testid="modal-user-setup"
      >
        <div className="text-center mb-6">
          <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-primary-foreground font-bold text-xl">EM</span>
          </div>
          <DialogTitle className="text-xl font-semibold text-foreground" data-testid="heading-welcome">
            Welcome to Environment Manager
          </DialogTitle>
          <p className="text-sm text-muted-foreground mt-2">
            Please set up your profile to get started
          </p>
        </div>
        
        <div className="space-y-4">
          <div>
            <Label htmlFor="email">Email Address</Label>
            <Input
              id="email"
              type="email"
              placeholder="john.doe@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onKeyPress={handleKeyPress}
              disabled={isSubmitting}
              data-testid="input-email"
            />
          </div>
          
          <div>
            <Label htmlFor="display-name">Display Name</Label>
            <Input
              id="display-name"
              type="text"
              placeholder="John Doe"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              onKeyPress={handleKeyPress}
              disabled={isSubmitting}
              data-testid="input-display-name"
            />
          </div>
        </div>
        
        <div className="mt-6">
          <Button 
            className="google-button w-full" 
            onClick={handleSubmit}
            disabled={!email.trim() || !displayName.trim() || isSubmitting}
            data-testid="button-setup-user"
          >
            {isSubmitting ? 'Setting up...' : 'Get Started'}
          </Button>
        </div>
        
        <div className="mt-4 text-center">
          <p className="text-xs text-muted-foreground">
            No passwords required. This is a trust-based system for your team.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
