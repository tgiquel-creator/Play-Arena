import { MoreHorizontal, Edit, Trash2, User, Award } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Participant, Team } from "@shared/types";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
interface ParticipantsDataTableProps {
  participants: Participant[];
  teams: Team[];
  onEdit: (participant: Participant) => void;
  onDelete: (participant: Participant) => void;
  onEditProfile: (participant: Participant) => void;
  onAssignBadge: (participant: Participant) => void;
}
export function ParticipantsDataTable({ participants, teams, onEdit, onDelete, onEditProfile, onAssignBadge }: ParticipantsDataTableProps) {
  const teamsMap = new Map(teams.map(team => [team.id, team.name]));
  return (
    <div className="rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Nom</TableHead>
            <TableHead>E-mail</TableHead>
            <TableHead>Équipe</TableHead>
            <TableHead className="text-center">Victoires</TableHead>
            <TableHead className="text-center">Défaites</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {participants.length > 0 ? (
            participants.map((participant, index) => (
              <TableRow key={participant.id} className={cn(index % 2 === 1 && "bg-muted/50")}>
                <TableCell className="font-medium">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={participant.avatarUrl} alt={participant.name} />
                      <AvatarFallback>{participant.name.charAt(0).toUpperCase()}</AvatarFallback>
                    </Avatar>
                    <span>{participant.name}</span>
                  </div>
                </TableCell>
                <TableCell>{participant.email}</TableCell>
                <TableCell>
                  {participant.teamId && teamsMap.has(participant.teamId) ? (
                    <Badge className="bg-brand-cyan/20 text-brand-cyan border-brand-cyan/30 hover:bg-brand-cyan/30">{teamsMap.get(participant.teamId)}</Badge>
                  ) : (
                    <span className="text-muted-foreground">N/A</span>
                  )}
                </TableCell>
                <TableCell className="text-center font-medium text-green-600">{participant.wins ?? 0}</TableCell>
                <TableCell className="text-center font-medium text-red-600">{participant.losses ?? 0}</TableCell>
                <TableCell className="text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => onEdit(participant)}>
                        <Edit className="mr-2 h-4 w-4" /> Modifier l'inscription
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => onEditProfile(participant)}>
                        <User className="mr-2 h-4 w-4" /> Modifier le profil
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => onAssignBadge(participant)}>
                        <Award className="mr-2 h-4 w-4" /> Assigner un badge
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => onDelete(participant)} className="text-red-500 focus:text-red-500">
                        <Trash2 className="mr-2 h-4 w-4" /> Supprimer
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={6} className="h-24 text-center">
                Aucun participant ajouté pour le moment.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}