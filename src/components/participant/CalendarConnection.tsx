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
  const { participant } = useParticipantAuthStore();
  const [connection, setConnection] = useState<UserCalendar | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  useEffect(() => {
    const fetchConnection = async () => {
      if (!participant) return;
      setIsLoading(true);
      try {
        // This endpoint doesn't exist yet, but we're building the UI for it.
        // We'll simulate the behavior.
        // const data = await api<UserCalendar>(`/api/participant/calendar?email=${participant.email}`);
        // setConnection(data);
        // For now, let's assume no connection.
        setConnection(null);
      } catch (error) {
        // Not found is expected if not connected
        if (!(error instanceof Error && error.message.includes('not found'))) {
          toast.error("Impossible de v��rifier la connexion au calendrier.");
        }
        setConnection(null);
      } finally {
        setIsLoading(false);
      }
    };
    fetchConnection();
  }, [participant]);
  const handleConnect = async (provider: 'google' | 'outlook') => {
    toast.info(`Redirection vers ${provider} pour l'authentification...`, {
      description: "Ceci est une simulation. Dans une vraie application, vous seriez redirigé.",
    });
    // Placeholder for OAuth flow
    try {
      // In a real app, you'd get a code from the OAuth redirect
      const fakeCode = `fake-code-for-${provider}`;
      await api(`/api/participant/calendar/connect?email=${participant?.email}`, {
        method: 'POST',
        body: JSON.stringify({ provider, code: fakeCode }),
      });
      toast.success(`Calendrier ${provider} connecté avec succès !`);
      setConnection({
        id: participant!.email,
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
            <Button variant="ghost" size="sm" className="text-red-500 hover:text-red-500" onClick={() => toast.info("Fonctionnalité de déconnexion à venir.")}>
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