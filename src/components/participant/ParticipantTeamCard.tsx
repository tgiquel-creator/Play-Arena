import { Link } from 'react-router-dom';
import { TeamSummary } from '@shared/types';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { TrendingUp, TrendingDown, Users } from 'lucide-react';
interface ParticipantTeamCardProps {
  teamSummary: TeamSummary;
}
export function ParticipantTeamCard({ teamSummary }: ParticipantTeamCardProps) {
  return (
    <Card className="flex flex-col justify-between shadow-md hover:shadow-lg transition-shadow duration-300 rounded-2xl">
      <CardHeader>
        <CardTitle className="truncate">{teamSummary.teamName}</CardTitle>
        <CardDescription>Événement: {teamSummary.eventName}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-around text-center">
          <div className="flex flex-col items-center gap-1">
            <span className="text-2xl font-bold text-green-500">{teamSummary.wins}</span>
            <span className="text-xs text-muted-foreground flex items-center gap-1"><TrendingUp size={12} /> Victoires</span>
          </div>
          <div className="flex flex-col items-center gap-1">
            <span className="text-2xl font-bold text-red-500">{teamSummary.losses}</span>
            <span className="text-xs text-muted-foreground flex items-center gap-1"><TrendingDown size={12} /> Défaites</span>
          </div>
        </div>
        <div>
          <h4 className="text-sm font-semibold mb-2 flex items-center gap-2"><Users size={16} /> Membres</h4>
          <div className="flex flex-wrap gap-2">
            <TooltipProvider>
              {teamSummary.members.map(member => (
                <Tooltip key={member.id}>
                  <TooltipTrigger>
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={member.avatarUrl} alt={member.name} />
                      <AvatarFallback>{member.name.charAt(0).toUpperCase()}</AvatarFallback>
                    </Avatar>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>{member.name}</p>
                  </TooltipContent>
                </Tooltip>
              ))}
            </TooltipProvider>
          </div>
        </div>
      </CardContent>
      <CardFooter>
        <Link to={`/events/${teamSummary.eventId}`} className="text-primary hover:underline font-semibold text-sm">
          Voir l'événement
        </Link>
      </CardFooter>
    </Card>
  );
}