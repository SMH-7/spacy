import { useState } from 'react';
import { useEnvironments } from '@/contexts/EnvironmentContext';
import { ReservationDetails } from '@/types';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { X } from 'lucide-react';

interface ReserveModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedEnvironmentId?: string;
}

export function ReserveModal({ isOpen, onClose, selectedEnvironmentId }: ReserveModalProps) {
  const { environments, reserveEnvironment } = useEnvironments();
  const [environmentId, setEnvironmentId] = useState(selectedEnvironmentId || '');
  const [description, setDescription] = useState('');
  const [ticketId, setTicketId] = useState('');
  const [pipelineUrl, setPipelineUrl] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const freeEnvironments = environments.filter(env => env.status === 'FREE');
  const selectedEnv = environments.find(env => env.id === environmentId);

  const handleSubmit = async () => {
    if (!environmentId) return;

    setIsSubmitting(true);
    try {
      const details: ReservationDetails = {};
      
      if (description.trim()) details.description = description.trim();
      if (ticketId.trim()) details.ticketId = ticketId.trim();
      if (pipelineUrl.trim()) details.pipelineUrl = pipelineUrl.trim();

      await reserveEnvironment(environmentId, Object.keys(details).length > 0 ? details : undefined);
      
      // Reset form
      setDescription('');
      setTicketId('');
      setPipelineUrl('');
      setEnvironmentId('');
      
      onClose();
    } catch (error) {
      // Error is handled by the context
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    if (isSubmitting) return;
    
    setDescription('');
    setTicketId('');
    setPipelineUrl('');
    setEnvironmentId(selectedEnvironmentId || '');
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="w-[95vw] max-w-md" data-testid="modal-reserve-environment">
        <DialogHeader>
          <DialogTitle data-testid="heading-reserve-environment">Reserve Environment</DialogTitle>
          <DialogDescription>
            Reserve an environment for your work. All fields are optional except environment selection.
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4">
          <div>
            <Label htmlFor="environment-select">Environment</Label>
            <Select 
              value={environmentId} 
              onValueChange={setEnvironmentId}
              disabled={!!selectedEnvironmentId || isSubmitting}
            >
              <SelectTrigger data-testid="select-environment">
                <SelectValue placeholder="Select an environment" />
              </SelectTrigger>
              <SelectContent>
                {freeEnvironments.length === 0 ? (
                  <div className="p-2 text-sm text-muted-foreground">No free environments available</div>
                ) : (
                  freeEnvironments.map(env => (
                    <SelectItem key={env.id} value={env.id}>
                      {env.project?.name} {env.envType.toUpperCase()}
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
          </div>
          
          <div>
            <Label htmlFor="description">
              What are you working on? <span className="text-muted-foreground">(optional)</span>
            </Label>
            <Input
              id="description"
              placeholder="e.g., Testing payment integration"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={isSubmitting}
              data-testid="input-description"
            />
          </div>
          
          <div>
            <Label htmlFor="ticket-id">
              Ticket ID <span className="text-muted-foreground">(optional)</span>
            </Label>
            <Input
              id="ticket-id"
              placeholder="e.g., JIRA-1234, #456"
              value={ticketId}
              onChange={(e) => setTicketId(e.target.value)}
              disabled={isSubmitting}
              data-testid="input-ticket-id"
            />
            <p className="text-xs text-muted-foreground mt-1">
              We'll create a link for you automatically
            </p>
          </div>
          
          <div>
            <Label htmlFor="pipeline-url">
              Pipeline URL <span className="text-muted-foreground">(optional)</span>
            </Label>
            <Input
              id="pipeline-url"
              type="url"
              placeholder="https://jenkins.company.com/job/..."
              value={pipelineUrl}
              onChange={(e) => setPipelineUrl(e.target.value)}
              disabled={isSubmitting}
              data-testid="input-pipeline-url"
            />
          </div>
        </div>
        
        <div className="flex space-x-3 mt-6">
          <Button 
            variant="outline" 
            className="flex-1" 
            onClick={handleClose}
            disabled={isSubmitting}
            data-testid="button-cancel-reservation"
          >
            Cancel
          </Button>
          <Button 
            className="flex-1 google-button" 
            onClick={handleSubmit}
            disabled={!environmentId || isSubmitting}
            data-testid="button-confirm-reservation"
          >
            {isSubmitting ? 'Reserving...' : 'Reserve Environment'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
