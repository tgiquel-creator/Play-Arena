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
import { Trophy, Users, Swords, Crown, TrendingUp, TrendingDown, ArrowLeft } from 'lucide-react';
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
  const renderLoading = () =>
  <div className="w-full max-w-5xl mx-auto space-y-8">
      <Skeleton className="h-48 w-full rounded-2xl" />
      <div className="grid md:grid-cols-3 gap-8">
        <Skeleton className="h-64 w-full" />
        <Skeleton className="h-64 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    </div>;
  if (isLoading) {
    return (
      <main className="min-h-screen w-full bg-background p-4 sm:p-6 md:p-8">
        {renderLoading()}
      </main>);
  }
  if (error || !event) {
    return (
      <main className="min-h-screen w-full flex items-center justify-center bg-background p-4">
        <div className="text-center text-red-500">
          <h1 className="text-2xl font-bold">Erreur</h1>
          <p>{error || "Événement non trouvé."}</p>
        </div>
      </main>);
  }
  return (
    <main className="min-h-screen w-full bg-background text-foreground p-4 sm:p-6 md:p-8">
      <div className="absolute inset-0 -z-10 h-full w-full bg-background bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] dark:bg-[radial-gradient(#374151_1px,transparent_1px)] [background-size:16px_16px]"></div>
      <div className="w-full max-w-6xl mx-auto">
        <Button variant="outline" size="sm" onClick={() => navigate(-1)} className="mb-8">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Retour en arrière
        </Button>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="space-y-12">
          <div className="relative w-full h-56 rounded-2xl overflow-hidden flex items-end p-8 text-white">
            <div
              className="absolute inset-0 bg-cover bg-center transition-transform duration-300 group-hover:scale-110"
              style={{ backgroundImage: `url(${event.imageUrl || `https://source.unsplash.com/1200x400/?competition,arena,${event.id}`})` }} />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
            <div className="relative z-10">
              <h1 className="text-5xl font-bold font-display">{event.name}</h1>
              <p className="text-white/80 text-lg mt-1">
                {format(new Date(event.date), "EEEE d MMMM yyyy", { locale: fr })}
              {event.time && ` à ${event.time}`}
            </p>
          </div>
        </div>

        {event.isTournament && event.tournamentSize && (
          <div className="space-y-6">
            <h2 className="text-3xl font-bold flex items-center gap-2">
              <Trophy className="text-podium-gold" />
              Arbre du Tournoi
            </h2>
            <TournamentBracket matches={matches} participants={participants} teams={teams} size={event.tournamentSize} />
          </div>
        )}

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          <Card className="lg:col-span-1">
            <CardHeader>
                <CardTitle className="flex items-center gap-2"><Users className="text-primary" /> Participants</CardTitle>
                <CardDescription>{participants.length} joueurs inscrits</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4 max-h-96 overflow-y-auto pr-2">
                  {participants.map((p) =>
                  <div key={p.id} className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Avatar className="h-8 w-8">
                          <AvatarFallback>{p.name.charAt(0).toUpperCase()}</AvatarFallback>
                        </Avatar>
                        <div className="flex flex-col">
                          <span>{p.name}</span>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1 text-green-500"><TrendingUp size={12} /> {p.wins ?? 0}</span>
                            <span className="flex items-center gap-1 text-red-500"><TrendingDown size={12} /> {p.losses ?? 0}</span>
                          </div>
                        </div>
                      </div>
                      {p.teamId && teamsMap.has(p.teamId) && <Badge variant="secondary">{teamsMap.get(p.teamId)}</Badge>}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><Swords className="text-primary" /> Matchs</CardTitle>
                <CardDescription>Suivi des rencontres de l'événement</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Concurrents</TableHead>
                      <TableHead>Pronostics</TableHead>
                      <TableHead className="text-right">Gagnant</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {matches.map((match) =>
                    <TableRow key={match.id}>
                        <TableCell>
                          {match.matchType === 'individual'
                            ? `${participantsMap.get(match.participant1Id!)?.name || 'N/A'} vs ${participantsMap.get(match.participant2Id!)?.name || 'N/A'}`
                            : `${teamsMap.get(match.team1Id!) || 'N/A'} vs ${teamsMap.get(match.team2Id!) || 'N/A'}`}
                        </TableCell>
                        <TableCell className="w-[200px]">
                          <MatchPrediction
                            matchId={match.id}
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
                            matchType={match.matchType}
                          />
                        </TableCell>
                        <TableCell className="text-right font-bold">
                          {match.winnerId ?
                        <span className="flex items-center justify-end gap-2 text-amber-500">
                              <Crown size={16} /> {match.matchType === 'individual' ? participantsMap.get(match.winnerId)?.name : teamsMap.get(match.winnerId)}
                            </span> :
                        <span className="text-muted-foreground">En attente</span>
                        }
                        </TableCell>
                      </TableRow>
                    )}
                    {matches.length === 0 &&
                    <TableRow>
                        <TableCell colSpan={3} className="h-24 text-center">Aucun match pour le moment.</TableCell>
                      </TableRow>
                    }
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        </motion.div>
      </div>
      <footer className="mt-16 text-center text-muted-foreground/80">
        <p>Built with love by Th��o</p>
      </footer>
    </main>);
}