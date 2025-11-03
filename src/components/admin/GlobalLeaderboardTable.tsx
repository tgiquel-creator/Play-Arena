import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { GlobalLeaderboardEntry } from "@shared/types";
import { Crown, Medal, Trophy } from "lucide-react";
import { cn } from "@/lib/utils";
import { Link } from "react-router-dom";
interface GlobalLeaderboardTableProps {
  data: GlobalLeaderboardEntry[];
  highlightEmail?: string;
}
const rankIcons = [
  <Crown key="1" className="h-5 w-5 text-podium-gold" />,
  <Medal key="2" className="h-5 w-5 text-podium-silver" />,
  <Trophy key="3" className="h-5 w-5 text-podium-bronze" />,
];
export function GlobalLeaderboardTable({ data, highlightEmail }: GlobalLeaderboardTableProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Classement général des joueurs</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[80px]">Rang</TableHead>
                <TableHead>Joueur</TableHead>
                <TableHead className="text-center">Points</TableHead>
                <TableHead className="text-center">Victoires</TableHead>
                <TableHead className="text-center">Défaites</TableHead>
                <TableHead className="text-center">Nuls</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.length > 0 ? (
                data.map((entry, index) => (
                  <TableRow
                    key={entry.participantEmail}
                    className={cn(
                      index < 3 && 'font-bold',
                      index === 0 && 'bg-podium-gold/10',
                      index === 1 && 'bg-podium-silver/10',
                      index === 2 && 'bg-podium-bronze/10',
                      entry.participantEmail === highlightEmail && 'bg-primary/10'
                    )}
                  >
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {rankIcons[index] || <span className="w-5"></span>}
                        <span>{index + 1}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Link to={`/profile/${entry.participantEmail}`} className="hover:underline font-medium">
                        {entry.participantName}
                      </Link>
                    </TableCell>
                    <TableCell className="text-center font-bold text-lg text-primary">{entry.points}</TableCell>
                    <TableCell className="text-center text-green-600">{entry.wins}</TableCell>
                    <TableCell className="text-center text-red-600">{entry.losses}</TableCell>
                    <TableCell className="text-center text-gray-500">{entry.draws}</TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} className="h-24 text-center">
                    Aucune donnée de classement disponible.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}