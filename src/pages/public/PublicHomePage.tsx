import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Gamepad2, Swords, User, Shield } from 'lucide-react';
import { motion } from 'framer-motion';
import { useLiveMatches } from '@/hooks/useLiveMatches';
import { LiveMatchCard } from '@/components/public/LiveMatchCard';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
export default function PublicHomePage() {
  const { liveMatches, isLoading, error } = useLiveMatches();
  useEffect(() => {
    document.title = 'Play Arena | Accueil';
  }, []);
  const renderLoading = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
      {Array.from({ length: 3 }).map((_, i) => (
        <Skeleton key={i} className="h-64 rounded-2xl" />
      ))}
    </div>
  );
  const renderEmptyState = () => (
    <div className="text-center py-24 border-2 border-dashed rounded-2xl col-span-full">
      <Swords className="mx-auto h-12 w-12 text-muted-foreground" />
      <h3 className="mt-4 text-2xl font-semibold">Aucun match en direct pour le moment</h3>
      <p className="mt-2 text-muted-foreground">Revenez plus tard pour suivre l'action !</p>
    </div>
  );
  return (
    <main className="min-h-screen w-full bg-background text-foreground">
      <div className="absolute inset-0 -z-10 h-full w-full bg-background bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] dark:bg-[radial-gradient(#374151_1px,transparent_1px)] [background-size:16px_16px]"></div>
      <header className="w-full p-4 sm:p-6 md:p-8 border-b bg-background/80 backdrop-blur-sm sticky top-0 z-20">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <Link to="/" className="flex items-center gap-2 font-semibold">
            <Gamepad2 className="h-6 w-6 text-primary" />
            <span className="text-gradient font-display font-bold text-xl hidden sm:block">Play Arena</span>
          </Link>
          <div className="flex gap-2">
            <Button asChild variant="outline" size="sm" className="sm:w-auto">
              <Link to="/participant/login">
                <User className="h-4 w-4 sm:mr-2" />
                <span className="hidden sm:inline">Connexion Participant</span>
              </Link>
            </Button>
            <Button asChild variant="outline" size="sm" className="sm:w-auto">
              <Link to="/login">
                <Shield className="h-4 w-4 sm:mr-2" />
                <span className="hidden sm:inline">Connexion Admin</span>
              </Link>
            </Button>
          </div>
        </div>
      </header>
      <div className="p-4 sm:p-6 md:p-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-7xl mx-auto"
        >
          <div className="text-center my-8 sm:my-12 space-y-4">
            <div className="flex justify-center items-center gap-4">
              <Gamepad2 className="h-12 w-12 text-brand-purple" />
              <h1 className="text-5xl md:text-7xl font-bold font-display text-gradient">
                Play Arena
              </h1>
            </div>
            <p className="text-xl text-muted-foreground">
              Suivez les compétitions en temps réel
            </p>
          </div>
          <div className="space-y-6">
            <h2 className="text-3xl font-bold flex items-center gap-3">
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
              </span>
              Matchs en Direct
            </h2>
            {error && <div className="text-red-500 text-center col-span-full">{error}</div>}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {isLoading ? renderLoading() : liveMatches.length > 0 ? (
                liveMatches.map((match, index) => (
                  <LiveMatchCard key={match.id} match={match} index={index} />
                ))
              ) : renderEmptyState()}
            </div>
          </div>
        </motion.div>
      </div>
      <footer className="mt-16 text-center text-muted-foreground/80 pb-8">
        <p>Built with love by Théo</p>
      </footer>
    </main>
  );
}