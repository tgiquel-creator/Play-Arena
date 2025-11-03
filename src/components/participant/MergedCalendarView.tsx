import { useState, useEffect, useCallback } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { CalendarDays, Gamepad2, Calendar as CalendarIcon, Info, Mail } from "lucide-react";
import { useParticipantAuthStore } from "@/stores/participantAuthStore";
import { api } from "@/lib/api-client";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { Badge } from "@/components/ui/badge";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
interface MergedEvent {
  id: string;
  title: string;
  startTime: number;
  provider: string;
}
export function MergedCalendarView() {
  const participant = useParticipantAuthStore(s => s.participant);
  const [events, setEvents] = useState<MergedEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [lastSync, setLastSync] = useState<Date | null>(null);
  const fetchEvents = useCallback(async () => {
    if (!participant) return;
    setIsLoading(true);
    try {
      const data = await api<MergedEvent[]>(`/api/participant/calendar/events/merged?email=${encodeURIComponent(participant.email)}`);
      data.sort((a, b) => a.startTime - b.startTime);
      setEvents(data);
      setLastSync(new Date());
    } catch (error) {
      toast.error("Impossible de charger les événements.");
    } finally {
      setIsLoading(false);
    }
  }, [participant]);
  useEffect(() => {
    fetchEvents();
    // Listen for custom sync events from other components
    const handleSync = () => fetchEvents();
    window.addEventListener('calendar-synced', handleSync);
    return () => window.removeEventListener('calendar-synced', handleSync);
  }, [fetchEvents]);
  const getProviderStyle = (provider: string) => {
    switch (provider) {
      case 'google': return 'bg-blue-500/10 text-blue-600 border-blue-200';
      case 'outlook': return 'bg-sky-500/10 text-sky-600 border-sky-200';
      case 'internal': return 'bg-brand-purple/10 text-brand-purple border-brand-purple/20';
      default: return 'bg-muted text-muted-foreground';
    }
  };
  return (
    <Card className="border-0 shadow-soft overflow-hidden">
      <CardHeader className="bg-muted/30 pb-6">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <CalendarDays className="text-primary h-5 w-5" />
            Agenda Centralisé
          </CardTitle>
          <Badge variant="outline" className="bg-background">Vue Fusionnée</Badge>
        </div>
        <CardDescription>
          Vos matchs Play Arena et vos événements de calendrier externe synchronisés.
        </CardDescription>
      </CardHeader>
      <CardContent className="p-0">
        {isLoading ? (
          <div className="p-6 space-y-4">
            <Skeleton className="h-16 w-full rounded-xl" />
            <Skeleton className="h-16 w-full rounded-xl" />
            <Skeleton className="h-16 w-full rounded-xl" />
          </div>
        ) : events.length > 0 ? (
          <div className="divide-y max-h-[500px] overflow-y-auto scrollbar-hide">
            <AnimatePresence mode="popLayout">
              {events.map((event, idx) => (
                <motion.div
                  key={event.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className="group flex items-center justify-between p-5 hover:bg-muted/20 transition-colors"
                >
                  <div className="flex items-start gap-4">
                    <div className={cn(
                      "mt-1 p-2 rounded-lg border flex items-center justify-center transition-transform group-hover:scale-110",
                      getProviderStyle(event.provider)
                    )}>
                      {event.provider === 'internal' ? <Gamepad2 className="h-4 w-4" /> : <CalendarIcon className="h-4 w-4" />}
                    </div>
                    <div>
                      <p className="font-bold text-base tracking-tight leading-tight">{event.title}</p>
                      <div className="flex items-center gap-2 mt-1 text-sm text-muted-foreground">
                        <span className="font-medium">
                          {format(new Date(event.startTime), "d MMMM yyyy", { locale: fr })}
                        </span>
                        <span className="opacity-40">•</span>
                        <span>{format(new Date(event.startTime), "HH:mm", { locale: fr })}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <Badge className={cn("capitalize px-2 py-0 h-6 text-[10px] font-black tracking-widest border-0 shadow-none", getProviderStyle(event.provider))}>
                      {event.provider === 'internal' ? 'Arène' : event.provider}
                    </Badge>
                    {event.provider !== 'internal' && (
                      <span className="text-[10px] text-muted-foreground uppercase font-bold flex items-center gap-1">
                        <Mail className="h-3 w-3" /> Sync OK
                      </span>
                    )}
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        ) : (
          <div className="text-center py-20 px-6">
            <div className="bg-muted w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <Info className="h-8 w-8 text-muted-foreground opacity-50" />
            </div>
            <h3 className="text-xl font-bold">Aucun événement</h3>
            <p className="text-muted-foreground mt-1 max-w-xs mx-auto">
              Connectez un calendrier externe ou participez à un match pour remplir votre agenda.
            </p>
          </div>
        )}
      </CardContent>
      <CardFooter className="bg-muted/10 border-t py-4 text-[10px] text-muted-foreground flex justify-between items-center">
        <div className="flex items-center gap-1 uppercase font-bold tracking-tighter">
          <Info className="h-3 w-3" />
          Les données sont rafraîchies à chaque connexion
        </div>
        {lastSync && (
          <div className="font-medium italic">
            Dernière synchronisation : {format(lastSync, "HH:mm:ss")}
          </div>
        )}
      </CardFooter>
    </Card>
  );
}