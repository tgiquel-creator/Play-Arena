import { useState, useEffect, useCallback, useMemo } from 'react';
import { api } from '@/lib/api-client';
import { Event, Participant, Team, ScoreEvent, Match, PlayerProfile } from '@shared/types';
import { toast } from 'sonner';
import { useParticipantAuthStore } from '@/stores/participantAuthStore';
interface EventData {
  event: Event | null;
  participants: Participant[];
  teams: Team[];
  scoreEvents: ScoreEvent[];
  matches: Match[];
  rankedParticipants: Participant[];
  rankedTeams: Team[];
  isLoading: boolean;
  error: string | null;
  refetch: () => void;
}
export function useEventData(eventId: string | undefined): EventData {
  const [event, setEvent] = useState<Event | null>(null);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [scoreEvents, setScoreEvents] = useState<ScoreEvent[]>([]);
  const [matches, setMatches] = useState<Match[]>([]);
  const [profiles, setProfiles] = useState<PlayerProfile[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { participant: loggedInParticipant } = useParticipantAuthStore();
  const fetchData = useCallback(async () => {
    if (!eventId) {
      setIsLoading(false);
      setError("No event ID provided.");
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const emailQuery = loggedInParticipant?.email ? `?email=${encodeURIComponent(loggedInParticipant.email)}` : '';
      const [eventData, participantsData, teamsData, matchesData, scoreEventsData] = await Promise.all([
        api<Event>(`/api/events/${eventId}`),
        api<Participant[]>(`/api/events/${eventId}/participants`),
        api<Team[]>(`/api/events/${eventId}/teams`),
        api<Match[]>(`/api/events/${eventId}/matches${emailQuery}`),
        api<ScoreEvent[]>(`/api/events/${eventId}/score-events`),
      ]);
      setEvent(eventData);
      setParticipants(participantsData);
      setTeams(teamsData);
      setMatches(matchesData);
      setScoreEvents(scoreEventsData);
      if (participantsData.length > 0) {
        const emails = [...new Set(participantsData.map(p => p.email))];
        const profilesData = await api<PlayerProfile[]>('/api/profiles/bulk', {
          method: 'POST',
          body: JSON.stringify({ emails }),
        });
        setProfiles(profilesData);
      } else {
        setProfiles([]);
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to fetch event data.";
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, [eventId, loggedInParticipant?.email]);
  useEffect(() => {
    fetchData();
  }, [fetchData]);
  const { rankedParticipants, rankedTeams } = useMemo(() => {
    const scoresMap = new Map<string, number>();
    participants.forEach(p => scoresMap.set(p.id, 0));
    scoreEvents.forEach(se => {
      scoresMap.set(se.participantId, (scoresMap.get(se.participantId) || 0) + se.points);
    });
    const winLossMap = new Map<string, { wins: number; losses: number }>();
    participants.forEach(p => winLossMap.set(p.id, { wins: 0, losses: 0 }));
    matches.forEach(match => {
      if (match.winnerId) {
        if (match.matchType === 'individual') {
          const winnerStats = winLossMap.get(match.winnerId);
          if (winnerStats) winnerStats.wins += 1;
          const loserId = match.participant1Id === match.winnerId ? match.participant2Id : match.participant1Id;
          const loserStats = winLossMap.get(loserId!);
          if (loserStats) loserStats.losses += 1;
        } else { // team match
          const winningTeamParticipants = participants.filter(p => p.teamId === match.winnerId);
          const losingTeamId = match.winnerId === match.team1Id ? match.team2Id : match.team1Id;
          const losingTeamParticipants = participants.filter(p => p.teamId === losingTeamId);
          winningTeamParticipants.forEach(p => {
            const stats = winLossMap.get(p.id);
            if (stats) stats.wins += 1;
          });
          losingTeamParticipants.forEach(p => {
            const stats = winLossMap.get(p.id);
            if (stats) stats.losses += 1;
          });
        }
      }
    });
    const profilesMap = new Map(profiles.map(p => [p.email, p]));
    const participantsWithScores = participants.map(p => {
      const profile = profilesMap.get(p.email);
      return {
        ...p,
        totalScore: scoresMap.get(p.id) || 0,
        wins: winLossMap.get(p.id)?.wins || 0,
        losses: winLossMap.get(p.id)?.losses || 0,
        level: profile?.level || 1,
        xp: profile?.xp || 0,
        avatarUrl: profile?.avatarUrl,
        bio: profile?.bio,
      };
    }).sort((a, b) => (b.totalScore || 0) - (a.totalScore || 0));
    const teamsWithScores = teams.map(t => {
      const teamParticipants = participantsWithScores.filter(p => p.teamId === t.id);
      const totalScore = teamParticipants.reduce((sum, p) => sum + (p.totalScore || 0), 0);
      return { ...t, totalScore };
    }).sort((a, b) => b.totalScore - a.totalScore);
    return { rankedParticipants: participantsWithScores, rankedTeams: teamsWithScores };
  }, [participants, teams, scoreEvents, matches, profiles]);
  return {
    event,
    participants: rankedParticipants,
    teams,
    scoreEvents,
    matches,
    rankedParticipants,
    rankedTeams,
    isLoading,
    error,
    refetch: fetchData,
  };
}