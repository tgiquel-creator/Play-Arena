import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { api } from '@/lib/api-client';
import { Participant, Badge } from '@shared/types';
import { toast } from 'sonner';
interface AssignBadgeDialogProps {
  isOpen: boolean;
  onClose: () => void;
  participant: Participant | null;
  onSuccess: () => void;
}
export function AssignBadgeDialog({ isOpen, onClose, participant, onSuccess }: AssignBadgeDialogProps) {
  const [allBadges, setAllBadges] = useState<Badge[]>([]);
  const [selectedBadgeId, setSelectedBadgeId] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  useEffect(() => {
    if (isOpen) {
      const fetchBadges = async () => {
        setIsLoading(true);
        try {
          const data = await api<Badge[]>('/api/admin/badges');
          setAllBadges(data);
        } catch (error) {
          toast.error("Impossible de charger la liste des badges.");
        } finally {
          setIsLoading(false);
        }
      };
      fetchBadges();
    } else {
      setSelectedBadgeId('');
    }
  }, [isOpen]);
  const handleSubmit = async () => {
    if (!selectedBadgeId || !participant) {
      toast.info("Veuillez sélectionner un badge.");
      return;
    }
    setIsSubmitting(true);
    try {
      await api(`/api/profiles/${participant.email}/badges`, {
        method: 'POST',
        body: JSON.stringify({ badgeId: selectedBadgeId }),
      });
      toast.success(`Badge assigné à ${participant.name} avec succès !`);
      onSuccess();
      onClose();
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Échec de l'assignation du badge.";
      toast.error(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Assigner un Badge</DialogTitle>
          <DialogDescription>
            Sélectionnez un badge à assigner à <strong>{participant?.name}</strong>.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4">
          {isLoading ? (
            <Skeleton className="h-10 w-full" />
          ) : (
            <Select value={selectedBadgeId} onValueChange={setSelectedBadgeId}>
              <SelectTrigger>
                <SelectValue placeholder="Sélectionner un badge..." />
              </SelectTrigger>
              <SelectContent>
                {allBadges.length > 0 ? (
                  allBadges.map(badge => (
                    <SelectItem key={badge.id} value={badge.id}>
                      <div className="flex items-center gap-2">
                        <img src={badge.iconUrl} alt={badge.name} className="h-5 w-5 object-contain" />
                        <span>{badge.name}</span>
                      </div>
                    </SelectItem>
                  ))
                ) : (
                  <div className="p-4 text-center text-sm text-muted-foreground">Aucun badge disponible.</div>
                )}
              </SelectContent>
            </Select>
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Annuler</Button>
          <Button onClick={handleSubmit} disabled={isSubmitting || !selectedBadgeId}>
            {isSubmitting ? "Assignation..." : "Assigner le Badge"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}