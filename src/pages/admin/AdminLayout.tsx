import { useEffect } from "react";
import { Link, Navigate, Outlet, useLocation } from "react-router-dom";
import { Menu, Gamepad2 } from "lucide-react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/stores/authStore";
import SidebarNav from "@/components/admin/SidebarNav";
import SiteHeader from "@/components/SiteHeader";
export default function AdminLayout() {
  const isLoggedIn = useAuthStore((state) => state.isLoggedIn);
  const location = useLocation();
  useEffect(() => {
    const path = location.pathname;
    if (path.startsWith("/admin/events")) {
      document.title = "Play Arena | Événements";
    } else if (path === "/admin/leaderboard") {
      document.title = "Play Arena | Classement Global";
    } else if (path === "/admin/badges") {
      document.title = "Play Arena | Badges";
    } else {
      document.title = "Play Arena | Admin";
    }
  }, [location.pathname]);
  if (!isLoggedIn) {
    return <Navigate to="/login" replace />;
  }
  return (
    <div className="grid min-h-screen w-full md:grid-cols-[220px_1fr] lg:grid-cols-[280px_1fr]">
      <div className="hidden border-r bg-muted/40 md:block">
        <div className="flex h-full max-h-screen flex-col gap-2">
          <div className="flex h-14 items-center border-b px-4 lg:h-[60px] lg:px-6">
            <Link to="/admin/events" className="flex items-center gap-2 font-semibold">
              <Gamepad2 className="h-6 w-6 text-primary" />
              <span className="text-gradient font-display font-bold">Play Arena</span>
            </Link>
          </div>
          <div className="flex-1">
            <SidebarNav />
          </div>
        </div>
      </div>
      <div className="flex flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-4 px-4 glass-effect lg:h-[60px] lg:px-6">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" className="shrink-0 md:hidden">
                <Menu className="h-5 w-5" />
                <span className="sr-only">Toggle navigation menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="flex flex-col">
              <SidebarNav isMobile={true} />
            </SheetContent>
          </Sheet>
          <SiteHeader />
        </header>
        <main className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6 bg-background">
          <Outlet />
        </main>
      </div>
    </div>
  );
}