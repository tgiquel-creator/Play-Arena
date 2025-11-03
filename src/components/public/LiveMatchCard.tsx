import { Link } from 'react-router-dom';
import { LiveMatch } from '@shared/types';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { motion, AnimatePresence } from 'framer-motion';
import { Swords, Calendar, Users } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { MatchPrediction } from './MatchPrediction';
import { useLiveMatches } from '@/hooks/useLiveMatches';
interface LiveMatchCardProps {
  match: LiveMatch;
  index: number;
}
const Score = ({ score }: { score: number }) => (
  <AnimatePresence mode="wait">
    <motion.div
      key={score}
      initial={{ y: -10, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: 10, opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="text-4xl md:text-5xl font-bold text-gradient"
    >
      {score}
    </motion.div>
  </AnimatePresence>
);
export function LiveMatchCard({ match, index }: LiveMatchCardProps) {
  const { refetch } = useLiveMatches();
  const isTeamMatch = match.matchType === 'team';
  const competitor1Name = isTeamMatch ? match.team1Name : match.participant1Name;
  const competitor2Name = isTeamMatch ? match.team2Name : match.participant2Name;
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
    >
      <Card className="h-full flex flex-col overflow-hidden shadow-lg hover:shadow-2xl transition-shadow duration-300 rounded-2xl">
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle className="text-lg truncate">{match.eventName}</CardTitle>
            <Badge variant={match.winnerId ? "secondary" : "destructive"}>
              {match.winnerId ? "Terminé" : "En direct"}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="flex-grow flex items-center justify-between gap-2 md:gap-4">
          <div className="flex-1 min-w-0 flex flex-col items-center gap-2 text-center">
            <Avatar className="h-16 w-16 text-2xl">
              {isTeamMatch ? (
                <Users className="h-8 w-8" />
              ) : (
                <>
                  <AvatarImage src={match.participant1AvatarUrl} alt={competitor1Name} />
                  <AvatarFallback>{competitor1Name?.charAt(0)}</AvatarFallback>
                </>
              )}
            </Avatar>
            <span className="font-semibold truncate w-full">{competitor1Name}</span>
          </div>
          <div className="flex-shrink-0 flex flex-col items-center">
            <div className="flex items-center gap-2 md:gap-4">
              <Score score={match.participant1Score ?? 0} />
              <Swords className="h-6 w-6 text-muted-foreground" />
              <Score score={match.participant2Score ?? 0} />
            </div>
          </div>
          <div className="flex-1 min-w-0 flex flex-col items-center gap-2 text-center">
            <Avatar className="h-16 w-16 text-2xl">
              {isTeamMatch ? (
                <Users className="h-8 w-8" />
              ) : (
                <>
                  <AvatarImage src={match.participant2AvatarUrl} alt={competitor2Name} />
                  <AvatarFallback>{competitor2Name?.charAt(0)}</AvatarFallback>
                </>
              )}
            </Avatar>
            <span className="font-semibold truncate w-full">{competitor2Name}</span>
          </div>
        </CardContent>
        <CardFooter className="bg-muted/50 p-4 flex flex-col gap-4 text-sm">
          <div className="w-full">
            <MatchPrediction
              matchId={match.id}
              participant1Id={match.participant1Id!}
              participant2Id={match.participant2Id!}
              team1Id={match.team1Id}
              team2Id={match.team2Id}
              team1Name={match.team1Name}
              team2Name={match.team2Name}
              participant1Votes={match.participant1Votes ?? 0}
              participant2Votes={match.participant2Votes ?? 0}
              currentUserVote={match.currentUserVote}
              isFinished={!!match.winnerId}
              onVoteSuccess={refetch}
              matchType={match.matchType}
            />
          </div>
          <div className="w-full flex justify-between items-center">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Calendar className="h-4 w-4" />
              <span>
                {format(new Date(match.eventDate), "PPP", { locale: fr })}
                {(match as any).time && ` à ${(match as any).time}`}
              </span>
            </div>
            <Link to={`/events/${match.eventId}`} className="text-primary hover:underline font-semibold">
              Voir l'événement
            </Link>
          </div>
        </CardFooter>
      </Card>
    </motion.div>
  );
}