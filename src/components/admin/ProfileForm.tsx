import { useState, useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ImageOff } from "lucide-react";
import { api } from "@/lib/api-client";
import { Participant } from "@shared/types";
import { toast } from "sonner";
const profileFormSchema = z.object({
  name: z.string().min(2, { message: "Le nom doit comporter au moins 2 caractères." }),
  avatarUrl: z.string().url({ message: "Veuillez entrer une URL valide." }).optional().or(z.literal('')),
  bio: z.string().max(200, { message: "La biographie ne doit pas dépasser 200 caractères." }).optional(),
});
type ProfileFormValues = z.infer<typeof profileFormSchema>;
interface ProfileFormProps {
  participant: Participant;
  onSuccess: () => void;
}
export function ProfileForm({ participant, onSuccess }: ProfileFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [imageError, setImageError] = useState(false);
  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: {
      name: participant.name || "",
      avatarUrl: participant.avatarUrl || "",
      bio: (participant as any).bio || "", // Cast to any to access bio if it exists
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
      await api(`/api/profiles/${participant.email}`, {
        method: "PUT",
        body: JSON.stringify(values),
      });
      toast.success("Profil mis à jour avec succès !");
      onSuccess();
    } catch (error) {
      toast.error("Échec de la mise à jour du profil.");
    } finally {
      setIsLoading(false);
    }
  };
  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Nom du Joueur</FormLabel>
              <FormControl>
                <Input placeholder="Jean Dupont" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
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
                <Textarea placeholder="Une courte biographie du joueur..." {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" className="w-full" disabled={isLoading}>
          {isLoading ? "Enregistrement..." : "Enregistrer le Profil"}
        </Button>
      </form>
    </Form>
  );
}