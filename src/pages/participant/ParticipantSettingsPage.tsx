import { CalendarConnection } from "@/components/participant/CalendarConnection";
import { MergedCalendarView } from "@/components/participant/MergedCalendarView";
import { NotificationPreferences } from "@/components/participant/NotificationPreferences";
import { motion } from "framer-motion";
export default function ParticipantSettingsPage() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="max-w-4xl mx-auto space-y-12"
    >
      <header>
        <h1 className="text-4xl font-bold font-display text-gradient">Paramètres</h1>
        <p className="text-muted-foreground mt-2">
          Gérez vos connexions de calendrier et vos préférences de notification.
        </p>
      </header>
      <div className="space-y-8">
        <CalendarConnection />
        <NotificationPreferences />
        <MergedCalendarView />
      </div>
    </motion.div>
  );
}