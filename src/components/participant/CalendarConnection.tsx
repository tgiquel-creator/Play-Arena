import { useState, useEffect, useCallback } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar, CheckCircle, Link as LinkIcon, RefreshCcw } from "lucide-react";
import { useParticipantAuthStore } from "@/stores/participantAuthStore";
import { api } from "@/lib/api-client";
import { toast } from "sonner";
import { UserCalendar } from "@shared/types";
import { Skeleton } from "@/components/ui/skeleton";
export function CalendarConnection() {
  const participant = useParticipantAuthStore(s => s.participant);
  const [connection, setConnection] = useState<UserCalendar | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isConnecting, setIsConnecting] = useState(false);
  const fetchConnection = useCallback(async () => {
    if (!participant?.email) {
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    try {
      const data = await api<UserCalendar>(`/api/participant/calendar?email=${encodeURIComponent(participant.email)}`);
      setConnection(data);
    } catch (error) {
      setConnection(null);
    } finally {
      setIsLoading(false);
    }
  }, [participant?.email]);
  useEffect(() => {
    fetchConnection();
  }, [fetchConnection]);
  const handleConnect = async (provider: 'google' | 'outlook') => {
    if (!participant?.email) return;
    setIsConnecting(true);
    toast.info(`Initialisation de la synchronisation avec ${provider}...`, {
      description: "Ceci est une simulation d'authentification sécurisée.",
    });
    try {
      const fakeCode = `auth_code_${provider}_${crypto.randomUUID()}`;
      const response = await api<{ message: string; count: number }>(`/api/participant/calendar/connect?email=${encodeURIComponent(participant.email)}`, {
        method: 'POST',
        body: JSON.stringify({ provider, code: fakeCode }),
      });
      toast.success("Calendrier connecté !", {
        description: response.message,
      });
      // Update local state immediately
      setConnection({
        id: participant.email,
        provider,
        accessToken: 'HIDDEN',
        refreshToken: 'HIDDEN',
        lastSynced: Date.now(),
      });
      // Force a refresh of everything
      window.dispatchEvent(new CustomEvent('calendar-synced'));
    } catch (error) {
      toast.error("Échec de la connexion au calendrier.");
    } finally {
      setIsConnecting(false);
    }
  };
  return (
    <Card className="border-primary/20 shadow-soft">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calendar className="text-primary h-5 w-5" />
          Calendrier Intelligent
        </CardTitle>
        <CardDescription>
          Connectez votre agenda pour synchroniser vos prochains matchs et recevoir des rappels automatiques.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <Skeleton className="h-10 w-full rounded-xl" />
        ) : connection ? (
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between p-4 bg-green-500/10 text-green-700 dark:text-green-400 rounded-2xl border border-green-500/20">
              <div className="flex items-center gap-3">
                <CheckCircle className="h-5 w-5" />
                <div className="flex flex-col">
                  <span className="font-bold">
                    Connecté à {connection.provider.charAt(0).toUpperCase() + connection.provider.slice(1)}
                  </span>
                  <span className="text-xs opacity-80">
                    Dernière sync: {new Date(connection.lastSynced).toLocaleTimeString()}
                  </span>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                className="text-red-500 hover:text-red-600 hover:bg-red-500/10"
                onClick={() => toast.info("Option de déconnexion prochainement disponible.")}
              >
                Déconnecter
              </Button>
            </div>
            <Button variant="outline" size="sm" className="w-fit" onClick={fetchConnection}>
              <RefreshCcw className="mr-2 h-4 w-4" />
              Forcer la mise à jour
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Button
              className="w-full h-12 rounded-xl bg-[#4285F4] hover:bg-[#4285F4]/90 text-white border-0"
              onClick={() => handleConnect('google')}
              disabled={isConnecting}
            >
              <LinkIcon className="mr-2 h-4 w-4" />
              Google Calendar
            </Button>
            <Button
              className="w-full h-12 rounded-xl bg-[#0078D4] hover:bg-[#0078D4]/90 text-white border-0"
              variant="secondary"
              onClick={() => handleConnect('outlook')}
              disabled={isConnecting}
            >
              <LinkIcon className="mr-2 h-4 w-4" />
              Outlook Calendar
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}