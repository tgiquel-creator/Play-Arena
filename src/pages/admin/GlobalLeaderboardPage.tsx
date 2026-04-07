import { useState, useEffect } from "react";
import { api } from "@/lib/api-client";
import { GlobalLeaderboardEntry } from "@shared/types";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";
import { GlobalLeaderboardTable } from "@/components/admin/GlobalLeaderboardTable";
import { Trophy, Star } from "lucide-react";
import { motion } from "framer-motion";
export default function GlobalLeaderboardPage() {
  const [leaderboardData, setLeaderboardData] = useState<GlobalLeaderboardEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  useEffect(() => {
    const fetchLeaderboard = async () => {
      setIsLoading(true);
      try {
        const data = await api<GlobalLeaderboardEntry[]>("/api/leaderboard/global");
        setLeaderboardData(data);
      } catch (error) {
        toast.error("Échec de la récupération du classement global.");
      } finally {
        setIsLoading(false);
      }
    };
    fetchLeaderboard();
  }, []);
  const renderSkeleton = () => (
    <div className="space-y-4">
      {Array.from({ length: 8 }).map((_, i) => (
        <Skeleton key={i} className="h-14 w-full rounded-lg" />
      ))}
    </div>
  );
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="py-8 md:py-10 lg:py-12 space-y-8">
        <header className="space-y-4">
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-4"
          >
            <div className="p-3 bg-podium-gold/10 rounded-2xl">
              <Trophy className="h-8 w-8 text-podium-gold" />
            </div>
            <div>
              <h1 className="text-3xl font-bold font-display text-gradient">Classement Global</h1>
              <p className="text-muted-foreground">Performances cumulées de tous les athlètes de la plateforme.</p>
            </div>
          </motion.div>
        </header>
        <div className="relative">
          <div className="absolute -top-6 -left-6 opacity-10 pointer-events-none">
            <Star className="w-24 h-24 text-primary rotating" />
          </div>
          {isLoading ? renderSkeleton() : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5 }}
            >
              <GlobalLeaderboardTable data={leaderboardData} />
            </motion.div>
          )}
        </div>
        <footer className="pt-12 text-center text-muted-foreground/60 text-xs">
          <p>© 2025 Play Arena — Données mises à jour en temps réel.</p>
        </footer>
      </div>
    </div>
  );
}