import { MoreHorizontal, Edit, Trash2, Users, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Participant, Team } from "@shared/types";
interface TeamsListProps {
  teams: Team[];
  participants: Participant[];
  onEditTeam: (team: Team) => void;
  onDeleteTeam: (team: Team) => void;
  onAddParticipant: () => void;
}
export function TeamsList({ teams, participants, onEditTeam, onDeleteTeam, onAddParticipant }: TeamsListProps) {
  const getTeamParticipants = (teamId: string) => {
    return participants.filter(p => p.teamId === teamId);
  };
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {teams.map((team) => {
        const teamParticipants = getTeamParticipants(team.id);
        return (
          <Card key={team.id}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-lg font-medium">{team.name}</CardTitle>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-8 w-8">
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => onEditTeam(team)}>
                    <Edit className="mr-2 h-4 w-4" /> Modifier
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => onDeleteTeam(team)} className="text-red-500">
                    <Trash2 className="mr-2 h-4 w-4" /> Supprimer
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </CardHeader>
            <CardContent>
              <div className="flex items-center text-sm text-muted-foreground mb-4">
                <Users className="mr-2 h-4 w-4" />
                <span>{teamParticipants.length} membre{teamParticipants.length !== 1 ? 's' : ''}</span>
              </div>
              <div className="flex space-x-2">
                <TooltipProvider>
                  {teamParticipants.slice(0, 5).map(p => (
                    <Tooltip key={p.id}>
                      <TooltipTrigger>
                        <Avatar>
                          <AvatarFallback>{p.name.charAt(0).toUpperCase()}</AvatarFallback>
                        </Avatar>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>{p.name}</p>
                      </TooltipContent>
                    </Tooltip>
                  ))}
                  {teamParticipants.length > 5 && (
                    <Avatar>
                      <AvatarFallback>+{teamParticipants.length - 5}</AvatarFallback>
                    </Avatar>
                  )}
                </TooltipProvider>
              </div>
            </CardContent>
          </Card>
        );
      })}
      <Card className="border-2 border-dashed bg-transparent flex items-center justify-center hover:border-primary hover:text-primary transition-colors">
        <CardContent className="p-6 text-center">
          <button onClick={onAddParticipant} className="w-full h-full">
            <UserPlus className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
            <p className="font-semibold">Ajouter un participant</p>
            <p className="text-sm text-muted-foreground">à assigner à une équipe</p>
          </button>
        </CardContent>
      </Card>
    </div>
  );
}