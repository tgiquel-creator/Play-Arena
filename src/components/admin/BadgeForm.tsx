import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/lib/api-client";
import { Badge } from "@shared/types";
import { toast } from "sonner";
import { useState } from "react";
const badgeFormSchema = z.object({
  name: z.string().min(3, { message: "Le nom doit comporter au moins 3 caractères." }),
  description: z.string().min(10, { message: "La description doit comporter au moins 10 caractères." }),
  iconUrl: z.string().url({ message: "Veuillez entrer une URL d'icône valide." }),
});
type BadgeFormValues = z.infer<typeof badgeFormSchema>;
interface BadgeFormProps {
  badgeData?: Badge | null;
  onSuccess: () => void;
}
export function BadgeForm({ badgeData, onSuccess }: BadgeFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const form = useForm<BadgeFormValues>({
    resolver: zodResolver(badgeFormSchema),
    defaultValues: {
      name: badgeData?.name || "",
      description: badgeData?.description || "",
      iconUrl: badgeData?.iconUrl || "",
    },
  });
  const onSubmit = async (values: BadgeFormValues) => {
    setIsLoading(true);
    try {
      if (badgeData) {
        await api(`/api/admin/badges/${badgeData.id}`, {
          method: "PUT",
          body: JSON.stringify(values),
        });
        toast.success("Badge mis à jour avec succès !");
      } else {
        await api("/api/admin/badges", {
          method: "POST",
          body: JSON.stringify(values),
        });
        toast.success("Badge créé avec succès !");
      }
      onSuccess();
    } catch (error) {
      toast.error("Échec de l'enregistrement du badge.");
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
              <FormLabel>Nom du Badge</FormLabel>
              <FormControl>
                <Input placeholder="ex: Première Victoire" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description</FormLabel>
              <FormControl>
                <Textarea placeholder="Décrivez comment obtenir ce badge..." {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="iconUrl"
          render={({ field }) => (
            <FormItem>
              <FormLabel>URL de l'icône</FormLabel>
              <FormControl>
                <Input placeholder="https://exemple.com/icon.png" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" className="w-full" disabled={isLoading}>
          {isLoading ? "Enregistrement..." : "Enregistrer le Badge"}
        </Button>
      </form>
    </Form>
  );
}