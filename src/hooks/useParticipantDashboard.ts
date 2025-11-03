import { useState, useEffect, useCallback } from 'react';
import { api } from '@/lib/api-client';
import { ParticipantDashboardData } from '@shared/types';
import { useParticipantAuthStore } from '@/stores/participantAuthStore';
import { toast } from 'sonner';
export function useParticipantDashboard() {
  const [data, setData] = useState<ParticipantDashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const participant = useParticipantAuthStore((state) => state.participant);
  const fetchData = useCallback(async () => {
    if (!participant?.email) {
      setError("Aucun participant connecté.");
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const dashboardData = await api<ParticipantDashboardData>(`/api/participant/dashboard?email=${encodeURIComponent(participant.email)}`);
      setData(dashboardData);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Échec de la récupération des données du tableau de bord.";
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, [participant?.email]);
  useEffect(() => {
    fetchData();
  }, [fetchData]);
  return { data, isLoading, error, refetch: fetchData };
}