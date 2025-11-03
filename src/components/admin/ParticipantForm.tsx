import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { api } from "@/lib/api-client";
import { Participant, Team } from "@shared/types";
import { toast } from "sonner";
import { useState } from "react";
const participantFormSchema = z.object({
  name: z.string().min(2, { message: "Le nom doit comporter au moins 2 caractères." }),
  email: z.string().email({ message: "Veuillez entrer une adresse e-mail valide." }),
  teamId: z.string().optional(),
});
type ParticipantFormValues = z.infer<typeof participantFormSchema>;
interface ParticipantFormProps {
  participantData?: Participant | null;
  teams: Team[];
  eventId: string;
  onSuccess: () => void;
}
export function ParticipantForm({ participantData, teams, eventId, onSuccess }: ParticipantFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const form = useForm<ParticipantFormValues>({
    resolver: zodResolver(participantFormSchema),
    defaultValues: {
      name: participantData?.name || "",
      email: participantData?.email || "",
      teamId: participantData?.teamId || "none",
    },
  });
  const onSubmit = async (values: ParticipantFormValues) => {
    setIsLoading(true);
    const payload = { ...values, eventId };
    try {
      if (participantData) {
        await api(`/api/events/${eventId}/participants/${participantData.id}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        toast.success("Participant mis à jour avec succès !");
      } else {
        await api(`/api/events/${eventId}/participants`, {
          method: "POST",
          body: JSON.stringify(payload),
        });
        toast.success("Participant ajouté avec succès !");
      }
      onSuccess();
    } catch (error) {
      toast.error("Échec de l'enregistrement du participant.");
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
              <FormLabel>Nom complet</FormLabel>
              <FormControl>
                <Input placeholder="Jean Dupont" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>E-mail</FormLabel>
              <FormControl>
                <Input type="email" placeholder="jean.dupont@example.com" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="teamId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Équipe (Optionnel)</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Assigner à une équipe" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="none">Aucune équipe</SelectItem>
                  {teams.map((team) => (
                    <SelectItem key={team.id} value={team.id}>
                      {team.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" className="w-full" disabled={isLoading}>
          {isLoading ? "Enregistrement..." : "Enregistrer le participant"}
        </Button>
      </form>
    </Form>
  );
}