import { NavLink, useParams } from "react-router-dom";
import { Calendar, ExternalLink, BarChart3, Award } from "lucide-react";
import { cn } from "@/lib/utils";
interface SidebarNavProps {
  isMobile?: boolean;
}
const navItems = [
  { href: "/admin/events", icon: Calendar, label: "Événements" },
  { href: "/admin/leaderboard", icon: BarChart3, label: "Classement Global" },
  { href: "/admin/badges", icon: Award, label: "Badges" },
];
export default function SidebarNav({ isMobile = false }: SidebarNavProps) {
  const { eventId } = useParams();
  return (
    <nav className={cn("grid items-start px-2 text-sm font-medium lg:px-4", isMobile && "gap-4 text-lg")}>
      {navItems.map(({ href, icon: Icon, label }) => (
        <NavLink
          key={href}
          to={href}
          end={href === "/admin/events"} // Use `end` to only match the exact path for events
          className={({ isActive }) =>
            cn(
              "flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary",
              isActive && "bg-muted text-primary",
              isMobile && "text-xl py-3"
            )
          }
        >
          <Icon className="h-4 w-4" />
          {label}
        </NavLink>
      ))}
      {eventId && (
        <a
          href={`/leaderboard/${eventId}`}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(
            "flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary",
            isMobile && "text-xl py-3"
          )}
        >
          <ExternalLink className="h-4 w-4" />
          Voir le classement
        </a>
      )}
    </nav>
  );
}