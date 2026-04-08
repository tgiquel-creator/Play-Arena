import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, MoreHorizontal, Calendar as CalendarIcon, Edit, Trash2, Eye, MapPin } from "lucide-react";
import { motion, Variants } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { EventForm } from "@/components/admin/EventForm";
import { api } from "@/lib/api-client";
import { Event } from "@shared/types";
import { toast } from "sonner";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { Skeleton } from "@/components/ui/skeleton";
const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};
const itemVariants: Variants = {
  hidden: { y: 20, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: {
      type: "spring",
      stiffness: 100,
    },
  },
};
export default function EventsPage() {
  const navigate = useNavigate();
  const [events, setEvents] = useState<Event[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const fetchEvents = useCallback(async () => {
    setIsLoading(true);
    try {
      const fetchedEvents = await api<Event[]>("/api/events");
      setEvents(fetchedEvents);
    } catch (error) {
      toast.error("Échec de la récupération des événements.");
    } finally {
      setIsLoading(false);
    }
  }, []);
  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);
  const handleFormSuccess = () => {
    setIsFormOpen(false);
    setSelectedEvent(null);
    fetchEvents();
  };
  const handleCreateNew = () => {
    setSelectedEvent(null);
    setIsFormOpen(true);
  };
  const handleEdit = (event: Event) => {
    setSelectedEvent(event);
    setIsFormOpen(true);
  };
  const confirmDelete = async (eventId: string) => {
    try {
      await api(`/api/events/${eventId}`, { method: "DELETE" });
      toast.success(`Événement supprimé avec succès.`);
      fetchEvents();
    } catch (error) {
      toast.error("Échec de la suppression de l'événement.");
    }
  };
  const renderSkeleton = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
      {Array.from({ length: 3 }).map((_, i) => (
        <Skeleton key={i} className="h-64 rounded-2xl" />
      ))}
    </div>
  );
  const renderEmptyState = () => (
    <div className="text-center py-24 border-2 border-dashed rounded-2xl">
      <h3 className="text-2xl font-semibold">Aucun événement trouvé</h3>
      <p className="text-muted-foreground mt-2 mb-6">Commencez par créer votre premier événement.</p>
      <Button onClick={handleCreateNew}>
        <Plus className="mr-2 h-4 w-4" />
        Créer un événement
      </Button>
    </div>
  );
  return (
    <>
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Événements</h1>
      </div>
      <div className="py-8">
        {isLoading ? renderSkeleton() : events.length > 0 ? (
          <motion.div
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            {events.map((event) => (
              <motion.div key={event.id} variants={itemVariants}>
                <Card
                  className="relative flex flex-col h-64 rounded-2xl overflow-hidden group shadow-lg hover:shadow-2xl transition-all duration-300"
                >
                  <div
                    className="absolute inset-0 bg-cover bg-center transition-transform duration-300 group-hover:scale-110"
                    style={{ backgroundImage: `url(${event.imageUrl || `https://source.unsplash.com/800x600/?gaming,arena,${event.id}`})` }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
                  <div className="relative flex flex-col h-full p-6 text-white">
                    <CardHeader className="p-0">
                      <CardTitle className="flex justify-between items-start">
                        <span className="truncate pr-2 text-2xl">{event.name}</span>
                        <AlertDialog>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-8 w-8 flex-shrink-0 text-white hover:bg-white/20 hover:text-white">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => handleEdit(event)}>
                                <Edit className="mr-2 h-4 w-4" /> Modifier
                              </DropdownMenuItem>
                              <DropdownMenuItem onSelect={() => window.open(`/events/${event.id}`, '_blank')}>
                                <Eye className="mr-2 h-4 w-4" /> Vue Publique
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <AlertDialogTrigger asChild>
                                <DropdownMenuItem onSelect={(e) => e.preventDefault()} className="text-red-500 focus:text-red-500">
                                  <Trash2 className="mr-2 h-4 w-4" /> Supprimer
                                </DropdownMenuItem>
                              </AlertDialogTrigger>
                            </DropdownMenuContent>
                          </DropdownMenu>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Êtes-vous absolument certain ?</AlertDialogTitle>
                              <AlertDialogDescription>
                                Cette action est irréversible. Cela supprimera définitivement l'événement "{event.name}".
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Annuler</AlertDialogCancel>
                              <AlertDialogAction onClick={() => confirmDelete(event.id)} className="bg-destructive hover:bg-destructive/90">Supprimer</AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </CardTitle>
                      <CardDescription className="flex flex-col text-white/80 pt-1">
                        <div className="flex items-center">
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {format(new Date(event.date), "PPP", { locale: fr })}
                          {event.time && ` à ${event.time}`}
                        </div>
                        {event.location && (
                          <div className="flex items-center mt-1">
                            <MapPin className="mr-2 h-4 w-4" />
                            {event.location}
                          </div>
                        )}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="p-0 flex-grow" />
                    <CardFooter className="p-0">
                      <Button variant="secondary" size="sm" onClick={() => navigate(`/admin/events/${event.id}`)}>Gérer</Button>
                    </CardFooter>
                  </div>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        ) : renderEmptyState()}
      </div>
      <Button
        onClick={handleCreateNew}
        className="fixed bottom-6 right-6 h-16 w-16 rounded-full shadow-lg btn-gradient"
      >
        <Plus className="h-8 w-8" />
      </Button>
      <Dialog open={isFormOpen} onOpenChange={(open) => { if (!open) { setSelectedEvent(null); } setIsFormOpen(open); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{selectedEvent ? "Modifier l'événement" : "Créer un nouvel événement"}</DialogTitle>
            <DialogDescription>
              {selectedEvent ? "Mettez à jour les détails de votre événement." : "Remplissez les détails pour votre nouvel événement."}
            </DialogDescription>
          </DialogHeader>
          <EventForm eventData={selectedEvent} onSuccess={handleFormSuccess} />
        </DialogContent>
      </Dialog>
    </>
  );
}