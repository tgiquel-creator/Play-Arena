import { useState, useEffect } from "react";
import { api } from "@/lib/api-client";
import { GlobalLeaderboardEntry } from "@shared/types";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";
import { GlobalLeaderboardTable } from "@/components/admin/GlobalLeaderboardTable";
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
      <Skeleton className="h-12 w-full" />
      <Skeleton className="h-12 w-full" />
      <Skeleton className="h-12 w-full" />
      <Skeleton className="h-12 w-full" />
      <Skeleton className="h-12 w-full" />
    </div>
  );
  return (
    <>
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Classement Global</h1>
      </div>
      <div className="py-8">
        {isLoading ? renderSkeleton() : <GlobalLeaderboardTable data={leaderboardData} />}
      </div>
    </>
  );
}