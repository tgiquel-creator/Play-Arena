import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '@/lib/api-client';
import { PlayerProfile, Badge } from '@shared/types';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Progress } from '@/components/ui/progress';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Trophy, ArrowLeft } from 'lucide-react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
type ProfileWithBadges = Omit<PlayerProfile, 'badges'> & { badges: Badge[] };
export default function PlayerProfilePage() {
  const { email } = useParams<{email: string;}>();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<ProfileWithBadges | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    const fetchProfile = async () => {
      if (!email) return;
      setIsLoading(true);
      setError(null);
      try {
        const data = await api<ProfileWithBadges>(`/api/profiles/${email}`);
        setProfile(data);
        document.title = `Play Arena | Profil : ${data.name}`;
      } catch (err) {
        setError("Profil du joueur non trouvé.");
        document.title = "Play Arena | Profil non trouvé";
      } finally {
        setIsLoading(false);
      }
    };
    fetchProfile();
  }, [email]);
  const xpForNextLevel = (profile?.level ?? 1) * 500;
  const currentLevelXp = ((profile?.level ?? 1) - 1) * 500;
  const xpProgress = profile ? (profile.xp - currentLevelXp) / (xpForNextLevel - currentLevelXp) * 100 : 0;
  const renderLoading = () =>
  <div className="w-full max-w-4xl mx-auto space-y-8">
      <div className="flex items-center gap-6">
        <Skeleton className="h-24 w-24 rounded-full" />
        <div className="space-y-2 flex-grow">
          <Skeleton className="h-8 w-1/2" />
          <Skeleton className="h-6 w-1/4" />
          <Skeleton className="h-4 w-full" />
        </div>
      </div>
      <Skeleton className="h-64 w-full" />
    </div>;
  if (isLoading) {
    return <main className="min-h-screen w-full bg-background p-4 sm:p-6 md:p-8">{renderLoading()}</main>;
  }
  if (error || !profile) {
    return (
      <main className="min-h-screen w-full flex items-center justify-center bg-background p-4">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-500">Erreur</h1>
          <p>{error}</p>
          <Button variant="outline" onClick={() => navigate(-1)} className="mt-4">
            <ArrowLeft className="mr-2 h-4 w-4" />Retour en arrière
          </Button>
        </div>
      </main>);
  }
  return (
    <main className="min-h-screen w-full bg-background text-foreground p-4 sm:p-6 md:p-8">
      <div className="absolute inset-0 -z-10 h-full w-full bg-background bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] dark:bg-[radial-gradient(#374151_1px,transparent_1px)] [background-size:16px_16px]"></div>
      <div className="w-full max-w-4xl mx-auto">
        <Button variant="outline" size="sm" onClick={() => navigate(-1)} className="mb-8">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Retour en arrière
        </Button>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <header className="mb-12">
            <Card className="p-6">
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
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Trophy className="text-brand-purple" /> Badges Obtenus</CardTitle>
              <CardDescription>La collection de trophées et de réalisations du joueur.</CardDescription>
            </CardHeader>
            <CardContent>
              {profile.badges.length > 0 ?
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
                  <TooltipProvider>
                    {profile.badges.map((badge) =>
                  <Tooltip key={badge.id}>
                        <TooltipTrigger>
                          <motion.div
                        whileHover={{ scale: 1.1, rotate: 5 }}
                        className="flex flex-col items-center text-center p-4 rounded-lg bg-muted/50">
                            <img src={badge.iconUrl} alt={badge.name} className="w-20 h-20 object-contain mb-2" />
                            <p className="font-semibold text-sm">{badge.name}</p>
                          </motion.div>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p className="max-w-xs">{badge.description}</p>
                        </TooltipContent>
                      </Tooltip>
                  )}
                  </TooltipProvider>
                </div> :
              <div className="text-center py-16 border-2 border-dashed rounded-lg">
                  <h3 className="text-xl font-semibold">Aucun badge pour le moment</h3>
                  <p className="text-muted-foreground mt-2">Participez à plus d'événements pour en gagner !</p>
                </div>
              }
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </main>);
}