import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CalendarDays, Gamepad2 } from "lucide-react";
import { useParticipantAuthStore } from "@/stores/participantAuthStore";
import { api } from "@/lib/api-client";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { Badge } from "@/components/ui/badge";
interface MergedEvent {
  id: string;
  title: string;
  startTime: number;
  provider: string;
}
export function MergedCalendarView() {
  const { participant } = useParticipantAuthStore();
  const [events, setEvents] = useState<MergedEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  useEffect(() => {
    const fetchEvents = async () => {
      if (!participant) return;
      setIsLoading(true);
      try {
        const data = await api<MergedEvent[]>(`/api/participant/calendar/events/merged?email=${participant.email}`);
        data.sort((a, b) => a.startTime - b.startTime);
        setEvents(data);
      } catch (error) {
        toast.error("Impossible de charger les événements du calendrier.");
      } finally {
        setIsLoading(false);
      }
    };
    fetchEvents();
  }, [participant]);
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CalendarDays className="text-primary" />
          Vue Calendrier Fusionnée
        </CardTitle>
        <CardDescription>
          Vos matchs Play Arena et vos événements de calendrier externe en un seul endroit.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        ) : events.length > 0 ? (
          <div className="space-y-4 max-h-96 overflow-y-auto pr-2">
            {events.map((event) => (
              <div key={event.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                <div>
                  <p className="font-semibold">{event.title}</p>
                  <p className="text-sm text-muted-foreground">
                    {format(new Date(event.startTime), "d MMMM yyyy 'à' HH:mm", { locale: fr })}
                  </p>
                </div>
                <Badge variant={event.provider === 'internal' ? 'default' : 'secondary'}>
                  {event.provider === 'internal' ? <Gamepad2 className="h-3 w-3 mr-1" /> : null}
                  {event.provider === 'internal' ? 'Play Arena' : event.provider}
                </Badge>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16 border-2 border-dashed rounded-lg">
            <h3 className="text-xl font-semibold">Aucun événement à afficher</h3>
            <p className="text-muted-foreground mt-2">Connectez votre calendrier pour voir vos événements ici.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}