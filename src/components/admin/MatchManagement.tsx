import { useState } from 'react';
import { Participant, Match, ScoreEvent, Team } from '@shared/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { MoreHorizontal, Trash2, Crown, ClipboardEdit, Clock } from 'lucide-react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { MatchScoreDialog } from '@/components/admin/MatchScoreDialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { api } from '@/lib/api-client';
import { toast } from 'sonner';
import { MatchPrediction } from '../public/MatchPrediction';
interface MatchManagementProps {
  participants: Participant[];
  teams: Team[];
  matches: Match[];
  scoreEvents: ScoreEvent[];
  eventId: string;
  onMatchUpdate: () => void;
}
export function MatchManagement({ participants, teams, matches, scoreEvents, eventId, onMatchUpdate }: MatchManagementProps) {
  const [matchType, setMatchType] = useState<'individual' | 'team'>('individual');
  const [participant1, setParticipant1] = useState<string>('');
  const [participant2, setParticipant2] = useState<string>('');
  const [team1, setTeam1] = useState<string>('');
  const [team2, setTeam2] = useState<string>('');
  const [matchTime, setMatchTime] = useState<string>('12:00');
  const [isCreating, setIsCreating] = useState(false);
  const [selectedMatch, setSelectedMatch] = useState<Match | null>(null);
  const [isScoreDialogOpen, setIsScoreDialogOpen] = useState(false);
  const participantsMap = new Map(participants.map(p => [p.id, p.name]));
  const teamsMap = new Map(teams.map(t => [t.id, t.name]));
  const handleCreateMatch = async () => {
    setIsCreating(true);
    let payload: any;
    if (matchType === 'individual') {
      if (!participant1 || !participant2 || participant1 === participant2) {
        toast.error("Veuillez sélectionner deux participants différents.");
        setIsCreating(false);
        return;
      }
      payload = { matchType, participant1Id: participant1, participant2Id: participant2, time: matchTime };
    } else {
      if (!team1 || !team2 || team1 === team2) {
        toast.error("Veuillez sélectionner deux équipes différentes.");
        setIsCreating(false);
        return;
      }
      payload = { matchType, team1Id: team1, team2Id: team2, time: matchTime };
    }
    try {
      await api(`/api/events/${eventId}/matches`, {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      toast.success("Match créé avec succès !");
      setParticipant1('');
      setParticipant2('');
      setTeam1('');
      setTeam2('');
      onMatchUpdate();
    } catch (error) {
      toast.error("Échec de la création du match.");
    } finally {
      setIsCreating(false);
    }
  };
  const handleSetWinner = async (match: Match, winnerId: string) => {
    try {
      await api(`/api/events/${eventId}/matches/${match.id}`, {
        method: 'PUT',
        body: JSON.stringify({ winnerId }),
      });
      toast.success("Gagnant du match enregistré.");
      onMatchUpdate();
    } catch (error) {
      toast.error("Échec de l'enregistrement du gagnant.");
    }
  };
  const handleUpdateMatchTime = async (match: Match) => {
    if (!match.id) return;
    const newTime = prompt("Entrez la nouvelle heure (HH:mm) :", match.time);
    if (!newTime || !/^([01]\d|2[0-3]):([0-5]\d)$/.test(newTime)) return;
    try {
      await api(`/api/events/${eventId}/matches/${match.id}`, { 
        method: 'PUT', 
        body: JSON.stringify({ time: newTime }) 
      });
      toast.success("Heure mise à jour.");
      onMatchUpdate();
    } catch (error) { 
      toast.error("Erreur mise à jour."); 
    }
  };
  const handleDeleteMatch = async (matchId: string) => {
    if (!matchId) return;
    try {
      await api(`/api/events/${eventId}/matches/${matchId}`, { method: 'DELETE' });
      toast.success("Match supprimé.");
      onMatchUpdate();
    } catch (error) {
      toast.error("Échec de la suppression du match.");
    }
  };
  const handleManageScores = (match: Match) => {
    setSelectedMatch(match);
    setIsScoreDialogOpen(true);
  };
  return (
    <>
      <div className="grid gap-8 md:grid-cols-3">
        <div className="md:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle>Créer un Match</CardTitle>
              <CardDescription>Sélectionnez deux concurrents pour créer une nouvelle rencontre.</CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs value={matchType} onValueChange={(value) => setMatchType(value as 'individual' | 'team')}>
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="individual">Individuel</TabsTrigger>
                  <TabsTrigger value="team">Équipe</TabsTrigger>
                </TabsList>
                <TabsContent value="individual" className="space-y-4 pt-4">
                  <div>
                    <label className="text-sm font-medium">Participant 1</label>
                    <Select value={participant1} onValueChange={setParticipant1}>
                      <SelectTrigger><SelectValue placeholder="Sélectionner un participant" /></SelectTrigger>
                      <SelectContent>
                        {participants.map(p => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="text-sm font-medium">Participant 2</label>
                    <Select value={participant2} onValueChange={setParticipant2}>
                      <SelectTrigger><SelectValue placeholder="Sélectionner un participant" /></SelectTrigger>
                      <SelectContent>
                        {participants.map(p => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                </TabsContent>
                <TabsContent value="team" className="space-y-4 pt-4">
                  <div>
                    <label className="text-sm font-medium">Équipe 1</label>
                    <Select value={team1} onValueChange={setTeam1}>
                      <SelectTrigger><SelectValue placeholder="Sélectionner une équipe" /></SelectTrigger>
                      <SelectContent>
                        {teams.map(t => <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="text-sm font-medium">Équipe 2</label>
                    <Select value={team2} onValueChange={setTeam2}>
                      <SelectTrigger><SelectValue placeholder="Sélectionner une équipe" /></SelectTrigger>
                      <SelectContent>
                        {teams.map(t => <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                </TabsContent>
                <div className="space-y-2 mt-4">
                  <label className="text-sm font-medium">Heure du Match</label>
                  <Input type="time" value={matchTime} onChange={(e) => setMatchTime(e.target.value)} />
                </div>
              </Tabs>
              <Button onClick={handleCreateMatch} disabled={isCreating} className="w-full mt-4">
                {isCreating ? "Création..." : "Créer le Match"}
              </Button>
            </CardContent>
          </Card>
        </div>
        <div className="md:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Liste des Matchs</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Concurrents</TableHead>
                    <TableHead>Heure</TableHead>
                    <TableHead>Score</TableHead>
                    <TableHead>Pronostics</TableHead>
                    <TableHead>Gagnant</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {matches.map(match => (
                    <TableRow key={match.id}>
                      <TableCell>
                        {match.matchType === 'individual'
                          ? `${participantsMap.get(match.participant1Id!) || 'N/A'} vs ${participantsMap.get(match.participant2Id!) || 'N/A'}`
                          : `${teamsMap.get(match.team1Id!) || 'N/A'} vs ${teamsMap.get(match.team2Id!) || 'N/A'}`}
                      </TableCell>
                      <TableCell className="font-medium">
                        {match.time}
                      </TableCell>
                      <TableCell className="font-mono font-bold">
                        {match.participant1Score} - {match.participant2Score}
                      </TableCell>
                      <TableCell className="w-[150px]">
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
                          onVoteSuccess={onMatchUpdate}
                          matchType={match.matchType}
                        />
                      </TableCell>
                      <TableCell>
                        {match.winnerId ? (
                          <span className="font-bold flex items-center gap-1"><Crown size={14} className="text-amber-500" />
                            {match.matchType === 'individual' ? participantsMap.get(match.winnerId) : teamsMap.get(match.winnerId)}
                          </span>
                        ) : (
                          <span className="text-muted-foreground">À déterminer</span>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button variant="outline" size="sm" onClick={() => handleManageScores(match)}>
                            <ClipboardEdit className="mr-2 h-4 w-4" /> Gérer les scores
                          </Button>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-8 w-8"><MoreHorizontal className="h-4 w-4" /></Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => handleUpdateMatchTime(match)}>
                                <Clock className="mr-2 h-4 w-4" /> Modifier l'heure
                              </DropdownMenuItem>
                              {!match.winnerId && (
                                <>
                                  {match.matchType === 'individual' ? (
                                    <>
                                      <DropdownMenuItem onClick={() => handleSetWinner(match, match.participant1Id!)}>
                                        Déclarer {participantsMap.get(match.participant1Id!)} gagnant
                                      </DropdownMenuItem>
                                      <DropdownMenuItem onClick={() => handleSetWinner(match, match.participant2Id!)}>
                                        Déclarer {participantsMap.get(match.participant2Id!)} gagnant
                                      </DropdownMenuItem>
                                    </>
                                  ) : (
                                    <>
                                      <DropdownMenuItem onClick={() => handleSetWinner(match, match.team1Id!)}>
                                        Déclarer {teamsMap.get(match.team1Id!)} gagnant
                                      </DropdownMenuItem>
                                      <DropdownMenuItem onClick={() => handleSetWinner(match, match.team2Id!)}>
                                        Déclarer {teamsMap.get(match.team2Id!)} gagnant
                                      </DropdownMenuItem>
                                    </>
                                  )}
                                </>
                              )}
                              <DropdownMenuItem onClick={() => handleDeleteMatch(match.id)} className="text-red-500 focus:text-red-500">
                                <Trash2 className="mr-2 h-4 w-4" /> Supprimer
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                  {matches.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={6} className="h-24 text-center">Aucun match créé pour cet événement.</TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </div>
      <Dialog open={isScoreDialogOpen} onOpenChange={setIsScoreDialogOpen}>
        <DialogContent className="sm:max-w-2xl">
          {selectedMatch && (
            <MatchScoreDialog
              match={selectedMatch}
              participants={participants}
              teams={teams}
              scoreEvents={scoreEvents.filter(se => se.matchId === selectedMatch.id)}
              eventId={eventId}
              onUpdate={onMatchUpdate}
            />
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}