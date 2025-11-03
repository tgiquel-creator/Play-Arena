import { useState, useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ImageOff } from "lucide-react";
import { api } from "@/lib/api-client";
import { PlayerProfile, Badge } from "@shared/types";
const profileFormSchema = z.object({
  avatarUrl: z.string().url({ message: "Veuillez entrer une URL valide." }).optional().or(z.literal('')),
  bio: z.string().max(200, { message: "La biographie ne doit pas dépasser 200 caractères." }).optional(),
  sportsFavoris: z.string().optional(),
  niveauxParSport: z.string().optional(),
  recordsPersonnels: z.string().optional(),
  disponibilitesHebdomadaires: z.string().optional(),
});
type ProfileFormValues = z.infer<typeof profileFormSchema>;
interface ParticipantProfileFormProps {
  profile: Omit<PlayerProfile, 'badges'> & { badges: Badge[] };
  onSuccess: (updatedProfile: PlayerProfile) => void;
}
export function ParticipantProfileForm({ profile, onSuccess }: ParticipantProfileFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [imageError, setImageError] = useState(false);
  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: {
      avatarUrl: profile.avatarUrl || "",
      bio: profile.bio || "",
      sportsFavoris: profile.sportsFavoris?.join(', ') || "",
      niveauxParSport: Object.entries(profile.niveauxParSport || {}).map(([sport, level]) => `${sport}: ${level}`).join('\n'),
      recordsPersonnels: profile.recordsPersonnels?.join('\n') || "",
      disponibilitesHebdomadaires: Object.entries(profile.disponibilitesHebdomadaires || {}).map(([day, time]) => `${day}: ${time}`).join('\n'),
    },
  });
  const avatarUrl = form.watch("avatarUrl");
  useEffect(() => {
    if (avatarUrl) {
      setImageError(false);
    }
  }, [avatarUrl]);
  const onSubmit = async (values: ProfileFormValues) => {
    setIsLoading(true);
    try {
      const payload = {
        ...values,
        sportsFavoris: values.sportsFavoris?.split(',').map(s => s.trim()).filter(Boolean) || [],
        niveauxParSport: values.niveauxParSport?.split('\n').reduce((acc, line) => {
          const [sport, level] = line.split(':');
          if (sport && level) acc[sport.trim()] = level.trim();
          return acc;
        }, {} as Record<string, string>) || {},
        recordsPersonnels: values.recordsPersonnels?.split('\n').map(r => r.trim()).filter(Boolean) || [],
        disponibilitesHebdomadaires: values.disponibilitesHebdomadaires?.split('\n').reduce((acc, line) => {
          const [day, time] = line.split(':');
          if (day && time) acc[day.trim()] = time.trim();
          return acc;
        }, {} as Record<string, string>) || {},
      };
      const updatedProfile = await api<PlayerProfile>(`/api/participant/profile?email=${encodeURIComponent(profile.email)}`, {
        method: "PUT",
        body: JSON.stringify(payload),
      });
      onSuccess(updatedProfile);
    } catch (error) {
      // Error toast is handled by the parent page
    } finally {
      setIsLoading(false);
    }
  };
  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="avatarUrl"
          render={({ field }) => (
            <FormItem>
              <FormLabel>URL de l'Avatar (Optionnel)</FormLabel>
              <FormControl>
                <Input placeholder="https://exemple.com/avatar.png" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        {avatarUrl && (
          <div className="flex justify-center">
            {imageError ? (
              <div className="w-24 h-24 rounded-full bg-muted flex flex-col items-center justify-center text-muted-foreground text-center">
                <ImageOff className="h-6 w-6 mb-1" />
                <p className="text-xs">Erreur URL</p>
              </div>
            ) : (
              <img
                src={avatarUrl}
                alt="Aperçu de l'avatar"
                className="w-24 h-24 rounded-full object-cover"
                onError={() => setImageError(true)}
              />
            )}
          </div>
        )}
        <FormField
          control={form.control}
          name="bio"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Biographie (Optionnel)</FormLabel>
              <FormControl>
                <Textarea placeholder="Une courte biographie..." {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="sportsFavoris"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Sports Favoris</FormLabel>
              <FormControl>
                <Textarea placeholder="Ex: Football, Basketball, Tennis" {...field} />
              </FormControl>
              <FormDescription>Séparés par des virgules.</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="niveauxParSport"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Niveaux par Sport</FormLabel>
              <FormControl>
                <Textarea placeholder="Ex:\nFootball: Intermédiaire\nTennis: Débutant" {...field} />
              </FormControl>
              <FormDescription>Format 'Sport: Niveau', un par ligne.</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="recordsPersonnels"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Records Personnels</FormLabel>
              <FormControl>
                <Textarea placeholder="Ex:\n100m en 12s\n50 pompes" {...field} />
              </FormControl>
              <FormDescription>Un record par ligne.</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="disponibilitesHebdomadaires"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Disponibilités Hebdomadaires</FormLabel>
              <FormControl>
                <Textarea placeholder="Ex:\nLundi: 18h-20h\nSamedi: Toute la journée" {...field} />
              </FormControl>
              <FormDescription>Format 'Jour: Heures', un par ligne.</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" className="w-full" disabled={isLoading}>
          {isLoading ? "Enregistrement..." : "Enregistrer les modifications"}
        </Button>
      </form>
    </Form>
  );
}