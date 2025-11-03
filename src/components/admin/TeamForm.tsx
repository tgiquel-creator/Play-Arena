import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api-client";
import { Team } from "@shared/types";
import { toast } from "sonner";
import { useState } from "react";
const teamFormSchema = z.object({
  name: z.string().min(2, { message: "Le nom de l'équipe doit comporter au moins 2 caractères." }),
});
type TeamFormValues = z.infer<typeof teamFormSchema>;
interface TeamFormProps {
  teamData?: Team | null;
  eventId: string;
  onSuccess: () => void;
}
export function TeamForm({ teamData, eventId, onSuccess }: TeamFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const form = useForm<TeamFormValues>({
    resolver: zodResolver(teamFormSchema),
    defaultValues: {
      name: teamData?.name || "",
    },
  });
  const onSubmit = async (values: TeamFormValues) => {
    setIsLoading(true);
    const payload = { ...values, eventId };
    try {
      if (teamData) {
        await api(`/api/events/${eventId}/teams/${teamData.id}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        toast.success("Équipe mise à jour avec succès !");
      } else {
        await api(`/api/events/${eventId}/teams`, {
          method: "POST",
          body: JSON.stringify(payload),
        });
        toast.success("Équipe créée avec succès !");
      }
      onSuccess();
    } catch (error) {
      toast.error("Échec de l'enregistrement de l'équipe.");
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
              <FormLabel>Nom de l'équipe</FormLabel>
              <FormControl>
                <Input placeholder="ex: Les Croisés du Code" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" className="w-full" disabled={isLoading}>
          {isLoading ? "Enregistrement..." : "Enregistrer l'équipe"}
        </Button>
      </form>
    </Form>
  );
}