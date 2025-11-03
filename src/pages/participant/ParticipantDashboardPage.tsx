import { useParticipantDashboard } from '@/hooks/useParticipantDashboard';
import { Skeleton } from '@/components/ui/skeleton';
import { LiveMatchCard } from '@/components/public/LiveMatchCard';
import { PastEventCard } from '@/components/participant/PastEventCard';
import { Swords, History, BarChart3, Shield } from 'lucide-react';
import { GlobalLeaderboardTable } from '@/components/admin/GlobalLeaderboardTable';
import { useParticipantAuthStore } from '@/stores/participantAuthStore';
import { ParticipantTeamCard } from '@/components/participant/ParticipantTeamCard';
export default function ParticipantDashboardPage() {
  const { data, isLoading, error } = useParticipantDashboard();
  const participant = useParticipantAuthStore((state) => state.participant);
  const renderLoading = () => (
    <div className="space-y-12">
      <div>
        <Skeleton className="h-8 w-64 mb-6" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {Array.from({ length: 2 }).map((_, i) => <Skeleton key={i} className="h-64 rounded-2xl" />)}
        </div>
      </div>
      <div>
        <Skeleton className="h-8 w-64 mb-6" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-40 rounded-2xl" />)}
        </div>
      </div>
      <div>
        <Skeleton className="h-8 w-64 mb-6" />
        <Skeleton className="h-96 w-full" />
      </div>
    </div>
  );
  if (isLoading) {
    return renderLoading();
  }
  if (error) {
    return <div className="text-center text-red-500">{error}</div>;
  }
  return (
    <div className="max-w-7xl mx-auto space-y-12">
      <section>
        <h2 className="text-3xl font-bold flex items-center gap-3 mb-6">
          <span className="relative flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
          </span>
          Vos Matchs en Direct
        </h2>
        {data?.liveMatches && data.liveMatches.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {data.liveMatches.map((match, index) => (
              <LiveMatchCard key={match.id} match={match} index={index} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 border-2 border-dashed rounded-2xl">
            <Swords className="mx-auto h-12 w-12 text-muted-foreground" />
            <h3 className="mt-4 text-xl font-semibold">Aucun match en direct pour le moment</h3>
            <p className="mt-2 text-muted-foreground">Revenez plus tard pour suivre l'action !</p>
          </div>
        )}
      </section>
      <section>
        <h2 className="text-3xl font-bold flex items-center gap-3 mb-6">
          <Shield className="h-8 w-8 text-primary" />
          Mes Équipes
        </h2>
        {data?.teams && data.teams.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {data.teams.map((team) => (
              <ParticipantTeamCard key={team.teamId} teamSummary={team} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 border-2 border-dashed rounded-2xl">
            <Shield className="mx-auto h-12 w-12 text-muted-foreground" />
            <h3 className="mt-4 text-xl font-semibold">Vous n'êtes dans aucune équipe</h3>
            <p className="mt-2 text-muted-foreground">Vos équipes apparaîtront ici.</p>
          </div>
        )}
      </section>
      <section>
        <h2 className="text-3xl font-bold flex items-center gap-3 mb-6">
          <BarChart3 className="h-8 w-8 text-primary" />
          Classement Global
        </h2>
        {data?.globalLeaderboard && data.globalLeaderboard.length > 0 ? (
          <GlobalLeaderboardTable data={data.globalLeaderboard} highlightEmail={participant?.email} />
        ) : (
          <div className="text-center py-16 border-2 border-dashed rounded-2xl">
            <BarChart3 className="mx-auto h-12 w-12 text-muted-foreground" />
            <h3 className="mt-4 text-xl font-semibold">Le classement est vide</h3>
            <p className="mt-2 text-muted-foreground">Les résultats apparaîtront ici une fois les matchs terminés.</p>
          </div>
        )}
      </section>
      <section>
        <h2 className="text-3xl font-bold flex items-center gap-3 mb-6">
          <History className="h-8 w-8 text-primary" />
          Historique des Événements
        </h2>
        {data?.pastEvents && data.pastEvents.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {data.pastEvents.map((eventSummary) => (
              <PastEventCard key={eventSummary.eventId} summary={eventSummary} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 border-2 border-dashed rounded-2xl">
            <History className="mx-auto h-12 w-12 text-muted-foreground" />
            <h3 className="mt-4 text-xl font-semibold">Aucun événement passé</h3>
            <p className="mt-2 text-muted-foreground">Votre historique de compétition apparaîtra ici.</p>
          </div>
        )}
      </section>
    </div>
  );
}