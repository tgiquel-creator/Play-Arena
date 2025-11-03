import { useState, useEffect, useCallback } from "react";
import { PlusCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { BadgeForm } from "@/components/admin/BadgeForm";
import { BadgesList } from "@/components/admin/BadgesList";
import { api } from "@/lib/api-client";
import { Badge } from "@shared/types";
import { toast } from "sonner";
export default function BadgesPage() {
  const [badges, setBadges] = useState<Badge[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedBadge, setSelectedBadge] = useState<Badge | null>(null);
  const fetchBadges = useCallback(async () => {
    setIsLoading(true);
    try {
      const fetchedBadges = await api<Badge[]>("/api/admin/badges");
      setBadges(fetchedBadges);
    } catch (error) {
      toast.error("Échec de la récupération des badges.");
    } finally {
      setIsLoading(false);
    }
  }, []);
  useEffect(() => {
    fetchBadges();
  }, [fetchBadges]);
  const handleFormSuccess = () => {
    setIsFormOpen(false);
    setSelectedBadge(null);
    fetchBadges();
  };
  const handleCreateNew = () => {
    setSelectedBadge(null);
    setIsFormOpen(true);
  };
  const handleEdit = (badge: Badge) => {
    setSelectedBadge(badge);
    setIsFormOpen(true);
  };
  const handleDelete = async (badgeId: string) => {
    try {
      await api(`/api/admin/badges/${badgeId}`, { method: "DELETE" });
      toast.success("Badge supprimé avec succès.");
      fetchBadges();
    } catch (error) {
      toast.error("Échec de la suppression du badge.");
    }
  };
  const renderSkeleton = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {Array.from({ length: 4 }).map((_, i) => (
        <Skeleton key={i} className="h-48 rounded-2xl" />
      ))}
    </div>
  );
  return (
    <>
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Gestion des Badges</h1>
        <Button onClick={handleCreateNew}>
          <PlusCircle className="mr-2 h-4 w-4" />
          Créer un Badge
        </Button>
      </div>
      <div className="py-8">
        {isLoading ? renderSkeleton() : (
          <BadgesList
            badges={badges}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        )}
      </div>
      <Dialog open={isFormOpen} onOpenChange={(open) => { if (!open) { setSelectedBadge(null); } setIsFormOpen(open); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{selectedBadge ? "Modifier le Badge" : "Créer un nouveau Badge"}</DialogTitle>
            <DialogDescription>
              {selectedBadge ? "Mettez à jour les détails de ce badge." : "Remplissez les détails pour le nouveau badge."}
            </DialogDescription>
          </DialogHeader>
          <BadgeForm badgeData={selectedBadge} onSuccess={handleFormSuccess} />
        </DialogContent>
      </Dialog>
    </>
  );
}