import React from 'react';
import { Match, Participant, Team } from '@shared/types';
import { motion } from 'framer-motion';
import { Crown, HelpCircle } from 'lucide-react';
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
    if (type === 'individual') return participants.find(p => p.id === id)?.name || 'Inconnu';
    return teams.find(t => t.id === id)?.name || 'Inconnu';
  };
  const getCompetitorInitial = (id?: string, type?: string) => {
    if (!id) return '?';
    const name = getCompetitorName(id, type);
    return name.charAt(0).toUpperCase();
  };
  return (
    <div className="w-full overflow-x-auto pb-12 cursor-grab active:cursor-grabbing scrollbar-hide">
      <div className="inline-flex min-w-full gap-16 p-8 items-stretch justify-start">
        {rounds.map((roundMatches, roundIdx) => (
          <div key={roundIdx} className="flex flex-col min-w-[240px]">
            <div className="text-center mb-8">
              <h3 className="font-display font-bold text-muted-foreground uppercase tracking-[0.2em] text-xs">
                {roundIdx === numRounds - 1 ? '🏆 Finale' : roundIdx === numRounds - 2 ? '⚡ Demi-finales' : `Étape ${roundIdx + 1}`}
              </h3>
            </div>
            <div className="flex flex-col justify-around flex-grow gap-4 relative">
              {Array.from({ length: size / Math.pow(2, roundIdx + 1) }).map((_, pos) => {
                const match = roundMatches.find(m => m.position === pos);
                const p1Id = match?.matchType === 'individual' ? match.participant1Id : match?.team1Id;
                const p2Id = match?.matchType === 'individual' ? match.participant2Id : match?.team2Id;
                const p1Name = getCompetitorName(p1Id, match?.matchType);
                const p2Name = getCompetitorName(p2Id, match?.matchType);
                const isFinished = !!match?.winnerId;
                return (
                  <motion.div
                    key={`${roundIdx}-${pos}`}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: roundIdx * 0.1 + pos * 0.05 }}
                    className="relative group"
                  >
                    <div className={cn(
                      "flex flex-col bg-card border rounded-xl shadow-soft overflow-hidden transition-all duration-300",
                      isFinished ? "border-brand-purple/40 ring-1 ring-brand-purple/10" : "border-border group-hover:border-primary/30"
                    )}>
                      {/* Player 1 */}
                      <div className={cn(
                        "px-4 py-3 flex justify-between items-center text-sm border-b transition-colors",
                        match?.winnerId === p1Id && "bg-brand-purple/5 font-bold text-primary",
                        match?.winnerId && match.winnerId !== p1Id && "opacity-50 grayscale-[0.5]"
                      )}>
                        <div className="flex items-center gap-3 truncate">
                          <div className={cn(
                            "w-6 h-6 rounded-md flex items-center justify-center text-[10px] font-bold text-white",
                            p1Id ? "bg-gradient-to-br from-indigo-500 to-purple-500" : "bg-muted text-muted-foreground"
                          )}>
                            {getCompetitorInitial(p1Id, match?.matchType)}
                          </div>
                          <span className="truncate">{p1Name}</span>
                        </div>
                        {match?.winnerId === p1Id && <Crown className="h-4 w-4 text-podium-gold shrink-0" />}
                      </div>
                      {/* Player 2 */}
                      <div className={cn(
                        "px-4 py-3 flex justify-between items-center text-sm transition-colors",
                        match?.winnerId === p2Id && "bg-brand-purple/5 font-bold text-primary",
                        match?.winnerId && match.winnerId !== p2Id && "opacity-50 grayscale-[0.5]"
                      )}>
                        <div className="flex items-center gap-3 truncate">
                          <div className={cn(
                            "w-6 h-6 rounded-md flex items-center justify-center text-[10px] font-bold text-white",
                            p2Id ? "bg-gradient-to-br from-indigo-500 to-purple-500" : "bg-muted text-muted-foreground"
                          )}>
                            {getCompetitorInitial(p2Id, match?.matchType)}
                          </div>
                          <span className="truncate">{p2Name}</span>
                        </div>
                        {match?.winnerId === p2Id && <Crown className="h-4 w-4 text-podium-gold shrink-0" />}
                      </div>
                    </div>
                    {/* Sophisticated Connector Lines */}
                    {roundIdx < numRounds - 1 && (
                      <>
                        {/* Horizontal out */}
                        <div className="absolute top-1/2 -right-8 w-8 h-[1px] bg-border group-hover:bg-primary/50 transition-colors" />
                        {/* Vertical joiner */}
                        {pos % 2 === 0 ? (
                          <div 
                            className="absolute -right-8 bg-border group-hover:bg-primary/50 transition-colors" 
                            style={{ 
                              top: '50%', 
                              height: 'calc(50% + 2rem)', // Adjusted based on gap
                              width: '1px' 
                            }} 
                          />
                        ) : (
                          <div 
                            className="absolute -right-8 bg-border group-hover:bg-primary/50 transition-colors" 
                            style={{ 
                              bottom: '50%', 
                              height: 'calc(50% + 2rem)', 
                              width: '1px' 
                            }} 
                          />
                        )}
                      </>
                    )}
                    {/* Final Trophy Indicator */}
                    {roundIdx === numRounds - 1 && isFinished && (
                      <div className="absolute top-1/2 -right-12 -translate-y-1/2 flex flex-col items-center animate-bounce">
                        <HelpCircle className="h-8 w-8 text-podium-gold fill-podium-gold/10" />
                      </div>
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