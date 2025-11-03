import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { api } from "@/lib/api-client";
import { toast } from "sonner";
import { useNavigate, Link } from "react-router-dom";
import { useParticipantAuthStore } from "@/stores/participantAuthStore";
import { PlayerProfile } from "@shared/types";
import { UserCheck } from "lucide-react";
import { motion } from "framer-motion";
const loginFormSchema = z.object({
  email: z.string().email({ message: "Veuillez entrer une adresse e-mail valide." }),
});
type LoginFormValues = z.infer<typeof loginFormSchema>;
export default function ParticipantLoginPage() {
  const navigate = useNavigate();
  const { login } = useParticipantAuthStore();
  useEffect(() => {
    document.title = 'Play Arena | Connexion Participant';
  }, []);
  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginFormSchema),
    defaultValues: {
      email: "",
    },
  });
  const onSubmit = async (values: LoginFormValues) => {
    try {
      const profile = await api<PlayerProfile>("/api/participant/login", {
        method: "POST",
        body: JSON.stringify(values),
      });
      login(profile);
      toast.success(`Bienvenue, ${profile.name} !`);
      navigate("/participant/dashboard");
    } catch (error) {
      toast.error("Connexion échouée. Assurez-vous d'être inscrit à un événement.");
    }
  };
  return (
    <main className="min-h-screen w-full flex items-center justify-center bg-background p-4 relative overflow-hidden">
      <div className="absolute inset-0 -z-10 h-full w-full bg-background bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] dark:bg-[radial-gradient(#374151_1px,transparent_1px)] [background-size:16px_16px]"></div>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
      >
        <Card className="w-full max-w-sm shadow-2xl rounded-2xl glass-effect border-0">
          <CardHeader className="text-center space-y-2">
            <div className="flex justify-center items-center gap-2">
              <UserCheck className="h-8 w-8 text-primary" />
              <CardTitle className="text-4xl font-display text-gradient">Portail Participant</CardTitle>
            </div>
            <CardDescription>Connectez-vous avec votre e-mail pour voir vos matchs.</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Adresse e-mail</FormLabel>
                      <FormControl>
                        <Input type="email" placeholder="votre.email@example.com" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" className="w-full btn-gradient" disabled={form.formState.isSubmitting}>
                  {form.formState.isSubmitting ? "Connexion..." : "Se connecter"}
                </Button>
              </form>
            </Form>
            <div className="mt-4 text-center text-sm">
              <Link to="/" className="underline text-muted-foreground">
                Retour à l'accueil
              </Link>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </main>
  );
}