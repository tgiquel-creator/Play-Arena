import { Crown, Medal, Trophy as PodiumTrophy } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
interface RankedItem {
  id: string;
  name: string;
  email?: string;
  level?: number;
  totalScore?: number;
}
interface LeaderboardTableProps<T extends RankedItem> {
  items: T[];
  title: string;
}
const rankIcons = [
  <Crown key="1" className="h-5 w-5 text-podium-gold" />,
  <Medal key="2" className="h-5 w-5 text-podium-silver" />,
  <PodiumTrophy key="3" className="h-5 w-5 text-podium-bronze" />,
];
const tableVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05,
    },
  },
};
const rowVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0 },
};
export function LeaderboardTable<T extends RankedItem>({ items, title }: LeaderboardTableProps<T>) {
  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={tableVariants}
      className="rounded-2xl border bg-card/80 backdrop-blur-sm shadow-lg"
    >
      <div className="p-6">
        <h2 className="text-2xl font-bold">{title}</h2>
      </div>
      <div className="border-t">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[80px]">Rang</TableHead>
              <TableHead>Nom</TableHead>
              <TableHead className="text-right">Score</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.length > 0 ? (
              items.map((item, index) => (
                <motion.tr
                  key={item.id}
                  variants={rowVariants}
                  className={cn(
                    "hover:bg-muted/50",
                    index < items.length - 1 && "border-b",
                    index < 3 && 'font-bold text-lg',
                    index === 0 && 'bg-podium-gold/15 hover:bg-podium-gold/25 shadow-[inset_0_0_20px_rgba(255,215,0,0.1)]',
                    index === 1 && 'bg-podium-silver/15 hover:bg-podium-silver/25',
                    index === 2 && 'bg-podium-bronze/15 hover:bg-podium-bronze/25',
                  )}
                >
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {rankIcons[index] || <span className="w-5"></span>}
                      <span>{index + 1}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {item.email ? (
                        <Link to={`/profile/${item.email}`} className="hover:underline">
                          {item.name}
                        </Link>
                      ) : (
                        <span>{item.name}</span>
                      )}
                      {item.level && <Badge variant="secondary" className="bg-background/50">Niv. {item.level}</Badge>}
                    </div>
                  </TableCell>
                  <TableCell className="text-right">{item.totalScore ?? 0}</TableCell>
                </motion.tr>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={3} className="h-24 text-center text-muted-foreground">
                  Aucun score pour le moment. La compétition est sur le point de commencer !
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </motion.div>
  );
}