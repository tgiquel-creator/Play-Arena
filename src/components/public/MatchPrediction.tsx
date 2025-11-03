import { useState } from 'react';
import { motion } from 'framer-motion';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { useParticipantAuthStore } from '@/stores/participantAuthStore';
import { api } from '@/lib/api-client';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { CheckCircle } from 'lucide-react';
interface MatchPredictionProps {
  matchId: string;
  matchType: 'individual' | 'team';
  participant1Id: string;
  participant2Id: string;
  team1Id?: string;
  team2Id?: string;
  team1Name?: string;
  team2Name?: string;
  participant1Votes: number;
  participant2Votes: number;
  currentUserVote?: string;
  isFinished: boolean;
  onVoteSuccess: () => void;
}
export function MatchPrediction({
  matchId,
  matchType,
  participant1Id,
  participant2Id,
  team1Id,
  team2Id,
  team1Name,
  team2Name,
  participant1Votes,
  participant2Votes,
  currentUserVote,
  isFinished,
  onVoteSuccess,
}: MatchPredictionProps) {
  const { isLoggedIn, participant } = useParticipantAuthStore();
  const [isVoting, setIsVoting] = useState(false);
  const totalVotes = participant1Votes + participant2Votes;
  const p1VotePercentage = totalVotes > 0 ? (participant1Votes / totalVotes) * 100 : 50;
  const handleVote = async (predictedWinnerId: string) => {
    if (!isLoggedIn || !participant) {
      toast.info("Veuillez vous connecter pour voter.");
      return;
    }
    setIsVoting(true);
    try {
      await api(`/api/participant/matches/${matchId}/predict?email=${encodeURIComponent(participant.email)}`, {
        method: 'POST',
        body: JSON.stringify({ predictedWinnerId }),
      });
      toast.success("Votre pronostic a été enregistré !");
      onVoteSuccess();
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Échec de l'enregistrement du vote.";
      toast.error(errorMessage);
    } finally {
      setIsVoting(false);
    }
  };
  const hasVoted = !!currentUserVote;
  const canVote = isLoggedIn && !isFinished && !hasVoted;
  const competitor1Id = matchType === 'individual' ? participant1Id : team1Id;
  const competitor2Id = matchType === 'individual' ? participant2Id : team2Id;
  return (
    <div className="w-full space-y-2">
      <div className="relative w-full h-3 bg-muted rounded-full overflow-hidden">
        <motion.div
          className="h-full bg-brand-purple"
          initial={{ width: '50%' }}
          animate={{ width: `${p1VotePercentage}%` }}
          transition={{ duration: 0.5, ease: 'easeInOut' }}
        />
      </div>
      <div className="flex justify-between text-xs text-muted-foreground">
        <span>{totalVotes > 0 ? `${Math.round(p1VotePercentage)}%` : '-'}</span>
        <span>{totalVotes > 0 ? `${100 - Math.round(p1VotePercentage)}%` : '-'}</span>
      </div>
      {isLoggedIn && (
        <div className="pt-2">
          {hasVoted ? (
            <div className="flex items-center justify-center text-sm font-semibold text-green-500">
              <CheckCircle className="mr-2 h-4 w-4" />
              Vous avez voté
            </div>
          ) : isFinished ? (
            <div className="text-center text-sm text-muted-foreground">Les votes sont clos.</div>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleVote(competitor1Id!)}
                disabled={isVoting || !canVote}
                className={cn("transition-all", currentUserVote === competitor1Id && "border-primary ring-2 ring-primary")}
              >
                Voter {matchType === 'team' && team1Name}
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleVote(competitor2Id!)}
                disabled={isVoting || !canVote}
                className={cn("transition-all", currentUserVote === competitor2Id && "border-primary ring-2 ring-primary")}
              >
                Voter {matchType === 'team' && team2Name}
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}