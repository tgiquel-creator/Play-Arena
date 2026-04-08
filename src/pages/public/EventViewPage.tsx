import { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useEventData } from "../../hooks/useEventData";
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Trophy, Users, Swords, Crown, ArrowLeft, Gamepad2, MapPin } from 'lucide-react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { TournamentBracket } from '@/components/public/TournamentBracket';
import { MatchPrediction } from '@/components/public/MatchPrediction';
export default function EventViewPage() {
  const { eventId } = useParams<{eventId: string;}>();
  const navigate = useNavigate();
  const { event, participants, teams, matches, isLoading, error, refetch } = useEventData(eventId);
  useEffect(() => {
    if (event) {
      document.title = `Play Arena | Événement : ${event.name}`;
    }
  }, [event]);
  const participantsMap = new Map(participants.map((p) => [p.id, p]));
  const teamsMap = new Map(teams.map((t) => [t.id, t.name]));
  const renderLoading = () => (
    <div className="w-full max-w-5xl mx-auto space-y-8 py-12">
      <Skeleton className="h-56 w-full rounded-2xl" />
      <div className="grid md:grid-cols-3 gap-8">
        <Skeleton className="h-64 w-full rounded-xl" />
        <Skeleton className="h-64 w-full md:col-span-2 rounded-xl" />
      </div>
    </div>
  );
  if (isLoading) {
    return (
      <main className="min-h-screen w-full bg-background p-4 sm:p-6 md:p-8">
        {renderLoading()}
      </main>
    );
  }
  if (error || !event) {
    return (
      <main className="min-h-screen w-full flex items-center justify-center bg-background p-4">
        <div className="text-center text-red-500">
          <h1 className="text-2xl font-bold">Erreur</h1>
          <p>{error || "Événement non trouvé."}</p>
          <Button variant="outline" className="mt-4" onClick={() => navigate('/')}>Retour à l'accueil</Button>
        </div>
      </main>
    );
  }
  return (
    <main className="min-h-screen w-full bg-background text-foreground p-4 sm:p-6 md:p-8 flex flex-col">
      <div className="absolute inset-0 -z-10 h-full w-full bg-background bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] dark:bg-[radial-gradient(#374151_1px,transparent_1px)] [background-size:24px_24px]"></div>
      <div className="w-full max-w-6xl mx-auto flex-grow mb-20">
        <div className="flex items-center justify-between mb-8">
          <Button variant="outline" size="sm" onClick={() => navigate(-1)} className="rounded-full">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Retour
          </Button>
          <div className="flex items-center gap-2 opacity-60">
            <Gamepad2 className="h-5 w-5 text-primary" />
            <span className="font-display font-bold text-lg text-gradient">Play Arena</span>
          </div>
        </div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="space-y-12"
        >
          <div className="relative w-full h-64 md:h-80 rounded-3xl overflow-hidden flex items-end p-8 text-white shadow-2xl">
            <div
              className="absolute inset-0 bg-cover bg-center transition-transform duration-700 hover:scale-105"
              style={{ backgroundImage: `url(${event.imageUrl || `https://source.unsplash.com/1200x400/?competition,gaming,${event.id}`})` }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
            <div className="relative z-10 space-y-2">
              <Badge className="bg-brand-purple hover:bg-brand-purple/90 mb-2">Compétition Active</Badge>
              <h1 className="text-4xl md:text-6xl font-black font-display tracking-tight leading-none">{event.name}</h1>
              <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-6 text-white/80 text-lg font-medium">
                <p>
                  {format(new Date(event.date), "EEEE d MMMM yyyy", { locale: fr })}
                  {event.time && ` à ${event.time}`}
                </p>
                {event.location && (
                  <p className="flex items-center gap-2">
                    <MapPin className="h-5 w-5" />
                    {event.location}
                  </p>
                )}
              </div>
            </div>
          </div>
          {event.isTournament && event.tournamentSize && (
            <section className="space-y-8">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-podium-gold/10 rounded-2xl border border-podium-gold/20">
                  <Trophy className="h-6 w-6 text-podium-gold" />
                </div>
                <div>
                  <h2 className="text-3xl font-bold font-display tracking-tight">Arbre de Tournoi</h2>
                  <p className="text-muted-foreground">Progression en temps réel de la compétition.</p>
                </div>
              </div>
              <TournamentBracket matches={matches} participants={participants} teams={teams} size={event.tournamentSize} />
            </section>
          )}
          <div className="grid lg:grid-cols-3 gap-10">
            <Card className="lg:col-span-1 rounded-2xl shadow-soft border-0 bg-card/60 backdrop-blur-md">
              <CardHeader>
                <CardTitle className="flex items-center gap-3 text-xl"><Users className="text-primary h-5 w-5" /> Participants</CardTitle>
                <CardDescription>{participants.length} athlètes enregistrés</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-5 max-h-[500px] overflow-y-auto pr-3 scrollbar-thin">
                  {participants.map((p) => (
                    <div key={p.id} className="flex items-center justify-between group">
                      <div className="flex items-center gap-3">
                        <Avatar className="h-10 w-10 border-2 border-background group-hover:border-primary/20 transition-all">
                          <AvatarFallback className="bg-muted text-muted-foreground font-bold">{p.name.charAt(0).toUpperCase()}</AvatarFallback>
                        </Avatar>
                        <div className="flex flex-col">
                          <span className="font-semibold">{p.name}</span>
                          <div className="flex items-center gap-3 text-[10px] uppercase font-bold tracking-wider">
                            <span className="text-green-500 flex items-center gap-1">{p.wins ?? 0} W</span>
                            <span className="text-red-500 flex items-center gap-1">{p.losses ?? 0} L</span>
                          </div>
                        </div>
                      </div>
                      {p.teamId && teamsMap.has(p.teamId) && (
                        <Badge variant="secondary" className="bg-muted/50 border-0">{teamsMap.get(p.teamId)}</Badge>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
            <Card className="lg:col-span-2 rounded-2xl shadow-soft border-0 bg-card/60 backdrop-blur-md overflow-hidden">
              <CardHeader>
                <CardTitle className="flex items-center gap-3 text-xl"><Swords className="text-primary h-5 w-5" /> Suivi des Matchs</CardTitle>
                <CardDescription>Résultats et pronostics de la communauté</CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                <Table>
                  <TableHeader className="bg-muted/30">
                    <TableRow>
                      <TableHead className="pl-6">Rencontre</TableHead>
                      <TableHead>Heure</TableHead>
                      <TableHead>Pronostics</TableHead>
                      <TableHead className="text-right pr-6">Résultat</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {matches.length > 0 ? matches.map((match) => (
                      <TableRow key={match.id} className="hover:bg-muted/20 transition-colors">
                        <TableCell className="pl-6 font-semibold">
                          {match.matchType === 'individual'
                            ? `${participantsMap.get(match.participant1Id!)?.name || 'TBD'} vs ${participantsMap.get(match.participant2Id!)?.name || 'TBD'}`
                            : `${teamsMap.get(match.team1Id!) || 'TBD'} vs ${teamsMap.get(match.team2Id!) || 'TBD'}`}
                        </TableCell>
                        <TableCell className="font-medium">
                          {match.time}
                        </TableCell>
                        <TableCell className="min-w-[180px]">
                          <MatchPrediction
                            matchId={match.id}
                            matchType={match.matchType}
                            participant1Id={match.participant1Id!}
                            participant2Id={match.participant2Id!}
                            team1Id={match.team1Id}
                            team2Id={match.team2Id}
                            team1Name={teamsMap.get(match.team1Id || '')}
                            team2Name={teamsMap.get(match.team2Id || '')}
                            participant1Votes={match.participant1Votes ?? 0}
                            participant2Votes={match.participant2Votes ?? 0}
                            currentUserVote={match.currentUserVote}
                            isFinished={!!match.winnerId}
                            onVoteSuccess={refetch}
                          />
                        </TableCell>
                        <TableCell className="text-right pr-6">
                          {match.winnerId ? (
                            <div className="flex items-center justify-end gap-2 text-podium-gold font-bold">
                              <Crown size={14} className="animate-pulse" />
                              <span className="truncate max-w-[120px]">
                                {match.matchType === 'individual' ? participantsMap.get(match.winnerId)?.name : teamsMap.get(match.winnerId)}
                              </span>
                            </div>
                          ) : (
                            <span className="text-muted-foreground text-xs font-bold uppercase tracking-widest">En attente</span>
                          )}
                        </TableCell>
                      </TableRow>
                    )) : (
                      <TableRow>
                        <TableCell colSpan={3} className="h-40 text-center text-muted-foreground">
                          L'arène est vide pour le moment. La compétition va bientôt commencer.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        </motion.div>
      </div>
      <footer className="w-full py-12 border-t glass-effect mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col items-center justify-center gap-4">
          <div className="flex items-center gap-2 opacity-40 grayscale">
            <Gamepad2 className="h-4 w-4" />
            <span className="font-display font-bold text-sm tracking-widest uppercase">Play Arena</span>
          </div>
          <p className="text-muted-foreground font-medium text-sm">
            Built with love by <span className="text-foreground font-bold">Théo</span>
          </p>
          <div className="flex gap-6 text-xs text-muted-foreground/60">
            <span>© 2025 Playground Arena</span>
            <span>Tous droits réservés</span>
          </div>
        </div>
      </footer>
    </main>
  );
}