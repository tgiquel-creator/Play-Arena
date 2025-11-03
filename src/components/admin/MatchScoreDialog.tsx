import { useState, useMemo } from 'react';
import { DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Trash2, PlusCircle } from 'lucide-react';
import { Match, Participant, ScoreEvent, Team } from '@shared/types';
import { api } from '@/lib/api-client';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
interface MatchScoreDialogProps {
  match: Match;
  participants: Participant[];
  teams: Team[];
  scoreEvents: ScoreEvent[];
  eventId: string;
  onUpdate: () => void;
}
export function MatchScoreDialog({ match, participants, teams, scoreEvents, eventId, onUpdate }: MatchScoreDialogProps) {
  const [participantId, setParticipantId] = useState<string>('');
  const [points, setPoints] = useState<number>(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const participantsMap = new Map(participants.map((p) => [p.id, p.name]));
  const teamsMap = new Map(teams.map(t => [t.id, t.name]));
  const relevantParticipants = useMemo(() => {
    if (match.matchType === 'individual') {
      return participants.filter(p => p.id === match.participant1Id || p.id === match.participant2Id);
    }
    return participants.filter(p => p.teamId === match.team1Id || p.teamId === match.team2Id);
  }, [match, participants]);
  const { p1Score, p2Score } = useMemo(() => {
    let p1s = 0;
    let p2s = 0;
    scoreEvents.forEach((se) => {
      if (match.matchType === 'individual') {
        if (se.participantId === match.participant1Id) p1s += se.points;
        if (se.participantId === match.participant2Id) p2s += se.points;
      } else {
        const participant = participants.find(p => p.id === se.participantId);
        if (participant?.teamId === match.team1Id) p1s += se.points;
        if (participant?.teamId === match.team2Id) p2s += se.points;
      }
    });
    return { p1Score: p1s, p2Score: p2s };
  }, [scoreEvents, match, participants]);
  const handleAddScoreEvent = async () => {
    if (!participantId || points === 0) {
      toast.error("Veuillez sélectionner un participant et entrer des points.");
      return;
    }
    setIsSubmitting(true);
    try {
      await api(`/api/events/${eventId}/matches/${match.id}/score-events`, {
        method: 'POST',
        body: JSON.stringify({ participantId, points })
      });
      toast.success("Événement de score ajouté.");
      setParticipantId('');
      setPoints(1);
      onUpdate();
    } catch (error) {
      toast.error("Échec de l'ajout de l'événement de score.");
    } finally {
      setIsSubmitting(false);
    }
  };
  const handleDeleteScoreEvent = async (scoreEventId: string) => {
    try {
      await api(`/api/events/${eventId}/matches/${match.id}/score-events/${scoreEventId}`, {
        method: 'DELETE'
      });
      toast.success("Événement de score supprimé.");
      onUpdate();
    } catch (error) {
      toast.error("Échec de la suppression de l'événement de score.");
    }
  };
  const competitor1Name = match.matchType === 'individual' ? participantsMap.get(match.participant1Id!) : teamsMap.get(match.team1Id!);
  const competitor2Name = match.matchType === 'individual' ? participantsMap.get(match.participant2Id!) : teamsMap.get(match.team2Id!);
  return (
    <>
      <DialogHeader>
        <DialogTitle>Gérer les Scores du Match</DialogTitle>
        <DialogDescription>
          {competitor1Name} vs {competitor2Name}
        </DialogDescription>
      </DialogHeader>
      <div className="grid grid-cols-3 items-center text-center my-4">
        <h3 className="text-2xl font-bold">{competitor1Name}</h3>
        <div className="font-mono text-4xl font-bold text-gradient">
          {p1Score} - {p2Score}
        </div>
        <h3 className="text-2xl font-bold">{competitor2Name}</h3>
      </div>
      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Ajouter un Événement de Score</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
              <div className="sm:col-span-1">
                <label className="text-sm font-medium">Points</label>
                <Input type="number" value={points} onChange={(e) => setPoints(Number(e.target.value))} />
              </div>
              <div className="sm:col-span-2">
                <label className="text-sm font-medium">Participant</label>
                <Select value={participantId} onValueChange={setParticipantId}>
                  <SelectTrigger><SelectValue placeholder="Attribuer à..." /></SelectTrigger>
                  <SelectContent>
                    {relevantParticipants.map((p) => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <Button onClick={handleAddScoreEvent} disabled={isSubmitting} className="mt-4 w-full">
              <PlusCircle className="mr-2 h-4 w-4" />
              {isSubmitting ? "Ajout en cours..." : "Ajouter"}
            </Button>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Historique des Scores</CardTitle>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-64">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Participant</TableHead>
                    <TableHead className="text-center">Points</TableHead>
                    <TableHead>Heure</TableHead>
                    <TableHead className="text-right"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {scoreEvents.length > 0 ?
                  scoreEvents.sort((a, b) => b.timestamp - a.timestamp).map((se) =>
                  <TableRow key={se.id}>
                        <TableCell>{participantsMap.get(se.participantId)}</TableCell>
                        <TableCell className="text-center font-bold">{se.points}</TableCell>
                        <TableCell>{format(new Date(se.timestamp), 'HH:mm:ss')}</TableCell>
                        <TableCell className="text-right">
                          <Button variant="ghost" size="icon" onClick={() => handleDeleteScoreEvent(se.id)}>
                            <Trash2 className="h-4 w-4 text-red-500" />
                          </Button>
                        </TableCell>
                      </TableRow>
                  ) :
                  <TableRow>
                      <TableCell colSpan={4} className="h-24 text-center">Aucun événement de score enregistr�� pour ce match.</TableCell>
                    </TableRow>
                  }
                </TableBody>
              </Table>
            </ScrollArea>
          </CardContent>
        </Card>
      </div>
    </>);
}