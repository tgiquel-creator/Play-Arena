import { IndexedEntity } from "./core-utils";
import type { Event, Participant, Team, ScoreEvent, Match, Badge, PlayerProfile, Prediction, UserCalendar, SyncedEvent, NotificationPreference, ReminderEvent } from "@shared/types";
// EVENT ENTITY
export class EventEntity extends IndexedEntity<Event> {
  static readonly entityName = "event";
  static readonly indexName = "events";
  static readonly initialState: Event = { id: "", name: "", date: "" };
}
// PARTICIPANT ENTITY
export class ParticipantEntity extends IndexedEntity<Participant> {
  static readonly entityName = "participant";
  static readonly indexName = "participants";
  static readonly initialState: Participant = { id: "", name: "", email: "", eventId: "" };
}
// TEAM ENTITY
export class TeamEntity extends IndexedEntity<Team> {
  static readonly entityName = "team";
  static readonly indexName = "teams";
  static readonly initialState: Team = { id: "", name: "", eventId: "" };
}
// SCORE EVENT ENTITY
export class ScoreEventEntity extends IndexedEntity<ScoreEvent> {
  static readonly entityName = "scoreEvent";
  static readonly indexName = "scoreEvents";
  static readonly initialState: ScoreEvent = { id: "", matchId: "", participantId: "", points: 0, timestamp: 0 };
}
// MATCH ENTITY
export class MatchEntity extends IndexedEntity<Match> {
  static readonly entityName = "match";
  static readonly indexName = "matches";
  static readonly initialState: Match = { id: "", eventId: "", matchType: 'individual', time: "00:00", timestamp: 0 };
}
// BADGE ENTITY
export class BadgeEntity extends IndexedEntity<Badge> {
  static readonly entityName = "badge";
  static readonly indexName = "badges";
  static readonly initialState: Badge = { id: "", name: "", description: "", iconUrl: "" };
}
// PLAYER PROFILE ENTITY
export class PlayerProfileEntity extends IndexedEntity<PlayerProfile> {
  static readonly entityName = "profile";
  static readonly indexName = "profiles";
  static readonly initialState: PlayerProfile = {
    id: "",
    email: "",
    name: "",
    level: 1,
    xp: 0,
    badges: [],
    avatarUrl: "",
    bio: "",
    sportsFavoris: [],
    niveauxParSport: {},
    recordsPersonnels: [],
    disponibilitesHebdomadaires: {},
  };
  // Use email as the key for profiles
  static override keyOf<U extends { id: string; email?: string }>(state: U): string {
    return (state as unknown as PlayerProfile).email;
  }
}
// PREDICTION ENTITY
export class PredictionEntity extends IndexedEntity<Prediction> {
  static readonly entityName = "prediction";
  static readonly indexName = "predictions";
  static readonly initialState: Prediction = { id: "", matchId: "", participantEmail: "", predictedWinnerId: "", timestamp: 0 };
}
// USER CALENDAR ENTITY
export class UserCalendarEntity extends IndexedEntity<UserCalendar> {
  static readonly entityName = "userCalendar";
  static readonly indexName = "userCalendars";
  static readonly initialState: UserCalendar = { id: "", provider: 'google', accessToken: "", refreshToken: "", lastSynced: 0 };
  // Use participantEmail as the key
  static override keyOf<U extends { id: string }>(state: U): string {
    return (state as unknown as UserCalendar).id;
  }
}
// SYNCED EVENT ENTITY
export class SyncedEventEntity extends IndexedEntity<SyncedEvent> {
  static readonly entityName = "syncedEvent";
  static readonly indexName = "syncedEvents";
  static readonly initialState: SyncedEvent = { id: "", calendarId: "", title: "", startTime: 0, endTime: 0, provider: 'google' };
}
// NOTIFICATION PREFERENCE ENTITY
export class NotificationPreferenceEntity extends IndexedEntity<NotificationPreference> {
  static readonly entityName = "notificationPreference";
  static readonly indexName = "notificationPreferences";
  static readonly initialState: NotificationPreference = { id: "", emailEnabled: true, pushEnabled: false, remindersForNewMatches: true, remindersBeforeMatchStart: 60 };
  // Use participantEmail as the key
  static override keyOf<U extends { id: string }>(state: U): string {
    return (state as unknown as NotificationPreference).id;
  }
}
// REMINDER EVENT ENTITY
export class ReminderEventEntity extends IndexedEntity<ReminderEvent> {
  static readonly entityName = "reminderEvent";
  static readonly indexName = "reminderEvents";
  static readonly initialState: ReminderEvent = { id: "", participantEmail: "", matchId: "", dispatchTime: 0, type: 'new_match', dispatched: false };
}