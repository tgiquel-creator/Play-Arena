import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel } from "@/components/ui/form";
import { Bell } from "lucide-react";
import { useParticipantAuthStore } from "@/stores/participantAuthStore";
import { api } from "@/lib/api-client";
import { toast } from "sonner";
import { NotificationPreference } from "@shared/types";
import { Skeleton } from "@/components/ui/skeleton";
const preferencesSchema = z.object({
  emailEnabled: z.boolean(),
  remindersForNewMatches: z.boolean(),
  remindersBeforeMatchStart: z.number(),
});
type PreferencesFormValues = z.infer<typeof preferencesSchema>;
export function NotificationPreferences() {
  const participant = useParticipantAuthStore(s => s.participant);
  const [isLoading, setIsLoading] = useState(true);
  const form = useForm<PreferencesFormValues>({
    resolver: zodResolver(preferencesSchema),
    defaultValues: {
      emailEnabled: true,
      remindersForNewMatches: true,
      remindersBeforeMatchStart: 60,
    },
  });
  useEffect(() => {
    const fetchPreferences = async () => {
      if (!participant?.email) {
        setIsLoading(false);
        return;
      }
      setIsLoading(true);
      try {
        const data = await api<NotificationPreference>(`/api/preferences?email=${encodeURIComponent(participant.email)}`);
        form.reset({
          emailEnabled: data.emailEnabled,
          remindersForNewMatches: data.remindersForNewMatches,
          remindersBeforeMatchStart: data.remindersBeforeMatchStart,
        });
      } catch (error) {
        // Use defaults if not found
      } finally {
        setIsLoading(false);
      }
    };
    fetchPreferences();
  }, [participant?.email, form]);
  const onSubmit = async (values: PreferencesFormValues) => {
    if (!participant?.email) return;
    try {
      await api(`/api/preferences?email=${encodeURIComponent(participant.email)}`, {
        method: 'PATCH',
        body: JSON.stringify(values),
      });
      toast.success("Préférences de notification mises à jour.");
    } catch (error) {
      toast.error("Échec de la mise à jour des préférences.");
    }
  };
  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-4 w-full mt-2" />
        </CardHeader>
        <CardContent className="space-y-6">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </CardContent>
      </Card>
    );
  }
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bell className="text-primary" />
          Préférences de Notification
        </CardTitle>
        <CardDescription>
          Choisissez comment et quand vous souhaitez recevoir des rappels pour vos matchs.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <FormField
              control={form.control}
              name="emailEnabled"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                  <div className="space-y-0.5">
                    <FormLabel className="text-base">Notifications par e-mail</FormLabel>
                    <FormDescription>Recevoir toutes les notifications par e-mail.</FormDescription>
                  </div>
                  <FormControl>
                    <Switch checked={field.value} onCheckedChange={field.onChange} />
                  </FormControl>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="remindersForNewMatches"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                  <div className="space-y-0.5">
                    <FormLabel className="text-base">Nouveaux matchs</FormLabel>
                    <FormDescription>Être notifié lorsqu'un nouveau match est créé pour vous.</FormDescription>
                  </div>
                  <FormControl>
                    <Switch checked={field.value} onCheckedChange={field.onChange} />
                  </FormControl>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="remindersBeforeMatchStart"
              render={({ field }) => (
                <FormItem className="rounded-lg border p-4">
                  <FormLabel className="text-base">Rappel avant le match</FormLabel>
                  <FormDescription>Recevoir un rappel avant le début d'un match.</FormDescription>
                  <Select onValueChange={(v) => field.onChange(parseInt(v, 10))} value={String(field.value)}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionner un délai" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="0">Désactivé</SelectItem>
                      <SelectItem value="15">15 minutes avant</SelectItem>
                      <SelectItem value="30">30 minutes avant</SelectItem>
                      <SelectItem value="60">1 heure avant</SelectItem>
                      <SelectItem value="1440">1 jour avant</SelectItem>
                    </SelectContent>
                  </Select>
                </FormItem>
              )}
            />
            <Button type="submit" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting ? "Enregistrement..." : "Enregistrer les préférences"}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}