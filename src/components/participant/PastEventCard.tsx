import { Link } from 'react-router-dom';
import { PastEventSummary } from '@shared/types';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Calendar, Trophy } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
interface PastEventCardProps {
  summary: PastEventSummary;
}
export function PastEventCard({ summary }: PastEventCardProps) {
  return (
    <Card className="flex flex-col justify-between shadow-md hover:shadow-lg transition-shadow duration-300 rounded-2xl">
      <CardHeader>
        <CardTitle className="truncate">{summary.eventName}</CardTitle>
        <CardDescription className="flex items-center gap-2">
          <Calendar className="h-4 w-4" />
          {format(new Date(summary.eventDate), "PPP", { locale: fr })}
          {summary.eventTime && ` à ${summary.eventTime}`}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex items-baseline gap-2">
          <Trophy className="h-8 w-8 text-amber-500" />
          <div>
            <p className="text-3xl font-bold">{summary.participantRank > 0 ? `#${summary.participantRank}` : 'N/A'}</p>
            <p className="text-sm text-muted-foreground">sur {summary.totalParticipants} participants</p>
          </div>
        </div>
      </CardContent>
      <CardFooter>
        <Link to={`/leaderboard/${summary.eventId}`} className="text-primary hover:underline font-semibold text-sm">
          Voir le classement complet
        </Link>
      </CardFooter>
    </Card>
  );
}