import { useState, useEffect, useCallback } from 'react';
import { api } from '@/lib/api-client';
import { PlayerProfile, Badge } from '@shared/types';
import { useParticipantAuthStore } from '@/stores/participantAuthStore';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Progress } from '@/components/ui/progress';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Trophy, Edit, BarChart, Calendar, Medal, Gamepad2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { ParticipantProfileForm } from '@/components/participant/ParticipantProfileForm';
import { toast } from 'sonner';
import { Badge as UiBadge } from '@/components/ui/badge';
type ProfileWithBadges = Omit<PlayerProfile, 'badges'> & { badges: Badge[] };
export default function ParticipantProfilePage() {
  const { participant, login } = useParticipantAuthStore();
  const [profile, setProfile] = useState<ProfileWithBadges | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const fetchProfile = useCallback(async () => {
    if (!participant?.email) return;
    setIsLoading(true);
    setError(null);
    try {
      const data = await api<ProfileWithBadges>(`/api/profiles/${participant.email}`);
      setProfile(data);
    } catch (err) {
      setError("Profil du joueur non trouvé.");
    } finally {
      setIsLoading(false);
    }
  }, [participant]);
  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);
  const handleProfileUpdateSuccess = (updatedProfile: PlayerProfile) => {
    login(updatedProfile); // Update the auth store
    fetchProfile(); // Refetch full profile with badges
    setIsEditModalOpen(false);
    toast.success("Profil mis à jour avec succès !");
  };
  const xpForNextLevel = (profile?.level ?? 1) * 500;
  const currentLevelXp = ((profile?.level ?? 1) - 1) * 500;
  const xpProgress = profile ? (profile.xp - currentLevelXp) / (xpForNextLevel - currentLevelXp) * 100 : 0;
  if (isLoading) {
    return <div className="max-w-4xl mx-auto"><Skeleton className="h-96 w-full" /></div>;
  }
  if (error || !profile) {
    return <div className="text-center text-red-500">{error || "Profil non trouvé."}</div>;
  }
  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-4xl mx-auto space-y-8"
      >
        <header>
          <Card className="p-6 relative">
            <Button size="icon" variant="outline" className="absolute top-4 right-4" onClick={() => setIsEditModalOpen(true)}>
              <Edit className="h-4 w-4" />
            </Button>
            <div className="flex flex-col sm:flex-row items-center gap-6">
              <Avatar className="h-24 w-24 text-4xl">
                <AvatarImage src={profile.avatarUrl} alt={profile.name} />
                <AvatarFallback>{profile.name.charAt(0).toUpperCase()}</AvatarFallback>
              </Avatar>
              <div className="flex-grow w-full text-center sm:text-left">
                <h1 className="text-4xl font-bold font-display text-gradient">{profile.name}</h1>
                <p className="text-muted-foreground">{profile.email}</p>
                <div className="mt-4">
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-bold text-primary">Niveau {profile.level}</span>
                    <span className="text-sm text-muted-foreground">{profile.xp} / {xpForNextLevel} XP</span>
                  </div>
                  <Progress value={xpProgress} className="w-full" />
                </div>
              </div>
            </div>
            {profile.bio && (
              <div className="mt-6 pt-6 border-t">
                <p className="text-muted-foreground italic">"{profile.bio}"</p>
              </div>
            )}
          </Card>
        </header>
        <div className="grid md:grid-cols-2 gap-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Gamepad2 className="text-brand-cyan" /> Sports & Performance</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {profile.sportsFavoris && profile.sportsFavoris.length > 0 && (
                <div>
                  <h4 className="font-semibold mb-2">Sports Favoris</h4>
                  <div className="flex flex-wrap gap-2">
                    {profile.sportsFavoris.map(sport => <UiBadge key={sport} variant="secondary">{sport}</UiBadge>)}
                  </div>
                </div>
              )}
              {profile.niveauxParSport && Object.keys(profile.niveauxParSport).length > 0 && (
                <div>
                  <h4 className="font-semibold mb-2 flex items-center gap-2"><BarChart size={16} /> Niveaux par Sport</h4>
                  <ul className="list-disc list-inside text-muted-foreground space-y-1">
                    {Object.entries(profile.niveauxParSport).map(([sport, level]) => <li key={sport}><strong>{sport}:</strong> {level}</li>)}
                  </ul>
                </div>
              )}
              {profile.recordsPersonnels && profile.recordsPersonnels.length > 0 && (
                <div>
                  <h4 className="font-semibold mb-2 flex items-center gap-2"><Medal size={16} /> Records Personnels</h4>
                  <ul className="list-disc list-inside text-muted-foreground space-y-1">
                    {profile.recordsPersonnels.map(record => <li key={record}>{record}</li>)}
                  </ul>
                </div>
              )}
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Calendar className="text-brand-green" /> Disponibilités Hebdomadaires</CardTitle>
            </CardHeader>
            <CardContent>
              {profile.disponibilitesHebdomadaires && Object.keys(profile.disponibilitesHebdomadaires).length > 0 ? (
                <ul className="list-disc list-inside text-muted-foreground space-y-1">
                  {Object.entries(profile.disponibilitesHebdomadaires).map(([day, time]) => <li key={day}><strong>{day}:</strong> {time}</li>)}
                </ul>
              ) : (
                <p className="text-muted-foreground">Aucune disponibilité sp��cifiée.</p>
              )}
            </CardContent>
          </Card>
        </div>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Trophy className="text-brand-purple" /> Badges Obtenus</CardTitle>
            <CardDescription>Votre collection de trophées et de réalisations.</CardDescription>
          </CardHeader>
          <CardContent>
            {profile.badges.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
                <TooltipProvider>
                  {profile.badges.map((badge) => (
                    <Tooltip key={badge.id}>
                      <TooltipTrigger>
                        <motion.div whileHover={{ scale: 1.1, rotate: 5 }} className="flex flex-col items-center text-center p-4 rounded-lg bg-muted/50">
                          <img src={badge.iconUrl} alt={badge.name} className="w-20 h-20 object-contain mb-2" />
                          <p className="font-semibold text-sm">{badge.name}</p>
                        </motion.div>
                      </TooltipTrigger>
                      <TooltipContent><p className="max-w-xs">{badge.description}</p></TooltipContent>
                    </Tooltip>
                  ))}
                </TooltipProvider>
              </div>
            ) : (
              <div className="text-center py-16 border-2 border-dashed rounded-lg">
                <h3 className="text-xl font-semibold">Aucun badge pour le moment</h3>
                <p className="text-muted-foreground mt-2">Participez à des événements pour en gagner !</p>
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>
      <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Modifier votre profil</DialogTitle>
            <DialogDescription>Personnalisez votre avatar et votre biographie.</DialogDescription>
          </DialogHeader>
          <ParticipantProfileForm
            profile={profile}
            onSuccess={handleProfileUpdateSuccess}
          />
        </DialogContent>
      </Dialog>
    </>
  );
}