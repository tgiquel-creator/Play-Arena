import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Trophy, Zap, AlertCircle, RotateCcw } from 'lucide-react';
import { api } from '@/lib/api-client';
import { toast } from 'sonner';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
interface TournamentSettingsProps {
  eventId: string;
  participantCount: number;
  teamCount: number;
  onInitialized: () => void;
  status?: string;
}
export function TournamentSettings({ eventId, participantCount, teamCount, onInitialized, status }: TournamentSettingsProps) {
  const [matchType, setMatchType] = useState<'individual' | 'team'>('individual');
  const [size, setSize] = useState('8');
  const [isInitializing, setIsInitializing] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const currentCount = matchType === 'individual' ? participantCount : teamCount;
  const isEnough = currentCount >= parseInt(size, 10) / 2;
  const handleInitialize = async () => {
    setIsInitializing(true);
    try {
      await api(`/api/events/${eventId}/tournament/initialize`, {
        method: 'POST',
        body: JSON.stringify({ matchType, size: parseInt(size, 10) }),
      });
      toast.success("Tournoi initialisé ! Le premier tour a été généré.");
      onInitialized();
    } catch (error) {
      toast.error("Échec de l'initialisation.");
    } finally {
      setIsInitializing(false);
    }
  };
  const handleReset = async () => {
    setIsResetting(true);
    try {
      await api(`/api/events/${eventId}/tournament`, { method: 'DELETE' });
      toast.success("Tournoi réinitialisé.");
      onInitialized();
    } catch (error) {
      toast.error("Échec de la réinitialisation.");
    } finally {
      setIsResetting(false);
    }
  };
  return (
    <Card className="border-brand-purple/20 shadow-glow">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Trophy className="text-podium-gold" />
          Configuration du Tournoi
        </CardTitle>
        <CardDescription>
          Transformez cet événement en tournoi à élimination directe.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {status === 'active' || status === 'finished' ? (
          <div className="space-y-6">
            <div className="p-4 bg-green-500/10 text-green-600 rounded-lg flex items-center gap-2 border border-green-500/20">
              <Zap className="h-5 w-5" />
              <span>Le tournoi est actuellement <strong>{status === 'active' ? 'en cours' : 'terminé'}</strong>.</span>
            </div>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="outline" className="w-full text-destructive border-destructive/20 hover:bg-destructive/10">
                  <RotateCcw className="mr-2 h-4 w-4" />
                  Réinitialiser le Tournoi
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Réinitialiser l'arbre du tournoi ?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Cette action supprimera tous les matchs du tournoi et remettra le statut à 'Configuration'. 
                    Les inscriptions des participants resteront inchangées.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Annuler</AlertDialogCancel>
                  <AlertDialogAction onClick={handleReset} className="bg-destructive hover:bg-destructive/90" disabled={isResetting}>
                    {isResetting ? "Réinitialisation..." : "Confirmer la réinitialisation"}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Type de Compétition</Label>
                <Select value={matchType} onValueChange={(v) => setMatchType(v as any)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="individual">Individuel</SelectItem>
                    <SelectItem value="team">Équipe</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Taille de l'Arbre</Label>
                <Select value={size} onValueChange={setSize}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="4">Top 4 (Demi-finales)</SelectItem>
                    <SelectItem value="8">Top 8 (Quarts)</SelectItem>
                    <SelectItem value="16">Top 16 (Huitièmes)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className={`p-4 rounded-lg flex items-start gap-3 border ${isEnough ? 'bg-muted border-muted-foreground/10' : 'bg-destructive/10 border-destructive/20'}`}>
              <AlertCircle className={`h-5 w-5 mt-0.5 ${isEnough ? 'text-muted-foreground' : 'text-destructive'}`} />
              <div className="text-sm">
                <p className="font-semibold">Statut des inscriptions</p>
                <p className={isEnough ? 'text-muted-foreground' : 'text-destructive'}>
                  {currentCount} {matchType === 'individual' ? 'participants' : 'équipes'} inscrit(s).
                  Minimum requis pour un arbre de {size}: {parseInt(size, 10) / 2}.
                </p>
              </div>
            </div>
            <Button
              className="w-full btn-gradient"
              disabled={!isEnough || isInitializing}
              onClick={handleInitialize}
            >
              {isInitializing ? "Initialisation..." : "Générer l'Arbre du Tournoi"}
            </Button>
          </>
        )}
      </CardContent>
    </Card>
  );
}