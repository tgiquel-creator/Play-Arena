import React from 'react';
import { Match, Participant, Team } from '@shared/types';
import { motion } from 'framer-motion';
import { Trophy, Swords, Crown } from 'lucide-react';
import { cn } from '@/lib/utils';
interface TournamentBracketProps {
  matches: Match[];
  participants: Participant[];
  teams: Team[];
  size: number;
}
export function TournamentBracket({ matches, participants, teams, size }: TournamentBracketProps) {
  const numRounds = Math.log2(size);
  const rounds = Array.from({ length: numRounds }).map((_, roundIdx) => {
    return matches.filter(m => m.round === roundIdx).sort((a, b) => (a.position || 0) - (b.position || 0));
  });
  const getCompetitorName = (id?: string, type?: string) => {
    if (!id) return 'TBD';
    if (type === 'individual') return participants.find(p => p.id === id)?.name || 'Unknown';
    return teams.find(t => t.id === id)?.name || 'Unknown';
  };
  return (
    <div className="w-full overflow-x-auto pb-8">
      <div className="inline-flex min-w-full gap-12 p-8 items-center">
        {rounds.map((roundMatches, roundIdx) => (
          <div key={roundIdx} className="flex flex-col justify-around gap-8 h-full min-w-[240px]">
            <h3 className="text-center font-display font-bold text-muted-foreground uppercase tracking-wider text-sm mb-4">
              {roundIdx === numRounds - 1 ? 'Finale' : roundIdx === numRounds - 2 ? 'Demi-finales' : `Round ${roundIdx + 1}`}
            </h3>
            <div className="flex flex-col justify-around flex-grow gap-8">
              {Array.from({ length: size / Math.pow(2, roundIdx + 1) }).map((_, pos) => {
                const match = roundMatches.find(m => m.position === pos);
                const p1Id = match?.matchType === 'individual' ? match.participant1Id : match?.team1Id;
                const p2Id = match?.matchType === 'individual' ? match.participant2Id : match?.team2Id;
                const p1Name = getCompetitorName(p1Id, match?.matchType);
                const p2Name = getCompetitorName(p2Id, match?.matchType);
                return (
                  <motion.div 
                    key={`${roundIdx}-${pos}`}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="relative"
                  >
                    <div className={cn(
                      "flex flex-col bg-card border rounded-xl shadow-sm overflow-hidden min-w-[200px]",
                      match?.winnerId && "border-brand-purple/30"
                    )}>
                      <div className={cn(
                        "px-4 py-2 flex justify-between items-center text-sm border-b",
                        match?.winnerId === p1Id && "bg-brand-purple/10 font-bold"
                      )}>
                        <span className="truncate">{p1Name}</span>
                        {match?.winnerId === p1Id && <Crown className="h-3 w-3 text-podium-gold" />}
                      </div>
                      <div className={cn(
                        "px-4 py-2 flex justify-between items-center text-sm",
                        match?.winnerId === p2Id && "bg-brand-purple/10 font-bold"
                      )}>
                        <span className="truncate">{p2Name}</span>
                        {match?.winnerId === p2Id && <Crown className="h-3 w-3 text-podium-gold" />}
                      </div>
                    </div>
                    {/* Connecting lines - simplistic version for CSS */}
                    {roundIdx < numRounds - 1 && (
                      <div className="absolute top-1/2 -right-6 w-6 h-[1px] bg-border" />
                    )}
                  </motion.div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}