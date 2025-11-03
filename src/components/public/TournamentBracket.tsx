import React from 'react';
import { Match, Participant, Team } from '@shared/types';
import { motion } from 'framer-motion';
import { Crown, Trophy } from 'lucide-react';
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
    if (!id) return 'En attente';
    if (type === 'individual') return participants.find(p => p.id === id)?.name || 'Inconnu';
    return teams.find(t => t.id === id)?.name || 'Équipe inconnue';
  };
  const getCompetitorInitial = (id?: string, type?: string) => {
    if (!id) return '?';
    const name = getCompetitorName(id, type);
    return name.charAt(0).toUpperCase();
  };
  return (
    <div className="w-full overflow-x-auto pb-12 cursor-grab active:cursor-grabbing scrollbar-hide">
      <div className="inline-flex min-w-full gap-24 p-8 items-stretch justify-start">
        {rounds.map((roundMatches, roundIdx) => (
          <div key={roundIdx} className="flex flex-col min-w-[280px]">
            <div className="text-center mb-10">
              <h3 className="font-display font-bold text-muted-foreground uppercase tracking-[0.25em] text-xs">
                {roundIdx === numRounds - 1 ? '🏆 Finale' : roundIdx === numRounds - 2 ? '⚡ Demi-finales' : `Étape ${roundIdx + 1}`}
              </h3>
            </div>
            <div className="flex flex-col justify-around flex-grow gap-8 relative">
              {Array.from({ length: size / Math.pow(2, roundIdx + 1) }).map((_, pos) => {
                const match = roundMatches.find(m => m.position === pos);
                const p1Id = match?.matchType === 'individual' ? match.participant1Id : match?.team1Id;
                const p2Id = match?.matchType === 'individual' ? match.participant2Id : match?.team2Id;
                const p1Name = getCompetitorName(p1Id, match?.matchType);
                const p2Name = getCompetitorName(p2Id, match?.matchType);
                const isFinished = !!match?.winnerId;
                const isFinal = roundIdx === numRounds - 1;
                return (
                  <motion.div
                    key={`${roundIdx}-${pos}`}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: roundIdx * 0.15 + pos * 0.05 }}
                    className="relative group z-10"
                  >
                    <div className={cn(
                      "flex flex-col bg-card border rounded-2xl shadow-soft overflow-hidden transition-all duration-500",
                      isFinished ? "border-brand-purple/40 ring-1 ring-brand-purple/10" : "border-border group-hover:border-primary/40",
                      isFinal && isFinished && "shadow-glow-lg border-podium-gold/50"
                    )}>
                      {/* Player 1 */}
                      <div className={cn(
                        "px-5 py-4 flex justify-between items-center text-sm border-b transition-colors",
                        match?.winnerId === p1Id && "bg-brand-purple/5 font-bold text-primary",
                        match?.winnerId && match.winnerId !== p1Id && "opacity-40 grayscale-[0.5]"
                      )}>
                        <div className="flex items-center gap-3 truncate">
                          <div className={cn(
                            "w-7 h-7 rounded-lg flex items-center justify-center text-[10px] font-bold text-white transition-transform duration-300",
                            p1Id ? "bg-gradient-to-br from-indigo-500 to-purple-600" : "bg-muted text-muted-foreground",
                            match?.winnerId === p1Id && "scale-110"
                          )}>
                            {getCompetitorInitial(p1Id, match?.matchType)}
                          </div>
                          <span className={cn("truncate", !p1Id && "italic text-muted-foreground")}>{p1Name}</span>
                        </div>
                        {match?.winnerId === p1Id && <Crown className="h-4 w-4 text-podium-gold shrink-0 animate-bounce" />}
                      </div>
                      {/* Player 2 */}
                      <div className={cn(
                        "px-5 py-4 flex justify-between items-center text-sm transition-colors",
                        match?.winnerId === p2Id && "bg-brand-purple/5 font-bold text-primary",
                        match?.winnerId && match.winnerId !== p2Id && "opacity-40 grayscale-[0.5]"
                      )}>
                        <div className="flex items-center gap-3 truncate">
                          <div className={cn(
                            "w-7 h-7 rounded-lg flex items-center justify-center text-[10px] font-bold text-white transition-transform duration-300",
                            p2Id ? "bg-gradient-to-br from-indigo-500 to-purple-600" : "bg-muted text-muted-foreground",
                            match?.winnerId === p2Id && "scale-110"
                          )}>
                            {getCompetitorInitial(p2Id, match?.matchType)}
                          </div>
                          <span className={cn("truncate", !p2Id && "italic text-muted-foreground")}>{p2Name}</span>
                        </div>
                        {match?.winnerId === p2Id && <Crown className="h-4 w-4 text-podium-gold shrink-0 animate-bounce" />}
                      </div>
                    </div>
                    {/* Accurate Connector Lines */}
                    {roundIdx < numRounds - 1 && (
                      <div className="absolute top-1/2 -right-12 w-12 flex items-center justify-center pointer-events-none">
                        {/* Horizontal exiting line */}
                        <div className={cn(
                          "w-full h-[2px] transition-colors duration-500",
                          isFinished ? "bg-brand-purple/40" : "bg-border group-hover:bg-primary/30"
                        )} />
                        {/* Vertical joiner line */}
                        {pos % 2 === 0 ? (
                          <div className={cn(
                            "absolute right-0 w-[2px] transition-colors duration-500",
                            isFinished ? "bg-brand-purple/40" : "bg-border"
                          )} style={{
                            top: '50%',
                            height: 'calc(50% + 2.5rem)' 
                          }} />
                        ) : (
                          <div className={cn(
                            "absolute right-0 w-[2px] transition-colors duration-500",
                            isFinished ? "bg-brand-purple/40" : "bg-border"
                          )} style={{
                            bottom: '50%',
                            height: 'calc(50% + 2.5rem)'
                          }} />
                        )}
                      </div>
                    )}
                    {/* Final Winner Indicator */}
                    {isFinal && isFinished && (
                      <motion.div 
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="absolute top-1/2 -right-16 -translate-y-1/2 flex flex-col items-center"
                      >
                        <div className="p-3 bg-podium-gold/20 rounded-full shadow-glow">
                          <Trophy className="h-8 w-8 text-podium-gold" />
                        </div>
                      </motion.div>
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