import { MoreHorizontal, Edit, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Badge } from "@shared/types";
interface BadgesListProps {
  badges: Badge[];
  onEdit: (badge: Badge) => void;
  onDelete: (badgeId: string) => void;
}
export function BadgesList({ badges, onEdit, onDelete }: BadgesListProps) {
  if (badges.length === 0) {
    return (
      <div className="text-center py-24 border-2 border-dashed rounded-2xl">
        <h3 className="text-2xl font-semibold">Aucun badge trouvé</h3>
        <p className="text-muted-foreground mt-2">Commencez par créer votre premier badge de récompense.</p>
      </div>
    );
  }
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {badges.map((badge) => (
        <Card key={badge.id} className="flex flex-col">
          <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
            <div className="flex-grow pr-2">
              <CardTitle className="text-lg font-medium truncate">{badge.name}</CardTitle>
            </div>
            <AlertDialog>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-8 w-8 flex-shrink-0">
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => onEdit(badge)}>
                    <Edit className="mr-2 h-4 w-4" /> Modifier
                  </DropdownMenuItem>
                  <AlertDialogTrigger asChild>
                    <DropdownMenuItem onSelect={(e) => e.preventDefault()} className="text-red-500 focus:text-red-500">
                      <Trash2 className="mr-2 h-4 w-4" /> Supprimer
                    </DropdownMenuItem>
                  </AlertDialogTrigger>
                </DropdownMenuContent>
              </DropdownMenu>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Êtes-vous sûr de vouloir supprimer ce badge ?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Cette action est irréversible. Le badge "{badge.name}" sera définitivement supprimé.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Annuler</AlertDialogCancel>
                  <AlertDialogAction onClick={() => onDelete(badge.id)} className="bg-destructive hover:bg-destructive/90">Supprimer</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </CardHeader>
          <CardContent className="flex flex-col flex-grow items-center text-center">
            <img src={badge.iconUrl} alt={badge.name} className="w-24 h-24 object-contain mb-4" />
            <CardDescription>{badge.description}</CardDescription>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}