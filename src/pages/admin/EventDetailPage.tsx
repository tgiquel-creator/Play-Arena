import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, PlusCircle, Users, Shield, Swords, UserPlus, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Participant, Team } from "@shared/types";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { ParticipantsDataTable } from "@/components/admin/ParticipantsDataTable";
import { ParticipantForm } from "@/components/admin/ParticipantForm";
import { TeamsList } from "@/components/admin/TeamsList";
import { TeamForm } from "@/components/admin/TeamForm";
import { MatchManagement } from "@/components/admin/MatchManagement";
import { useEventData } from "@/hooks/useEventData";
import { ReEnrollDialog } from "@/components/admin/ReEnrollDialog";
import { ProfileForm } from "@/components/admin/ProfileForm";
import { api } from "@/lib/api-client";
import { toast } from "sonner";
import { TournamentSettings } from "@/components/admin/TournamentSettings";
import { AssignBadgeDialog } from "@/components/admin/AssignBadgeDialog";
export default function EventDetailPage() {
  const { eventId } = useParams<{ eventId: string }>();
  const navigate = useNavigate();
  const { event, participants, teams, matches, scoreEvents, isLoading, refetch } = useEventData(eventId);
  const [activeTab, setActiveTab] = useState("participants");
  const [isParticipantFormOpen, setIsParticipantFormOpen] = useState(false);
  const [selectedParticipant, setSelectedParticipant] = useState<Participant | null>(null);
  const [isParticipantDeleteOpen, setIsParticipantDeleteOpen] = useState(false);
  const [isTeamFormOpen, setIsTeamFormOpen] = useState(false);
  const [selectedTeam, setSelectedTeam] = useState<Team | null>(null);
  const [isTeamDeleteOpen, setIsTeamDeleteOpen] = useState(false);
  const [isReEnrollOpen, setIsReEnrollOpen] = useState(false);
  const [isProfileFormOpen, setIsProfileFormOpen] = useState(false);
  const [selectedParticipantForProfile, setSelectedParticipantForProfile] = useState<Participant | null>(null);
  const [isAssignBadgeOpen, setIsAssignBadgeOpen] = useState(false);
  const [selectedParticipantForBadge, setSelectedParticipantForBadge] = useState<Participant | null>(null);
  // Participant Handlers
  const handleAddParticipant = () => {
    setSelectedParticipant(null);
    setIsParticipantFormOpen(true);
  };
  const handleEditParticipant = (participant: Participant) => {
    setSelectedParticipant(participant);
    setIsParticipantFormOpen(true);
  };
  const handleDeleteParticipant = (participant: Participant) => {
    setSelectedParticipant(participant);
    setIsParticipantDeleteOpen(true);
  };
  const confirmDeleteParticipant = async () => {
    if (!selectedParticipant || !eventId) return;
    try {
      await api(`/api/events/${eventId}/participants/${selectedParticipant.id}`, { method: "DELETE" });
      toast.success("Participant supprimé.");
      refetch();
    } catch (error) {
      toast.error("Échec de la suppression du participant.");
    } finally {
      setIsParticipantDeleteOpen(false);
      setSelectedParticipant(null);
    }
  };
  // Team Handlers
  const handleAddTeam = () => {
    setSelectedTeam(null);
    setIsTeamFormOpen(true);
  };
  const handleEditTeam = (team: Team) => {
    setSelectedTeam(team);
    setIsTeamFormOpen(true);
  };
  const handleDeleteTeam = (team: Team) => {
    setSelectedTeam(team);
    setIsTeamDeleteOpen(true);
  };
  const confirmDeleteTeam = async () => {
    if (!selectedTeam || !eventId) return;
    try {
      await api(`/api/events/${eventId}/teams/${selectedTeam.id}`, { method: "DELETE" });
      toast.success("Équipe supprimée.");
      refetch();
    } catch (error) {
      toast.error("Échec de la suppression de l'équipe.");
    } finally {
      setIsTeamDeleteOpen(false);
      setSelectedTeam(null);
    }
  };
  // Profile Handler
  const handleEditProfile = (participant: Participant) => {
    setSelectedParticipantForProfile(participant);
    setIsProfileFormOpen(true);
  };
  // Badge Handler
  const handleAssignBadge = (participant: Participant) => {
    setSelectedParticipantForBadge(participant);
    setIsAssignBadgeOpen(true);
  };
  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-1/4" />
        <Skeleton className="h-48 w-full rounded-2xl" />
        <div className="pt-4">
          <Skeleton className="h-10 w-48" />
          <Skeleton className="h-64 w-full mt-4" />
        </div>
      </div>
    );
  }
  if (!event) {
    return <div>Événement non trouvé.</div>;
  }
  return (
    <>
      <div className="space-y-8">
        <Button variant="outline" size="sm" onClick={() => navigate("/admin/events")}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Retour aux événements
        </Button>
        <div
          className="relative w-full h-48 rounded-2xl overflow-hidden flex items-end p-8 text-white"
        >
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url(${event.imageUrl || `https://source.unsplash.com/1200x400/?gaming,event,${event.id}`})` }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
          <div className="relative">
            <h1 className="text-4xl font-bold">{event.name}</h1>
            <p className="text-white/80">
              {format(new Date(event.date), "EEEE d MMMM yyyy", { locale: fr })}
              {event.time && ` à ${event.time}`}
            </p>
          </div>
        </div>
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <TabsList className="bg-muted/50 p-1 h-auto rounded-full">
              <TabsTrigger value="participants" className="rounded-full"><Users className="mr-2 h-4 w-4" />Participants</TabsTrigger>
              <TabsTrigger value="teams" className="rounded-full"><Shield className="mr-2 h-4 w-4" />Équipes</TabsTrigger>
              <TabsTrigger value="matches" className="rounded-full"><Swords className="mr-2 h-4 w-4" />Matchs & Scores</TabsTrigger>
              <TabsTrigger value="tournament" className="rounded-full"><Trophy className="mr-2 h-4 w-4" />Tournoi</TabsTrigger>
            </TabsList>
            <div className="flex gap-2 self-end sm:self-center">
              {activeTab === 'participants' && (
                <div className="flex gap-2">
                  <Button onClick={() => setIsReEnrollOpen(true)} variant="outline"><UserPlus className="mr-2 h-4 w-4" />Réinscrire</Button>
                  <Button onClick={handleAddParticipant}><PlusCircle className="mr-2 h-4 w-4" />Ajouter un participant</Button>
                </div>
              )}
              {activeTab === 'teams' && (
                <Button onClick={handleAddTeam} variant="secondary"><PlusCircle className="mr-2 h-4 w-4" />Ajouter une équipe</Button>
              )}
            </div>
          </div>
          <TabsContent value="participants" className="mt-4">
            <ParticipantsDataTable
              participants={participants}
              teams={teams}
              onEdit={handleEditParticipant}
              onDelete={handleDeleteParticipant}
              onEditProfile={handleEditProfile}
              onAssignBadge={handleAssignBadge}
            />
          </TabsContent>
          <TabsContent value="teams" className="mt-4">
            <TeamsList teams={teams} participants={participants} onEditTeam={handleEditTeam} onDeleteTeam={handleDeleteTeam} onAddParticipant={handleAddParticipant} />
          </TabsContent>
          <TabsContent value="matches" className="mt-4">
            <MatchManagement participants={participants} teams={teams} matches={matches} eventId={eventId!} onMatchUpdate={refetch} scoreEvents={scoreEvents} />
          </TabsContent>
          <TabsContent value="tournament" className="mt-4">
            <div className="max-w-2xl mx-auto py-8">
              <TournamentSettings
                eventId={eventId!}
                participantCount={participants.length}
                teamCount={teams.length}
                onInitialized={refetch}
                status={event.tournamentStatus}
              />
            </div>
          </TabsContent>
        </Tabs>
      </div>
      {/* Participant Modals */}
      <Dialog open={isParticipantFormOpen} onOpenChange={setIsParticipantFormOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{selectedParticipant ? "Modifier le participant" : "Ajouter un participant"}</DialogTitle>
            <DialogDescription>Remplissez les détails pour le participant.</DialogDescription>
          </DialogHeader>
          <ParticipantForm participantData={selectedParticipant} teams={teams} eventId={eventId!} onSuccess={() => { setIsParticipantFormOpen(false); refetch(); }} />
        </DialogContent>
      </Dialog>
      <AlertDialog open={isParticipantDeleteOpen} onOpenChange={setIsParticipantDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Supprimer le participant ?</AlertDialogTitle>
            <AlertDialogDescription>Cela supprimera définitivement "{selectedParticipant?.name}". Cette action est irréversible.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setSelectedParticipant(null)}>Annuler</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDeleteParticipant} className="bg-destructive hover:bg-destructive/90">Supprimer</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      {/* Team Modals */}
      <Dialog open={isTeamFormOpen} onOpenChange={setIsTeamFormOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{selectedTeam ? "Modifier l'équipe" : "Créer une équipe"}</DialogTitle>
            <DialogDescription>Entrez un nom pour l'équipe.</DialogDescription>
          </DialogHeader>
          <TeamForm teamData={selectedTeam} eventId={eventId!} onSuccess={() => { setIsTeamFormOpen(false); refetch(); }} />
        </DialogContent>
      </Dialog>
      <AlertDialog open={isTeamDeleteOpen} onOpenChange={setIsTeamDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Supprimer l'équipe ?</AlertDialogTitle>
            <AlertDialogDescription>Cela supprimera définitivement l'équipe "{selectedTeam?.name}". Cette action est irréversible.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setSelectedTeam(null)}>Annuler</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDeleteTeam} className="bg-destructive hover:bg-destructive/90">Supprimer</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      {/* Re-enroll Dialog */}
      <ReEnrollDialog
        isOpen={isReEnrollOpen}
        onClose={() => setIsReEnrollOpen(false)}
        eventId={eventId!}
        existingEmails={participants.map(p => p.email)}
        onSuccess={refetch}
      />
      {/* Profile Edit Dialog */}
      <Dialog open={isProfileFormOpen} onOpenChange={setIsProfileFormOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Modifier le profil de {selectedParticipantForProfile?.name}</DialogTitle>
            <DialogDescription>Mettez à jour les informations du profil du joueur. Les modifications seront appliquées à tous les événements.</DialogDescription>
          </DialogHeader>
          {selectedParticipantForProfile && (
            <ProfileForm
              participant={selectedParticipantForProfile}
              onSuccess={() => {
                setIsProfileFormOpen(false);
                refetch();
              }}
            />
          )}
        </DialogContent>
      </Dialog>
      {/* Assign Badge Dialog */}
      <AssignBadgeDialog
        isOpen={isAssignBadgeOpen}
        onClose={() => setIsAssignBadgeOpen(false)}
        participant={selectedParticipantForBadge}
        onSuccess={() => {
          setIsAssignBadgeOpen(false);
          refetch();
        }}
      />
    </>
  );
}