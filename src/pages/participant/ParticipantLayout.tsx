import { useEffect } from "react";
import { Link, Navigate, Outlet, useNavigate, useLocation } from "react-router-dom";
import { useParticipantAuthStore } from "@/stores/participantAuthStore";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { LogOut, User, Settings } from "lucide-react";
export default function ParticipantLayout() {
  const isLoggedIn = useParticipantAuthStore((state) => state.isLoggedIn);
  const participant = useParticipantAuthStore((state) => state.participant);
  const logout = useParticipantAuthStore((state) => state.logout);
  const navigate = useNavigate();
  const location = useLocation();
  useEffect(() => {
    const path = location.pathname;
    if (path === "/participant/dashboard") {
      document.title = "Play Arena | Tableau de Bord";
    } else if (path === "/participant/profile") {
      document.title = "Play Arena | Mon Profil";
    } else if (path === "/participant/settings") {
      document.title = "Play Arena | Paramètres";
    } else {
      document.title = "Play Arena | Participant";
    }
  }, [location.pathname]);
  if (!isLoggedIn || !participant) {
    return <Navigate to="/participant/login" replace />;
  }
  const handleLogout = () => {
    logout();
    navigate("/participant/login");
  };
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between px-4 md:px-8 glass-effect">
        <Link to="/participant/dashboard" className="flex items-center gap-2 font-semibold">
          <User className="h-6 w-6 text-primary" />
          <span className="text-gradient font-display font-bold text-xl">Tableau de Bord</span>
        </Link>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="relative h-10 w-10 rounded-full">
              <Avatar className="h-10 w-10">
                <AvatarImage src={participant.avatarUrl} alt={participant.name} />
                <AvatarFallback>{participant.name.charAt(0).toUpperCase()}</AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-56" align="end" forceMount>
            <DropdownMenuLabel className="font-normal">
              <div className="flex flex-col space-y-1">
                <p className="text-sm font-medium leading-none">{participant.name}</p>
                <p className="text-xs leading-none text-muted-foreground">{participant.email}</p>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => navigate('/participant/profile')}>
              <User className="mr-2 h-4 w-4" />
              <span>Mon Profil</span>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => navigate('/participant/settings')}>
              <Settings className="mr-2 h-4 w-4" />
              <span>Paramètres</span>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={handleLogout}>
              <LogOut className="mr-2 h-4 w-4" />
              <span>Se déconnecter</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </header>
      <main className="flex-1 p-4 md:p-8">
        <Outlet />
      </main>
    </div>
  );
}