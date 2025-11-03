import { useState, useEffect, useCallback } from 'react';
import { api } from '@/lib/api-client';
import { LiveMatch } from '@shared/types';
import { toast } from 'sonner';
import { useParticipantAuthStore } from '@/stores/participantAuthStore';
export function useLiveMatches() {
  const [liveMatches, setLiveMatches] = useState<LiveMatch[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { participant } = useParticipantAuthStore();
  const fetchLiveMatches = useCallback(async () => {
    setError(null);
    try {
      const emailQuery = participant?.email ? `?email=${encodeURIComponent(participant.email)}` : '';
      const data = await api<LiveMatch[]>(`/api/matches/live${emailQuery}`);
      setLiveMatches(data);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to fetch live matches.";
      setError(errorMessage);
      // Avoid spamming toasts on interval
      // toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, [participant?.email]);
  useEffect(() => {
    fetchLiveMatches();
    const interval = setInterval(fetchLiveMatches, 5000); // Poll every 5 seconds
    return () => clearInterval(interval);
  }, [fetchLiveMatches]);
  return { liveMatches, isLoading, error, refetch: fetchLiveMatches };
}