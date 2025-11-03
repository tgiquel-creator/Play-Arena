import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { CalendarIcon, ImageOff, MapPin } from "lucide-react";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { api } from "@/lib/api-client";
import { Event } from "@shared/types";
import { toast } from "sonner";
import { useState, useEffect } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
const eventFormSchema = z.object({
  name: z.string().min(3, { message: "Le nom de l'événement doit comporter au moins 3 caractères." }),
  date: z.date(),
  time: z.string().optional(),
  location: z.string().optional(),
  description: z.string().optional(),
  rules: z.string().optional(),
  imageUrl: z.string().url({ message: "Veuillez entrer une URL valide." }).optional().or(z.literal('')),
});
type EventFormValues = z.infer<typeof eventFormSchema>;
interface EventFormProps {
  eventData?: Event | null;
  onSuccess: () => void;
}
export function EventForm({ eventData, onSuccess }: EventFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [imageError, setImageError] = useState(false);
  const form = useForm<EventFormValues>({
    resolver: zodResolver(eventFormSchema),
    defaultValues: {
      name: eventData?.name || "",
      date: eventData?.date ? new Date(eventData.date) : new Date(),
      time: eventData?.time || "",
      location: eventData?.location || "",
      description: eventData?.description || "",
      rules: eventData?.rules || "",
      imageUrl: eventData?.imageUrl || "",
    },
  });
  const imageUrl = form.watch("imageUrl");
  useEffect(() => {
    if (imageUrl) {
      setImageError(false);
    }
  }, [imageUrl]);
  const onSubmit = async (values: EventFormValues) => {
    setIsLoading(true);
    const payload = {
      ...values,
      date: values.date.toISOString(),
    };
    try {
      if (eventData) {
        await api(`/api/events/${eventData.id}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        toast.success("Événement mis à jour avec succès !");
      } else {
        await api("/api/events", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        toast.success("Événement créé avec succès !");
      }
      onSuccess();
    } catch (error) {
      toast.error("Échec de l'enregistrement de l'événement.");
    } finally {
      setIsLoading(false);
    }
  };
  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col max-h-[75vh]">
        <ScrollArea className="flex-auto pr-4 -mr-4">
          <div className="space-y-6">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nom de l'événement</FormLabel>
                  <FormControl>
                    <Input placeholder="ex: Hackathon Cloudflare 2024" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="location"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center gap-2">
                    <MapPin className="h-4 w-4" />
                    Lieu (Optionnel)
                  </FormLabel>
                  <FormControl>
                    <Input placeholder="ex: Siège Social, Salle A" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="date"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Date</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant={"outline"}
                            className={cn(
                              "w-full pl-3 text-left font-normal",
                              !field.value && "text-muted-foreground"
                            )}
                          >
                            {field.value ? format(field.value, "PPP", { locale: fr }) : <span>Choisissez une date</span>}
                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={field.value}
                          onSelect={field.onChange}
                          initialFocus
                          locale={fr}
                        />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="time"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Heure (Optionnel)</FormLabel>
                    <FormControl>
                      <Input type="time" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="imageUrl"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>URL de l'image de fond (Optionnel)</FormLabel>
                  <FormControl>
                    <Input placeholder="https://exemple.com/image.png" {...field} />
                  </FormControl>
                  <FormDescription>
                    Collez une URL d'une image pour la bannière de l'événement.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            {imageUrl && !imageError && (
              <div className="w-full aspect-video rounded-md bg-muted overflow-hidden relative">
                <img
                  src={imageUrl}
                  alt="Aperçu de l'image de l'événement"
                  className="w-full h-full object-cover"
                  onError={() => setImageError(true)}
                />
              </div>
            )}
            {imageUrl && imageError && (
              <div className="w-full aspect-video rounded-md bg-muted flex flex-col items-center justify-center text-muted-foreground">
                <ImageOff className="h-8 w-8 mb-2" />
                <p className="text-sm font-semibold">Impossible de charger l'aperçu</p>
                <p className="text-xs">Veuillez vérifier l'URL de l'image.</p>
              </div>
            )}
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Décrivez l'événement..." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="rules"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Règles</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Énumérez les règles de la compétition..." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </ScrollArea>
        <div className="flex-shrink-0 pt-6">
          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? "Enregistrement..." : "Enregistrer l'événement"}
          </Button>
        </div>
      </form>
    </Form>
  );
}