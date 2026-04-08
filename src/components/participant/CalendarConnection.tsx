import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar, CheckCircle, Link as LinkIcon } from "lucide-react";
import { useParticipantAuthStore } from "@/stores/participantAuthStore";
import { api } from "@/lib/api-client";
import { toast } from "sonner";
import { UserCalendar } from "@shared/types";
import { Skeleton } from "@/components/ui/skeleton";
export function CalendarConnection() {
  const participant = useParticipantAuthStore(s => s.participant);
  const [connection, setConnection] = useState<UserCalendar | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  useEffect(() => {
    const fetchConnection = async () => {
      if (!participant?.email) {
        setIsLoading(false);
        return;
      }
      setIsLoading(true);
      try {
        const data = await api<UserCalendar>(`/api/participant/calendar?email=${encodeURIComponent(participant.email)}`);
        setConnection(data);
      } catch (error) {
        // Not found is expected if not connected
        if (!(error instanceof Error && error.message.toLowerCase().includes('not found'))) {
          console.error("Calendar check error:", error);
        }
        setConnection(null);
      } finally {
        setIsLoading(false);
      }
    };
    fetchConnection();
  }, [participant?.email]);
  const handleConnect = async (provider: 'google' | 'outlook') => {
    if (!participant?.email) return;
    toast.info(`Redirection vers ${provider} pour l'authentification...`, {
      description: "Ceci est une simulation d'OAuth.",
    });
    try {
      const fakeCode = `fake-code-for-${provider}-${Date.now()}`;
      await api(`/api/participant/calendar/connect?email=${encodeURIComponent(participant.email)}`, {
        method: 'POST',
        body: JSON.stringify({ provider, code: fakeCode }),
      });
      toast.success(`Calendrier ${provider} connecté avec succès !`);
      setConnection({
        id: participant.email,
        provider,
        accessToken: '',
        refreshToken: '',
        lastSynced: Date.now(),
      });
    } catch (error) {
      toast.error("Échec de la connexion au calendrier.");
    }
  };
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calendar className="text-primary" />
          Calendrier Intelligent
        </CardTitle>
        <CardDescription>
          Connectez votre calendrier pour synchroniser vos matchs et ne jamais manquer une partie.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <Skeleton className="h-10 w-full" />
        ) : connection ? (
          <div className="flex items-center justify-between p-3 bg-green-500/10 text-green-700 dark:text-green-400 rounded-lg">
            <div className="flex items-center gap-2">
              <CheckCircle />
              <span className="font-semibold">
                Connecté à {connection.provider.charAt(0).toUpperCase() + connection.provider.slice(1)}
              </span>
            </div>
            <Button variant="ghost" size="sm" className="text-red-500 hover:text-red-500" onClick={() => toast.info("Déconnexion à venir.")}>
              Déconnecter
            </Button>
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row gap-4">
            <Button className="w-full" onClick={() => handleConnect('google')}>
              <LinkIcon className="mr-2 h-4 w-4" />
              Connecter Google Calendar
            </Button>
            <Button className="w-full" variant="secondary" onClick={() => handleConnect('outlook')}>
              <LinkIcon className="mr-2 h-4 w-4" />
              Connecter Outlook Calendar
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}