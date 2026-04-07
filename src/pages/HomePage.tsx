import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Gamepad2, Swords, User, Shield, Trophy } from 'lucide-react';
import { motion } from 'framer-motion';
import { useLiveMatches } from '@/hooks/useLiveMatches';
import { LiveMatchCard } from '@/components/public/LiveMatchCard';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
export function HomePage() {
  const { liveMatches, isLoading, error } = useLiveMatches();
  useEffect(() => {
    document.title = 'Play Arena | Accueil';
  }, []);
  const renderLoading = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
      {Array.from({ length: 3 }).map((_, i) => (
        <Skeleton key={i} className="h-80 rounded-2xl shadow-sm" />
      ))}
    </div>
  );
  const renderEmptyState = () => (
    <div className="text-center py-32 border-2 border-dashed rounded-3xl col-span-full bg-muted/20">
      <div className="bg-muted p-4 rounded-full w-fit mx-auto mb-6">
        <Swords className="h-12 w-12 text-muted-foreground" />
      </div>
      <h3 className="text-2xl font-bold font-display">Silence dans l'arène...</h3>
      <p className="mt-2 text-muted-foreground max-w-sm mx-auto">
        Aucun match n'est en cours pour le moment. Consultez l'onglet des événements pour voir les prochaines sessions !
      </p>
    </div>
  );
  return (
    <main className="min-h-screen w-full bg-background text-foreground flex flex-col">
      <div className="absolute inset-0 -z-10 h-full w-full bg-background bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] dark:bg-[radial-gradient(#374151_1px,transparent_1px)] [background-size:24px_24px]"></div>
      <header className="w-full h-16 border-b bg-background/70 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex justify-between items-center">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="p-1.5 bg-primary/10 rounded-lg group-hover:bg-primary/20 transition-colors">
              <Gamepad2 className="h-5 w-5 text-primary" />
            </div>
            <span className="text-gradient font-display font-bold text-xl tracking-tight">Play Arena</span>
          </Link>
          <div className="flex items-center gap-3">
            <Button asChild variant="ghost" size="sm" className="hidden sm:flex hover:bg-muted">
              <Link to="/participant/login">Accès Joueur</Link>
            </Button>
            <Button asChild variant="outline" size="sm" className="shadow-sm border-primary/20">
              <Link to="/participant/login">
                <User className="h-4 w-4 mr-2" />
                Connexion
              </Link>
            </Button>
            <div className="w-[1px] h-6 bg-border mx-1" />
            <Button asChild variant="ghost" size="icon" className="rounded-full">
              <Link to="/login" title="Admin">
                <Shield className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </header>
      <div className="flex-grow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-20 lg:py-24">
          <motion.section
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center mb-20 space-y-6"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-purple/10 text-brand-purple text-xs font-bold uppercase tracking-widest mb-4 border border-brand-purple/20">
              <Trophy className="h-3 w-3" />
              Compétition en direct
            </div>
            <h1 className="text-6xl md:text-8xl font-black font-display text-gradient leading-[1.1] text-pretty">
              L'Élite de Playground
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto text-pretty">
              Suivez vos athlètes préférés, participez aux tournois et grimpez dans le classement global de Play Arena.
            </p>
          </motion.section>
          <section className="space-y-10">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-6">
              <div className="flex items-center gap-3">
                <div className="relative flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
                </div>
                <h2 className="text-2xl font-bold font-display tracking-tight">Matchs en Direct</h2>
              </div>
              <div className="text-xs text-muted-foreground bg-muted/50 px-3 py-1 rounded-md border">
                Rafraîchissement toutes les 5 secondes
              </div>
            </div>
            {error && (
              <div className="p-4 bg-destructive/10 border border-destructive/20 text-destructive rounded-xl text-center">
                <p className="font-semibold">Oops! {error}</p>
                <p className="text-xs opacity-80">Tentative de reconnexion en cours...</p>
              </div>
            )}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {isLoading ? (
                renderLoading()
              ) : liveMatches.length > 0 ? (
                liveMatches.map((match, index) => (
                  <LiveMatchCard key={match.id} match={match} index={index} />
                ))
              ) : (
                renderEmptyState()
              )}
            </div>
          </section>
        </div>
      </div>
      <footer className="w-full py-12 border-t mt-20 glass-effect">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2 opacity-60">
            <Gamepad2 className="h-5 w-5" />
            <span className="font-display font-bold text-lg">Play Arena</span>
          </div>
          <p className="text-muted-foreground/80 font-medium order-first md:order-none">
            Built with love by <span className="text-foreground font-bold">Théo</span>
          </p>
          <div className="flex gap-8 text-sm text-muted-foreground">
            <Link to="/login" className="hover:text-primary transition-colors">Admin Portal</Link>
            <Link to="/participant/login" className="hover:text-primary transition-colors">Joueurs</Link>
          </div>
        </div>
      </footer>
    </main>
  );
}