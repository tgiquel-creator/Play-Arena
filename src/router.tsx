import { createBrowserRouter, Navigate } from "react-router-dom";
import { RouteErrorBoundary } from '@/components/RouteErrorBoundary';
import AdminLoginPage from '@/pages/admin/AdminLoginPage';
import AdminLayout from "@/pages/admin/AdminLayout";
import EventsPage from "@/pages/admin/EventsPage";
import EventDetailPage from "@/pages/admin/EventDetailPage";
import LeaderboardPage from "@/pages/public/LeaderboardPage";
import GlobalLeaderboardPage from "@/pages/admin/GlobalLeaderboardPage";
import EventViewPage from "@/pages/public/EventViewPage";
import BadgesPage from "@/pages/admin/BadgesPage";
import PlayerProfilePage from "@/pages/public/PlayerProfilePage";
import PublicHomePage from "@/pages/public/PublicHomePage";
import ParticipantLoginPage from "@/pages/participant/ParticipantLoginPage";
import ParticipantLayout from "@/pages/participant/ParticipantLayout";
import ParticipantDashboardPage from "@/pages/participant/ParticipantDashboardPage";
import ParticipantProfilePage from "@/pages/participant/ParticipantProfilePage";
import ParticipantSettingsPage from "@/pages/participant/ParticipantSettingsPage";
export const router = createBrowserRouter([
  {
    path: "/",
    element: <PublicHomePage />,
    errorElement: <RouteErrorBoundary />,
  },
  {
    path: "/login",
    element: <AdminLoginPage />,
    errorElement: <RouteErrorBoundary />,
  },
  {
    path: "/admin",
    element: <AdminLayout />,
    errorElement: <RouteErrorBoundary />,
    children: [
      { index: true, element: <Navigate to="/admin/events" replace /> },
      {
        path: "events",
        element: <EventsPage />,
      },
      {
        path: "events/:eventId",
        element: <EventDetailPage />,
      },
      {
        path: "leaderboard",
        element: <GlobalLeaderboardPage />,
      },
      {
        path: "badges",
        element: <BadgesPage />,
      },
    ],
  },
  {
    path: "/events/:eventId",
    element: <EventViewPage />,
    errorElement: <RouteErrorBoundary />,
  },
  {
    path: "/leaderboard/:eventId",
    element: <LeaderboardPage />,
    errorElement: <RouteErrorBoundary />,
  },
  {
    path: "/profile/:email",
    element: <PlayerProfilePage />,
    errorElement: <RouteErrorBoundary />,
  },
  {
    path: "/participant/login",
    element: <ParticipantLoginPage />,
    errorElement: <RouteErrorBoundary />,
  },
  {
    path: "/participant",
    element: <ParticipantLayout />,
    errorElement: <RouteErrorBoundary />,
    children: [
      { index: true, element: <Navigate to="/participant/dashboard" replace /> },
      {
        path: "dashboard",
        element: <ParticipantDashboardPage />,
      },
      {
        path: "profile",
        element: <ParticipantProfilePage />,
      },
      {
        path: "settings",
        element: <ParticipantSettingsPage />,
      },
    ],
  },
]);