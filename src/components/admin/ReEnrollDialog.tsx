import { useState, useEffect, useMemo } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { api } from '@/lib/api-client';
import { UniqueParticipant } from '@shared/types';
import { toast } from 'sonner';
interface ReEnrollDialogProps {
  isOpen: boolean;
  onClose: () => void;
  eventId: string;
  existingEmails: string[];
  onSuccess: () => void;
}
export function ReEnrollDialog({ isOpen, onClose, eventId, existingEmails, onSuccess }: ReEnrollDialogProps) {
  const [allParticipants, setAllParticipants] = useState<UniqueParticipant[]>([]);
  const [selectedEmails, setSelectedEmails] = useState<Set<string>>(new Set());
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  useEffect(() => {
    if (isOpen) {
      const fetchParticipants = async () => {
        setIsLoading(true);
        try {
          const data = await api<UniqueParticipant[]>('/api/participants/all');
          setAllParticipants(data);
        } catch (error) {
          toast.error("Impossible de charger la liste des participants.");
        } finally {
          setIsLoading(false);
        }
      };
      fetchParticipants();
    } else {
      // Reset state on close
      setSearchTerm('');
      setSelectedEmails(new Set());
    }
  }, [isOpen]);
  const handleSelectParticipant = (email: string, checked: boolean) => {
    setSelectedEmails(prev => {
      const newSet = new Set(prev);
      if (checked) {
        newSet.add(email);
      } else {
        newSet.delete(email);
      }
      return newSet;
    });
  };
  const filteredParticipants = useMemo(() => {
    return allParticipants
      .filter(p => !existingEmails.includes(p.email))
      .filter(p =>
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.email.toLowerCase().includes(searchTerm.toLowerCase())
      );
  }, [allParticipants, existingEmails, searchTerm]);
  const handleSubmit = async () => {
    if (selectedEmails.size === 0) {
      toast.info("Veuillez sélectionner au moins un participant.");
      return;
    }
    setIsSubmitting(true);
    try {
      await api(`/api/events/${eventId}/participants/bulk`, {
        method: 'POST',
        body: JSON.stringify({ emails: Array.from(selectedEmails) }),
      });
      toast.success(`${selectedEmails.size} participant(s) ajouté(s) avec succès !`);
      onSuccess();
      onClose();
    } catch (error) {
      toast.error("Échec de l'ajout des participants.");
    } finally {
      setIsSubmitting(false);
    }
  };
  const renderLoadingSkeleton = () => (
    <div className="space-y-4">
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="flex items-center space-x-4">
          <Skeleton className="h-4 w-4" />
          <div className="space-y-2">
            <Skeleton className="h-4 w-[250px]" />
            <Skeleton className="h-3 w-[200px]" />
          </div>
        </div>
      ))}
    </div>
  );
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Réinscrire des Participants</DialogTitle>
          <DialogDescription>
            Sélectionnez des participants existants pour les ajouter à cet événement.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <Input
            placeholder="Rechercher par nom ou e-mail..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <ScrollArea className="h-72 w-full rounded-md border p-4">
            {isLoading ? renderLoadingSkeleton() : (
              <div className="space-y-4">
                {filteredParticipants.length > 0 ? filteredParticipants.map(p => (
                  <div key={p.email} className="flex items-center space-x-3">
                    <Checkbox
                      id={p.email}
                      checked={selectedEmails.has(p.email)}
                      onCheckedChange={(checked) => handleSelectParticipant(p.email, !!checked)}
                    />
                    <Label htmlFor={p.email} className="flex flex-col">
                      <span>{p.name}</span>
                      <span className="text-xs text-muted-foreground">{p.email}</span>
                    </Label>
                  </div>
                )) : (
                  <p className="text-sm text-muted-foreground text-center">Aucun participant à réinscrire trouvé.</p>
                )}
              </div>
            )}
          </ScrollArea>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Annuler</Button>
          <Button onClick={handleSubmit} disabled={isSubmitting || selectedEmails.size === 0}>
            {isSubmitting ? "Ajout en cours..." : `Ajouter ${selectedEmails.size} participant(s)`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}