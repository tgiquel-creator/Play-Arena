export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}
export interface Event {
  id: string;
  name: string;
  date: string; // ISO 8601 string
  time?: string; // HH:mm format
  location?: string;
  description?: string;
  rules?: string;
  imageUrl?: string;
  isTournament?: boolean;
  tournamentStatus?: 'setup' | 'active' | 'finished';
  tournamentSize?: number; // 4, 8, 16, 32
}
export interface Participant {
  id: string;
  name: string;
  email: string;
  teamId?: string;
  eventId: string;
  totalScore?: number;
  wins?: number;
  losses?: number;
  xp?: number;
  level?: number;
  avatarUrl?: string;
}
export interface Team {
  id: string;
  name: string;
  eventId: string;
  totalScore?: number;
}
export interface ScoreEvent {
  id: string;
  matchId: string;
  participantId: string;
  points: number;
  timestamp: number; // epoch millis
}
export interface Match {
  id:string;
  eventId: string;
  matchType: 'individual' | 'team';
  time: string; // HH:mm format (Mandatory)
  participant1Id?: string;
  participant2Id?: string;
  team1Id?: string;
  team2Id?: string;
  winnerId?: string; // Can be participantId or teamId
  timestamp: number; // epoch millis
  participant1Score?: number;
  participant2Score?: number;
  participant1Votes?: number;
  participant2Votes?: number;
  currentUserVote?: string; // Can be participantId or teamId
  round?: number; // Tournament round (0, 1, 2...)
  position?: number; // Position in round (0 to 2^n - 1)
}
export interface GlobalLeaderboardEntry {
  participantName: string;
  participantEmail: string;
  points: number;
  wins: number;
  losses: number;
  draws: number;
}
export interface Badge {
  id: string;
  name: string;
  description: string;
  iconUrl: string;
}
export interface PlayerProfile {
  id: string;
  email: string; // Primary key
  name: string;
  level: number;
  xp: number;
  badges: string[]; // Array of Badge IDs
  avatarUrl?: string;
  bio?: string;
  sportsFavoris?: string[];
  niveauxParSport?: Record<string, string>;
  recordsPersonnels?: string[];
  disponibilitesHebdomadaires?: Record<string, string>;
}
export interface LiveMatch extends Match {
  eventName: string;
  eventDate: string;
  location?: string;
  participant1Name?: string;
  participant2Name?: string;
  team1Name?: string;
  team2Name?: string;
  participant1AvatarUrl?: string;
  participant2AvatarUrl?: string;
}
export interface UniqueParticipant {
  name: string;
  email: string;
}
export interface PastEventSummary {
  eventId: string;
  eventName: string;
  eventDate: string;
  eventTime?: string;
  participantRank: number;
  totalParticipants: number;
}
export interface TeamSummary {
  teamId: string;
  teamName: string;
  eventId: string;
  eventName: string;
  members: {
    id: string;
    name: string;
    avatarUrl?: string;
  }[];
  wins: number;
  losses: number;
}
export interface ParticipantDashboardData {
  liveMatches: LiveMatch[];
  pastEvents: PastEventSummary[];
  globalLeaderboard: GlobalLeaderboardEntry[];
  teams: TeamSummary[];
}
export interface ParticipantProfileUpdatePayload {
  avatarUrl?: string;
  bio?: string;
  sportsFavoris?: string[];
  niveauxParSport?: Record<string, string>;
  recordsPersonnels?: string[];
  disponibilitesHebdomadaires?: Record<string, string>;
}
export interface Prediction {
  id: string; // composite key: `${matchId}:${participantEmail}`
  matchId: string;
  participantEmail: string;
  predictedWinnerId: string; // Can be participantId or teamId
  timestamp: number;
}
export interface UserCalendar {
  id: string; // participantEmail
  provider: 'google' | 'outlook';
  accessToken: string; // encrypted
  refreshToken: string; // encrypted
  syncToken?: string;
  lastSynced: number; // timestamp
}
export interface SyncedEvent {
  id: string; // providerEventId
  calendarId: string; // participantEmail
  title: string;
  startTime: number; // timestamp
  endTime: number; // timestamp
  provider: 'google' | 'outlook';
}
export interface NotificationPreference {
  id: string; // participantEmail
  emailEnabled: boolean;
  pushEnabled: boolean; // placeholder
  remindersForNewMatches: boolean;
  remindersBeforeMatchStart: number; // minutes before, 0 to disable
}
export interface ReminderEvent {
  id: string;
  participantEmail: string;
  matchId: string;
  dispatchTime: number; // timestamp
  type: 'new_match' | 'match_start';
  dispatched: boolean;
}