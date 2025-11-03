import { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Trophy, Users, User, RefreshCw, ArrowLeft } from 'lucide-react';
import { useEventData } from '@/hooks/useEventData';
import { Skeleton } from '@/components/ui/skeleton';
import { LeaderboardTable } from '@/components/public/LeaderboardTable';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { motion } from 'framer-motion';
export default function LeaderboardPage() {
  const { eventId } = useParams<{ eventId: string }>();
  const navigate = useNavigate();
  const { event, rankedParticipants, rankedTeams, isLoading, error, refetch } = useEventData(eventId);
  useEffect(() => {
    if (event) {
      document.title = `Play Arena | Classement : ${event.name}`;
    }
  }, [event]);
  useEffect(() => {
    const interval = setInterval(() => {
      refetch();
    }, 5000); // Poll every 5 seconds
    return () => clearInterval(interval);
  }, [refetch]);
  const renderLoading = () => (
    <div className="w-full max-w-4xl mx-auto space-y-8">
      <div className="text-center space-y-4">
        <Skeleton className="h-12 w-3/4 mx-auto" />
        <Skeleton className="h-6 w-1/2 mx-auto" />
      </div>
      <Skeleton className="h-10 w-64 mx-auto" />
      <Skeleton className="h-96 w-full" />
    </div>
  );
  if (isLoading && !event) {
    return (
      <main className="min-h-screen w-full bg-background p-4 sm:p-6 md:p-8">
        {renderLoading()}
      </main>
    );
  }
  if (error) {
    return (
      <main className="min-h-screen w-full flex items-center justify-center bg-background p-4">
        <div className="text-center text-red-500">
          <h1 className="text-2xl font-bold">Erreur</h1>
          <p>{error}</p>
        </div>
      </main>
    );
  }
  if (!event) {
    return (
      <main className="min-h-screen w-full flex items-center justify-center bg-background p-4">
        <div className="text-center">
          <h1 className="text-2xl font-bold">Événement non trouvé</h1>
        </div>
      </main>
    );
  }
  return (
    <main className="min-h-screen w-full bg-background text-foreground p-4 sm:p-6 md:p-8">
      <div className="absolute inset-0 -z-10 h-full w-full bg-background bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] dark:bg-[radial-gradient(#374151_1px,transparent_1px)] [background-size:16px_16px]"></div>
      <div className="w-full max-w-5xl mx-auto">
        <Button variant="outline" size="sm" onClick={() => navigate(-1)} className="mb-8">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Retour en arrière
        </Button>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <header className="text-center mb-12 space-y-4">
            <div className="flex justify-center items-center gap-4">
              <Trophy className="h-12 w-12 text-brand-purple" />
              <h1 className="text-5xl md:text-6xl font-bold font-display text-gradient">
                {event.name}
              </h1>
            </div>
            <p className="text-lg text-muted-foreground">
              {format(new Date(event.date), "EEEE d MMMM yyyy", { locale: fr })}
              {event.time && ` à ${event.time}`}
            </p>
            <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
              <RefreshCw className="h-4 w-4 animate-spin text-brand-green" style={{ animationDuration: '5s' }} />
              <span>Résultats en direct, rafra��chissement automatique</span>
            </div>
          </header>
          <Tabs defaultValue="individual" className="w-full">
            <TabsList className="grid w-full grid-cols-2 max-w-md mx-auto bg-muted/50">
              <TabsTrigger value="individual"><User className="mr-2 h-4 w-4" />Individuel</TabsTrigger>
              <TabsTrigger value="teams"><Users className="mr-2 h-4 w-4" />Équipes</TabsTrigger>
            </TabsList>
            <TabsContent value="individual" className="mt-8">
              <LeaderboardTable items={rankedParticipants} title="Classement Individuel" />
            </TabsContent>
            <TabsContent value="teams" className="mt-8">
              <LeaderboardTable items={rankedTeams} title="Classement par Équipe" />
            </TabsContent>
          </Tabs>
        </motion.div>
      </div>
      <footer className="mt-16 text-center text-muted-foreground/80">
        <p>Built with love by Théo</p>
      </footer>
    </main>
  );
}