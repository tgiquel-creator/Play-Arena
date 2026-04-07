import { Hono } from "hono";
import type { Env } from './core-utils';
import { EventEntity, ParticipantEntity, TeamEntity, ScoreEventEntity, MatchEntity, BadgeEntity, PlayerProfileEntity, PredictionEntity, UserCalendarEntity, SyncedEventEntity, NotificationPreferenceEntity, ReminderEventEntity } from "./entities";
import { ok, bad, notFound, Index, encrypt, decrypt } from './core-utils';
import { z } from "zod";
import type { Event, Participant, Team, ScoreEvent, GlobalLeaderboardEntry, Match, Badge, PlayerProfile, LiveMatch, PastEventSummary, ParticipantDashboardData, Prediction, TeamSummary, UserCalendar, SyncedEvent, NotificationPreference, ReminderEvent } from "@shared/types";
// Schemas
const eventSchema = z.object({
  name: z.string().min(1),
  date: z.string().datetime(),
  time: z.string().optional(),
  description: z.string().optional(),
  rules: z.string().optional(),
  imageUrl: z.string().optional(),
});
const participantSchema = z.object({
  name: z.string().min(1),
  email: z.string().min(1, "L'e-mail est requis."),
  teamId: z.string().optional().transform(val => val === 'none' ? undefined : val),
  eventId: z.string(),
});
const teamSchema = z.object({
  name: z.string().min(1),
  eventId: z.string(),
});
const scoreEventSchema = z.object({
  participantId: z.string(),
  points: z.number(),
});
const individualMatchSchema = z.object({
  matchType: z.literal('individual'),
  participant1Id: z.string(),
  participant2Id: z.string(),
});
const teamMatchSchema = z.object({
  matchType: z.literal('team'),
  team1Id: z.string(),
  team2Id: z.string(),
});
const matchSchema = z.discriminatedUnion("matchType", [individualMatchSchema, teamMatchSchema]);
const matchUpdateSchema = z.object({
  winnerId: z.string(),
});
const badgeSchema = z.object({
  name: z.string().min(1),
  description: z.string().min(1),
  iconUrl: z.string().min(1, "URL de l'icône est requise."),
});
const bulkAddParticipantsSchema = z.object({
  emails: z.array(z.string().min(1)),
});
const profileUpdateSchema = z.object({
  name: z.string().min(1),
  avatarUrl: z.string().optional(),
  bio: z.string().optional(),
});
const participantLoginSchema = z.object({
  email: z.string().min(1, "L'e-mail est requis.").trim(),
});
const participantProfileUpdateSchema = z.object({
  avatarUrl: z.string().optional(),
  bio: z.string().max(200, "Bio must be 200 characters or less.").optional(),
  sportsFavoris: z.array(z.string()).optional(),
  niveauxParSport: z.record(z.string(), z.string()).optional(),
  recordsPersonnels: z.array(z.string()).optional(),
  disponibilitesHebdomadaires: z.record(z.string(), z.string()).optional(),
});
const predictionSchema = z.object({
  predictedWinnerId: z.string(),
});
const assignBadgeSchema = z.object({
  badgeId: z.string(),
});
const calendarConnectSchema = z.object({
  provider: z.enum(['google', 'outlook']),
  code: z.string(),
});
const notificationPreferenceSchema = z.object({
  emailEnabled: z.boolean().optional(),
  pushEnabled: z.boolean().optional(),
  remindersForNewMatches: z.boolean().optional(),
  remindersBeforeMatchStart: z.number().min(0).optional(),
});
const reminderSchema = z.object({
  matchId: z.string(),
  dispatchTime: z.number(),
  type: z.enum(['new_match', 'match_start']),
});
const tournamentInitSchema = z.object({
  matchType: z.enum(['individual', 'team']),
  size: z.number(),
});

function shuffleArray<T>(array: T[]): T[] {
  const newArr = [...array];
  for (let i = newArr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArr[i], newArr[j]] = [newArr[j], newArr[i]];
  }
  return newArr;
}

async function createMatchInDB(env: Env, match: Partial<Match>): Promise<Match> {
  const newMatch: Match = { id: crypto.randomUUID(), timestamp: Date.now(), ...match } as Match;
  return await MatchEntity.create(env, newMatch);
}

// Placeholder functions for external integrations
async function exchangeCodeForTokens(provider: string, code: string) {
  console.log(`Exchanging code for ${provider} tokens...`);
  // In a real app, this would make an OAuth2 call to the provider
  return { accessToken: `fake_access_token_${provider}`, refreshToken: `fake_refresh_token_${provider}` };
}
async function refreshAccessToken(provider: string, refreshToken: string) {
  console.log(`Refreshing ${provider} access token...`);
  return { accessToken: `refreshed_access_token_${provider}` };
}
async function fetchProviderEvents(provider: string, accessToken: string, syncToken?: string) {
  console.log(`Fetching events from ${provider}...`);
  return { events: [], nextSyncToken: `fake_sync_token_${Date.now()}` };
}
async function createProviderEvent(provider: string, accessToken: string, event: any) {
  console.log(`Creating event in ${provider}...`, event);
  return { id: `provider_event_${crypto.randomUUID()}` };
}
async function updateProviderEvent(provider: string, accessToken: string, eventId: string, event: any) {
  console.log(`Updating event ${eventId} in ${provider}...`);
  return { id: eventId };
}
async function sendPushNotification(participantEmail: string, message: string) {
  console.log(`Sending push notification to ${participantEmail}: ${message}`);
}
async function sendEmail(participantEmail: string, subject: string, body: string) {
  console.log(`Sending email to ${participantEmail}: ${subject}`);
}
async function createInternalNotification(participantEmail: string, message: string) {
  console.log(`Creating internal notification for ${participantEmail}: ${message}`);
}
async function fetchWeatherForecast(location: string, time: number) {
  console.log(`Fetching weather for ${location} at ${new Date(time).toISOString()}`);
  return { summary: "Sunny", temperature: 25 };
}
// Placeholder functions for core logic
async function performCalendarSync(env: Env, email: string) {
  console.log(`Performing calendar sync for ${email}...`);
  // This would contain the logic to refresh tokens, fetch events, and save them.
}
async function performReminderDispatch(env: Env) {
  console.log("Performing reminder dispatch...");
  // This would query for pending reminders and send them.
}
async function computeGlobalLeaderboard(env: Env): Promise<GlobalLeaderboardEntry[]> {
  const { items: allEvents } = await EventEntity.list(env);
  const { items: allParticipants } = await ParticipantEntity.list(env);
  const { items: allMatches } = await MatchEntity.list(env);
  const eventsMap = new Map(allEvents.map(e => [e.id, e]));
  const participantIdToInfoMap = new Map(allParticipants.map(p => [p.id, { email: p.email, name: p.name }]));
  const participantStats: Record<string, { name: string; wins: number; losses: number; draws: number; }> = {};
  for (const p of allParticipants) {
    if (!participantStats[p.email]) {
      participantStats[p.email] = { name: p.name, wins: 0, losses: 0, draws: 0 };
    }
    participantStats[p.email].name = p.name;
  }
  for (const match of allMatches) {
    const p1Info = match.matchType === 'individual' ? participantIdToInfoMap.get(match.participant1Id!) : null;
    const p2Info = match.matchType === 'individual' ? participantIdToInfoMap.get(match.participant2Id!) : null;
    if (match.matchType === 'individual' && (!p1Info || !p2Info)) continue;
    if (match.winnerId) {
      if (match.matchType === 'individual') {
        const winnerInfo = participantIdToInfoMap.get(match.winnerId);
        const loserInfo = match.winnerId === match.participant1Id ? p2Info : p1Info;
        if (winnerInfo && participantStats[winnerInfo.email]) {
          participantStats[winnerInfo.email].wins += 1;
        }
        if (loserInfo && participantStats[loserInfo.email]) {
          participantStats[loserInfo.email].losses += 1;
        }
      } else { // team match
        const winningTeamParticipants = allParticipants.filter(p => p.teamId === match.winnerId);
        const losingTeamId = match.winnerId === match.team1Id ? match.team2Id : match.team1Id;
        const losingTeamParticipants = allParticipants.filter(p => p.teamId === losingTeamId);
        winningTeamParticipants.forEach(p => {
          if (participantStats[p.email]) participantStats[p.email].wins += 1;
        });
        losingTeamParticipants.forEach(p => {
          if (participantStats[p.email]) participantStats[p.email].losses += 1;
        });
      }
    } else {
      const event = eventsMap.get(match.eventId);
      if (event && new Date(event.date) < new Date()) {
        if (match.matchType === 'individual' && p1Info && p2Info) {
          if (participantStats[p1Info.email]) participantStats[p1Info.email].draws += 1;
          if (participantStats[p2Info.email]) participantStats[p2Info.email].draws += 1;
        } else if (match.matchType === 'team') {
          const team1Participants = allParticipants.filter(p => p.teamId === match.team1Id);
          const team2Participants = allParticipants.filter(p => p.teamId === match.team2Id);
          team1Participants.forEach(p => { if (participantStats[p.email]) participantStats[p.email].draws += 1; });
          team2Participants.forEach(p => { if (participantStats[p.email]) participantStats[p.email].draws += 1; });
        }
      }
    }
  }
  const leaderboard: GlobalLeaderboardEntry[] = Object.entries(participantStats).map(([email, stats]) => ({
    participantName: stats.name,
    participantEmail: email,
    wins: stats.wins,
    losses: stats.losses,
    draws: stats.draws,
    points: (stats.wins * 3) + (stats.draws * 1),
  }));
  leaderboard.sort((a, b) => {
    if (b.points !== a.points) {
      return b.points - a.points;
    }
    return b.wins - a.wins;
  });
  return leaderboard;
}
async function enrichMatchesWithPredictions<T extends Match>(env: Env, matches: T[], currentUserEmail?: string): Promise<T[]> {
  if (matches.length === 0) return [];
  const matchIds = matches.map(m => m.id);
  const { items: allPredictions } = await PredictionEntity.list(env);
  const relevantPredictions = allPredictions.filter(p => matchIds.includes(p.matchId));
  return matches.map(match => {
    const matchPredictions = relevantPredictions.filter(p => p.matchId === match.id);
    const p1Id = match.matchType === 'individual' ? match.participant1Id : match.team1Id;
    const p2Id = match.matchType === 'individual' ? match.participant2Id : match.team2Id;
    const p1Votes = matchPredictions.filter(p => p.predictedWinnerId === p1Id).length;
    const p2Votes = matchPredictions.filter(p => p.predictedWinnerId === p2Id).length;
    const currentUserPrediction = currentUserEmail ? matchPredictions.find(p => p.participantEmail === currentUserEmail) : undefined;
    return {
      ...match,
      participant1Votes: p1Votes,
      participant2Votes: p2Votes,
      currentUserVote: currentUserPrediction?.predictedWinnerId,
    };
  });
}
export function userRoutes(app: Hono<{ Bindings: Env }>) {
  // MOCK AUTH
  app.post('/api/auth/login', async (c) => {
    const { username, password } = await c.req.json();
    if (username?.trim() === 'theo' && password?.trim() === 'Playground2025') {
      return ok(c, { success: true });
    }
    return c.json({ success: false, error: 'Invalid credentials' }, 401);
  });
  // PARTICIPANT AUTH & DASHBOARD
  app.post('/api/participant/login', async (c) => {
    const body = await c.req.json();
    const parsed = participantLoginSchema.safeParse(body);
    if (!parsed.success) return bad(c, 'Invalid email format');
    const { email } = parsed.data;
    const profileEntity = new PlayerProfileEntity(c.env, email);
    if (!(await profileEntity.exists())) {
      const { items: participants } = await ParticipantEntity.list(c.env);
      const matchingParticipant = participants.find(p => p.email === email);
      if (matchingParticipant) {
        const newProfile: PlayerProfile = {
          id: crypto.randomUUID(),
          email: email,
          name: matchingParticipant.name,
          level: 1,
          xp: 0,
          badges: [],
          sportsFavoris: [],
          niveauxParSport: {},
          recordsPersonnels: [],
          disponibilitesHebdomadaires: {},
        };
        await profileEntity.save(newProfile);
        await (new Index<string>(c.env, PlayerProfileEntity.indexName)).add(newProfile.email);
        return ok(c, newProfile);
      }
      return notFound(c, 'Participant not found');
    }
    return ok(c, await profileEntity.getState());
  });
  app.get('/api/participant/dashboard', async (c) => {
    const email = c.req.query('email');
    if (!email) return bad(c, 'Email is required');
    const { items: allParticipants } = await ParticipantEntity.list(c.env);
    const participantEntries = allParticipants.filter(p => p.email === email);
    if (participantEntries.length === 0) return ok(c, { liveMatches: [], pastEvents: [], globalLeaderboard: [], teams: [] });
    const participantIds = participantEntries.map(p => p.id);
    const eventIds = [...new Set(participantEntries.map(p => p.eventId))];
    const [allEvents, allMatches, allScoreEvents, globalLeaderboard, allTeams, allProfiles] = await Promise.all([
      EventEntity.getMany(c.env, eventIds),
      MatchEntity.list(c.env).then(res => res.items),
      ScoreEventEntity.list(c.env).then(res => res.items),
      computeGlobalLeaderboard(c.env),
      TeamEntity.list(c.env).then(res => res.items),
      PlayerProfileEntity.list(c.env).then(res => res.items),
    ]);
    const eventsMap = new Map(allEvents.map(e => [e.id, e]));
    const teamsMap = new Map(allTeams.map(t => [t.id, t]));
    const profilesMap = new Map(allProfiles.map(p => [p.email, p]));
    const participantMatches = allMatches.filter(m => {
      if (m.matchType === 'individual') {
        return participantIds.includes(m.participant1Id!) || participantIds.includes(m.participant2Id!);
      }
      const participantTeamIds = participantEntries.map(p => p.teamId).filter(Boolean);
      return participantTeamIds.includes(m.team1Id) || participantTeamIds.includes(m.team2Id);
    });
    const now = new Date();
    const liveMatchesUnenriched: LiveMatch[] = [];
    const pastEventsMap = new Map<string, PastEventSummary>();
    for (const match of participantMatches) {
      const event = eventsMap.get(match.eventId);
      if (!event) continue;
      const eventDate = new Date(event.date);
      const isLive = !match.winnerId && eventDate.toDateString() === now.toDateString();
      if (isLive) {
        let p1, p2, t1, t2, p1Profile, p2Profile;
        if (match.matchType === 'individual') {
          p1 = allParticipants.find(p => p.id === match.participant1Id);
          p2 = allParticipants.find(p => p.id === match.participant2Id);
          if (p1) p1Profile = profilesMap.get(p1.email);
          if (p2) p2Profile = profilesMap.get(p2.email);
        } else {
          t1 = teamsMap.get(match.team1Id!);
          t2 = teamsMap.get(match.team2Id!);
        }
        let p1Score = 0, p2Score = 0;
        allScoreEvents.forEach(se => {
          if (se.matchId === match.id) {
            if (match.matchType === 'individual') {
              if (se.participantId === match.participant1Id) p1Score += se.points;
              if (se.participantId === match.participant2Id) p2Score += se.points;
            } else {
              const participant = allParticipants.find(p => p.id === se.participantId);
              if (participant?.teamId === match.team1Id) p1Score += se.points;
              if (participant?.teamId === match.team2Id) p2Score += se.points;
            }
          }
        });
        liveMatchesUnenriched.push({
          ...match,
          eventName: event.name,
          eventDate: event.date,
          time: event.time,
          participant1Name: p1?.name,
          participant2Name: p2?.name,
          team1Name: t1?.name,
          team2Name: t2?.name,
          participant1Score: p1Score,
          participant2Score: p2Score,
          participant1AvatarUrl: p1Profile?.avatarUrl,
          participant2AvatarUrl: p2Profile?.avatarUrl,
        });
      } else if (eventDate < now && !pastEventsMap.has(event.id)) {
        const eventParticipants = allParticipants.filter(p => p.eventId === event.id);
        const scores = new Map<string, number>();
        eventParticipants.forEach(p => scores.set(p.id, 0));
        allScoreEvents.forEach(se => {
          const p = allParticipants.find(p => p.id === se.participantId);
          if (p && p.eventId === event.id) {
            scores.set(se.participantId, (scores.get(se.participantId) || 0) + se.points);
          }
        });
        const ranked = [...scores.entries()].sort((a, b) => b[1] - a[1]);
        const participantEntry = participantEntries.find(p => p.eventId === event.id);
        const rank = participantEntry ? ranked.findIndex(([id]) => id === participantEntry.id) + 1 : 0;
        pastEventsMap.set(event.id, {
          eventId: event.id,
          eventName: event.name,
          eventDate: event.date,
          eventTime: event.time,
          participantRank: rank,
          totalParticipants: eventParticipants.length,
        });
      }
    }
    const participantTeamIds = [...new Set(participantEntries.map(p => p.teamId).filter(Boolean))];
    const participantTeams = allTeams.filter(t => participantTeamIds.includes(t.id));
    const teamSummaries: TeamSummary[] = participantTeams.map(team => {
      const event = eventsMap.get(team.eventId);
      const members = allParticipants
        .filter(p => p.teamId === team.id)
        .map(p => {
          const profile = profilesMap.get(p.email);
          return { id: p.id, name: p.name, avatarUrl: profile?.avatarUrl };
        });
      let wins = 0;
      let losses = 0;
      allMatches.forEach(match => {
        if (match.matchType === 'team' && (match.team1Id === team.id || match.team2Id === team.id)) {
          if (match.winnerId) {
            if (match.winnerId === team.id) wins++;
            else losses++;
          }
        }
      });
      return {
        teamId: team.id,
        teamName: team.name,
        eventId: team.eventId,
        eventName: event?.name || 'Unknown Event',
        members,
        wins,
        losses,
      };
    });
    const liveMatches = await enrichMatchesWithPredictions(c.env, liveMatchesUnenriched, email);
    const dashboardData: ParticipantDashboardData = {
      liveMatches: liveMatches.sort((a, b) => b.timestamp - a.timestamp),
      pastEvents: Array.from(pastEventsMap.values()).sort((a, b) => new Date(b.eventDate).getTime() - new Date(a.eventDate).getTime()),
      globalLeaderboard,
      teams: teamSummaries,
    };
    return ok(c, dashboardData);
  });
  app.put('/api/participant/profile', async (c) => {
    const email = c.req.query('email');
    if (!email) return bad(c, 'Email is required for authentication');
    const body = await c.req.json();
    const parsed = participantProfileUpdateSchema.safeParse(body);
    if (!parsed.success) return bad(c, 'Invalid profile data');
    const profileEntity = new PlayerProfileEntity(c.env, email);
    if (!(await profileEntity.exists())) return notFound(c, 'Profile not found');
    await profileEntity.patch(parsed.data);
    return ok(c, await profileEntity.getState());
  });
  app.post('/api/participant/matches/:matchId/predict', async (c) => {
    const email = c.req.query('email');
    if (!email) return bad(c, 'Email is required for authentication');
    const { matchId } = c.req.param();
    const body = await c.req.json();
    const parsed = predictionSchema.safeParse(body);
    if (!parsed.success) return bad(c, 'Invalid prediction data');
    const matchEntity = new MatchEntity(c.env, matchId);
    if (!(await matchEntity.exists())) return notFound(c, 'Match not found');
    const match = await matchEntity.getState();
    if (match.winnerId) return bad(c, 'Match has already finished.');
    const predictionId = `${matchId}:${email}`;
    const predictionEntity = new PredictionEntity(c.env, predictionId);
    if (await predictionEntity.exists()) return bad(c, 'You have already voted on this match.');
    const newPrediction: Prediction = {
      id: predictionId,
      matchId,
      participantEmail: email,
      predictedWinnerId: parsed.data.predictedWinnerId,
      timestamp: Date.now(),
    };
    await PredictionEntity.create(c.env, newPrediction);
    return ok(c, newPrediction);
  });
  // SMART CALENDAR
  app.post('/api/participant/calendar/connect', async (c) => {
    const email = c.req.query('email');
    if (!email) return bad(c, 'Email is required');
    const body = await c.req.json();
    const parsed = calendarConnectSchema.safeParse(body);
    if (!parsed.success) return bad(c, 'Invalid calendar connection data');
    const { provider, code } = parsed.data;
    const { accessToken, refreshToken } = await exchangeCodeForTokens(provider, code);
    const newCalendar: UserCalendar = {
      id: email,
      provider,
      accessToken: encrypt(accessToken, c.env.ENCRYPTION_KEY),
      refreshToken: encrypt(refreshToken, c.env.ENCRYPTION_KEY),
      lastSynced: 0,
    };
    await UserCalendarEntity.create(c.env, newCalendar);
    return ok(c, { success: true, message: "Calendar connected successfully." });
  });
  app.get('/api/participant/calendar/sync', async (c) => {
    const email = c.req.query('email');
    if (!email) return bad(c, 'Email is required');
    await performCalendarSync(c.env, email);
    return ok(c, { success: true, message: "Calendar sync initiated." });
  });
  app.get('/api/participant/calendar/events/merged', async (c) => {
    const email = c.req.query('email');
    if (!email) return bad(c, 'Email is required');
    const { items: syncedEvents } = await SyncedEventEntity.list(c.env);
    const userSyncedEvents = syncedEvents.filter(e => e.calendarId === email);
    const { items: allParticipants } = await ParticipantEntity.list(c.env);
    const userParticipantEntries = allParticipants.filter(p => p.email === email);
    const { items: allMatches } = await MatchEntity.list(c.env);
    const userMatches = allMatches.filter(m => userParticipantEntries.some(p => p.id === m.participant1Id || p.id === m.participant2Id));
    const mergedEvents = [
      ...userSyncedEvents,
      ...userMatches.map(m => ({
        id: m.id,
        calendarId: email,
        title: `Play Arena Match`,
        startTime: m.timestamp,
        endTime: m.timestamp + 3600 * 1000, // Assume 1 hour
        provider: 'internal'
      }))
    ];
    return ok(c, mergedEvents);
  });
  app.patch('/api/participant/calendar/sync-settings', async (c) => {
    // Placeholder for future settings like sync frequency
    return ok(c, { success: true, message: "Settings updated." });
  });
  // AUTOMATIC REMINDERS
  app.post('/api/reminders', async (c) => {
    const email = c.req.query('email');
    if (!email) return bad(c, 'Email is required');
    const body = await c.req.json();
    const parsed = reminderSchema.safeParse(body);
    if (!parsed.success) return bad(c, 'Invalid reminder data');
    const newReminder: ReminderEvent = {
      id: crypto.randomUUID(),
      participantEmail: email,
      dispatched: false,
      ...parsed.data,
    };
    const created = await ReminderEventEntity.create(c.env, newReminder);
    return ok(c, created);
  });
  app.get('/api/reminders', async (c) => {
    const email = c.req.query('email');
    if (!email) return bad(c, 'Email is required');
    const { items: allReminders } = await ReminderEventEntity.list(c.env);
    const userReminders = allReminders.filter(r => r.participantEmail === email);
    return ok(c, userReminders);
  });
  app.patch('/api/preferences', async (c) => {
    const email = c.req.query('email');
    if (!email) return bad(c, 'Email is required');
    const body = await c.req.json();
    const parsed = notificationPreferenceSchema.safeParse(body);
    if (!parsed.success) return bad(c, 'Invalid preference data');
    const prefEntity = new NotificationPreferenceEntity(c.env, email);
    if (!(await prefEntity.exists())) {
      const newPref: NotificationPreference = {
        id: email,
        emailEnabled: true,
        pushEnabled: false,
        remindersForNewMatches: true,
        remindersBeforeMatchStart: 60,
        ...parsed.data,
      };
      await NotificationPreferenceEntity.create(c.env, newPref);
      return ok(c, newPref);
    }
    await prefEntity.patch(parsed.data);
    return ok(c, await prefEntity.getState());
  });
  // LIVE MATCHES
  app.get('/api/matches/live', async (c) => {
    const email = c.req.query('email');
    const { items: allMatches } = await MatchEntity.list(c.env);
    allMatches.sort((a, b) => b.timestamp - a.timestamp);
    const recentMatches = allMatches.slice(0, 6);
    if (recentMatches.length === 0) return ok(c, []);
    const eventIds = [...new Set(recentMatches.map(m => m.eventId))];
    const participantIds = [...new Set(recentMatches.filter(m => m.matchType === 'individual').flatMap(m => [m.participant1Id!, m.participant2Id!]))];
    const teamIds = [...new Set(recentMatches.filter(m => m.matchType === 'team').flatMap(m => [m.team1Id!, m.team2Id!]))];
    const matchIds = recentMatches.map(m => m.id);
    const [events, participants, teams, allScoreEvents] = await Promise.all([
      EventEntity.getMany(c.env, eventIds),
      ParticipantEntity.getMany(c.env, participantIds),
      TeamEntity.getMany(c.env, teamIds),
      ScoreEventEntity.list(c.env).then(res => res.items.filter(se => matchIds.includes(se.matchId)))
    ]);
    const participantEmails = [...new Set(participants.map(p => p.email))];
    const profiles = await PlayerProfileEntity.getMany(c.env, participantEmails);
    const profilesMap = new Map(profiles.map(p => [p.email, p]));
    const eventsMap = new Map(events.map(e => [e.id, e]));
    const participantsMap = new Map(participants.map(p => [p.id, p]));
    const teamsMap = new Map(teams.map(t => [t.id, t]));
    const scoresByMatch = new Map<string, { p1: number, p2: number }>();
    for (const match of recentMatches) {
      scoresByMatch.set(match.id, { p1: 0, p2: 0 });
    }
    for (const se of allScoreEvents) {
      const match = recentMatches.find(m => m.id === se.matchId);
      if (match) {
        const scores = scoresByMatch.get(match.id)!;
        if (match.matchType === 'individual') {
          if (se.participantId === match.participant1Id) scores.p1 += se.points;
          if (se.participantId === match.participant2Id) scores.p2 += se.points;
        } else {
          const participant = await new ParticipantEntity(c.env, se.participantId).getState();
          if (participant.teamId === match.team1Id) scores.p1 += se.points;
          if (participant.teamId === match.team2Id) scores.p2 += se.points;
        }
      }
    }
    const liveMatchesUnenriched: LiveMatch[] = recentMatches.map(match => {
      const event = eventsMap.get(match.eventId);
      const scores = scoresByMatch.get(match.id) || { p1: 0, p2: 0 };
      if (match.matchType === 'individual') {
        const p1 = participantsMap.get(match.participant1Id!);
        const p2 = participantsMap.get(match.participant2Id!);
        const p1Profile = p1 ? profilesMap.get(p1.email) : undefined;
        const p2Profile = p2 ? profilesMap.get(p2.email) : undefined;
        return {
          ...match,
          eventName: event?.name || 'Unknown Event',
          eventDate: event?.date || new Date().toISOString(),
          time: event?.time,
          participant1Name: p1?.name || 'Player 1',
          participant2Name: p2?.name || 'Player 2',
          participant1Score: scores.p1,
          participant2Score: scores.p2,
          participant1AvatarUrl: p1Profile?.avatarUrl,
          participant2AvatarUrl: p2Profile?.avatarUrl,
        };
      } else { // team
        const t1 = teamsMap.get(match.team1Id!);
        const t2 = teamsMap.get(match.team2Id!);
        return {
          ...match,
          eventName: event?.name || 'Unknown Event',
          eventDate: event?.date || new Date().toISOString(),
          time: event?.time,
          team1Name: t1?.name || 'Team 1',
          team2Name: t2?.name || 'Team 2',
          participant1Score: scores.p1,
          participant2Score: scores.p2,
        };
      }
    });
    const liveMatches = await enrichMatchesWithPredictions(c.env, liveMatchesUnenriched, email);
    return ok(c, liveMatches);
  });
  // GLOBAL LEADERBOARD
  app.get('/api/leaderboard/global', async (c) => {
    const leaderboard = await computeGlobalLeaderboard(c.env);
    return ok(c, leaderboard);
  });
  // ALL UNIQUE PARTICIPANTS
  app.get('/api/participants/all', async (c) => {
    const { items: allParticipants } = await ParticipantEntity.list(c.env);
    const uniqueParticipantsMap = new Map<string, { name: string }>();
    allParticipants.forEach(p => {
      uniqueParticipantsMap.set(p.email, { name: p.name });
    });
    const uniqueParticipants: { name: string; email: string }[] = [];
    uniqueParticipantsMap.forEach((value, key) => {
      uniqueParticipants.push({ email: key, name: value.name });
    });
    uniqueParticipants.sort((a, b) => a.name.localeCompare(b.name));
    return ok(c, uniqueParticipants);
  });
  // EVENTS
  app.get('/api/events', async (c) => {
    const { items } = await EventEntity.list(c.env);
    items.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    return ok(c, items);
  });
  app.get('/api/events/:id', async (c) => {
    const id = c.req.param('id');
    const event = new EventEntity(c.env, id);
    if (!(await event.exists())) return notFound(c, 'Event not found');
    return ok(c, await event.getState());
  });
  app.post('/api/events', async (c) => {
    const body = await c.req.json();
    const parsed = eventSchema.safeParse(body);
    if (!parsed.success) return bad(c, 'Invalid event data');
    const newEvent: Event = { id: crypto.randomUUID(), ...parsed.data };
    const created = await EventEntity.create(c.env, newEvent);
    return ok(c, created);
  });
  app.put('/api/events/:id', async (c) => {
    const id = c.req.param('id');
    const event = new EventEntity(c.env, id);
    if (!(await event.exists())) return notFound(c, 'Event not found');
    const body = await c.req.json();
    const parsed = eventSchema.safeParse(body);
    if (!parsed.success) return bad(c, 'Invalid event data');
    const currentState = await event.getState();
    const updatedState: Event = { ...currentState, ...parsed.data };
    await event.save(updatedState);
    return ok(c, updatedState);
  });
  app.delete('/api/events/:id', async (c) => {
    const id = c.req.param('id');
    const deleted = await EventEntity.delete(c.env, id);
    if (!deleted) return notFound(c, 'Event not found');
    return ok(c, { id, deleted: true });
  });
  // PARTICIPANTS
  app.get('/api/events/:eventId/participants', async (c) => {
    const eventId = c.req.param('eventId');
    const eventIndex = new Index<string>(c.env, `event-participants:${eventId}`);
    const ids = await eventIndex.list();
    const eventParticipants = await ParticipantEntity.getMany(c.env, ids);
    return ok(c, eventParticipants);
  });
  app.post('/api/events/:eventId/participants', async (c) => {
    const eventId = c.req.param('eventId');
    const body = await c.req.json();
    const parsed = participantSchema.safeParse({ ...body, eventId });
    if (!parsed.success) return bad(c, 'Invalid participant data');
    const newParticipant: Participant = { id: crypto.randomUUID(), ...parsed.data };
    const created = await ParticipantEntity.create(c.env, newParticipant);
    const eventIndex = new Index<string>(c.env, `event-participants:${eventId}`);
    await eventIndex.add(created.id);
    return ok(c, created);
  });
  app.post('/api/events/:eventId/participants/bulk', async (c) => {
    const eventId = c.req.param('eventId');
    const body = await c.req.json();
    const parsed = bulkAddParticipantsSchema.safeParse(body);
    if (!parsed.success) return bad(c, 'Invalid data for bulk add');
    const { items: allParticipants } = await ParticipantEntity.list(c.env);
    const nameByEmail = new Map(allParticipants.map(p => [p.email, p.name]));
    const newParticipants: Participant[] = [];
    for (const email of parsed.data.emails) {
      const name = nameByEmail.get(email) || email.split('@')[0];
      newParticipants.push({
        id: crypto.randomUUID(),
        eventId,
        email,
        name,
      });
    }
    const createdParticipants = await Promise.all(newParticipants.map(p => ParticipantEntity.create(c.env, p)));
    const eventIndex = new Index<string>(c.env, `event-participants:${eventId}`);
    await eventIndex.addBatch(createdParticipants.map(p => p.id));
    return ok(c, createdParticipants);
  });
  app.put('/api/events/:eventId/participants/:participantId', async (c) => {
    const { eventId, participantId } = c.req.param();
    const participant = new ParticipantEntity(c.env, participantId);
    if (!(await participant.exists())) return notFound(c, 'Participant not found');
    const body = await c.req.json();
    const parsed = participantSchema.safeParse({ ...body, eventId });
    if (!parsed.success) return bad(c, 'Invalid participant data');
    const currentState = await participant.getState();
    const updatedState: Participant = { ...currentState, ...parsed.data };
    await participant.save(updatedState);
    return ok(c, updatedState);
  });
  app.delete('/api/events/:eventId/participants/:participantId', async (c) => {
    const { eventId, participantId } = c.req.param();
    const deleted = await ParticipantEntity.delete(c.env, participantId);
    if (!deleted) return notFound(c, 'Participant not found');
    const eventIndex = new Index<string>(c.env, `event-participants:${eventId}`);
    await eventIndex.remove(participantId);
    return ok(c, { id: participantId, deleted: true });
  });
  // TEAMS
  app.get('/api/events/:eventId/teams', async (c) => {
    const eventId = c.req.param('eventId');
    const eventIndex = new Index<string>(c.env, `event-teams:${eventId}`);
    const ids = await eventIndex.list();
    const eventTeams = await TeamEntity.getMany(c.env, ids);
    return ok(c, eventTeams);
  });
  app.post('/api/events/:eventId/teams', async (c) => {
    const eventId = c.req.param('eventId');
    const body = await c.req.json();
    const parsed = teamSchema.safeParse({ ...body, eventId });
    if (!parsed.success) return bad(c, 'Invalid team data');
    const newTeam: Team = { id: crypto.randomUUID(), ...parsed.data };
    const created = await TeamEntity.create(c.env, newTeam);
    const eventIndex = new Index<string>(c.env, `event-teams:${eventId}`);
    await eventIndex.add(created.id);
    return ok(c, created);
  });
  app.put('/api/events/:eventId/teams/:teamId', async (c) => {
    const { eventId, teamId } = c.req.param();
    const team = new TeamEntity(c.env, teamId);
    if (!(await team.exists())) return notFound(c, 'Team not found');
    const body = await c.req.json();
    const parsed = teamSchema.safeParse({ ...body, eventId });
    if (!parsed.success) return bad(c, 'Invalid team data');
    const currentState = await team.getState();
    const updatedState: Team = { ...currentState, ...parsed.data };
    await team.save(updatedState);
    return ok(c, updatedState);
  });
  app.delete('/api/events/:eventId/teams/:teamId', async (c) => {
    const { eventId, teamId } = c.req.param();
    const deleted = await TeamEntity.delete(c.env, teamId);
    if (!deleted) return notFound(c, 'Team not found');
    const eventIndex = new Index<string>(c.env, `event-teams:${eventId}`);
    await eventIndex.remove(teamId);
    return ok(c, { id: teamId, deleted: true });
  });
  // MATCHES
  app.get('/api/events/:eventId/matches', async (c) => {
    const eventId = c.req.param('eventId');
    const email = c.req.query('email');
    const eventIndex = new Index<string>(c.env, `event-matches:${eventId}`);
    const matchIds = await eventIndex.list();
    const matchesUnenriched: Match[] = await MatchEntity.getMany(c.env, matchIds);
    const teamIds = [...new Set(matchesUnenriched.filter(m => m.matchType === 'team').flatMap(m => [m.team1Id!, m.team2Id!]))];
    const [allScoreEvents, allParticipants, allTeams] = await Promise.all([
      ScoreEventEntity.list(c.env).then(res => res.items.filter(se => matchIds.includes(se.matchId))),
      ParticipantEntity.list(c.env).then(res => res.items),
      TeamEntity.getMany(c.env, teamIds)
    ]);
    const teamsMap = new Map(allTeams.map(t => [t.id, t]));
    const matchesWithScores = matchesUnenriched.map(match => {
      let p1Score = 0;
      let p2Score = 0;
      allScoreEvents.forEach(se => {
        if (se.matchId === match.id) {
          if (match.matchType === 'individual') {
            if (se.participantId === match.participant1Id) p1Score += se.points;
            if (se.participantId === match.participant2Id) p2Score += se.points;
          } else {
            const participant = allParticipants.find(p => p.id === se.participantId);
            if (participant?.teamId === match.team1Id) p1Score += se.points;
            if (participant?.teamId === match.team2Id) p2Score += se.points;
          }
        }
      });
      const enrichedMatch = { ...match, participant1Score: p1Score, participant2Score: p2Score };
      if (match.matchType === 'team') {
        (enrichedMatch as any).team1Name = teamsMap.get(match.team1Id!)?.name;
        (enrichedMatch as any).team2Name = teamsMap.get(match.team2Id!)?.name;
      }
      return enrichedMatch;
    });
    const matches = await enrichMatchesWithPredictions(c.env, matchesWithScores, email);
    return ok(c, matches);
  });
  app.post('/api/events/:eventId/matches', async (c) => {
    const eventId = c.req.param('eventId');
    const body = await c.req.json();
    const parsed = matchSchema.safeParse(body);
    if (!parsed.success) return bad(c, 'Invalid match data');
    const newMatch: Match = {
      id: crypto.randomUUID(),
      eventId,
      ...parsed.data,
      timestamp: Date.now(),
    };
    const created = await MatchEntity.create(c.env, newMatch);
    const eventIndex = new Index<string>(c.env, `event-matches:${eventId}`);
    await eventIndex.add(created.id);
    // Smart Calendar Integration
    const event = await new EventEntity(c.env, eventId).getState();
    const { items: allParticipants } = await ParticipantEntity.list(c.env);
    let involvedParticipants: Participant[] = [];
    let matchTitle = '';
    if (newMatch.matchType === 'individual') {
      const p1 = allParticipants.find(p => p.id === newMatch.participant1Id);
      const p2 = allParticipants.find(p => p.id === newMatch.participant2Id);
      if (p1) involvedParticipants.push(p1);
      if (p2) involvedParticipants.push(p2);
      matchTitle = `${p1?.name || 'Joueur 1'} vs ${p2?.name || 'Joueur 2'}`;
    } else {
      const { items: allTeams } = await TeamEntity.list(c.env);
      const t1 = allTeams.find(t => t.id === newMatch.team1Id);
      const t2 = allTeams.find(t => t.id === newMatch.team2Id);
      involvedParticipants = allParticipants.filter(p => p.teamId === newMatch.team1Id || p.teamId === newMatch.team2Id);
      matchTitle = `${t1?.name || 'Équipe 1'} vs ${t2?.name || 'Équipe 2'}`;
    }
    const eventDate = new Date(event.date);
    if (event.time) {
      const [hours, minutes] = event.time.split(':');
      eventDate.setHours(parseInt(hours, 10));
      eventDate.setMinutes(parseInt(minutes, 10));
    }
    for (const participant of involvedParticipants) {
      const calendarEntity = new UserCalendarEntity(c.env, participant.email);
      if (await calendarEntity.exists()) {
        const calendar = await calendarEntity.getState();
        const accessToken = decrypt(calendar.accessToken, c.env.ENCRYPTION_KEY);
        const calendarEvent = {
          summary: `Play Arena: ${matchTitle}`,
          description: `Match pour l'��vénement ${event.name}.`,
          start: { dateTime: eventDate.toISOString() },
          end: { dateTime: new Date(eventDate.getTime() + 60 * 60 * 1000).toISOString() }, // Assume 1 hour duration
        };
        try {
          await createProviderEvent(calendar.provider, accessToken, calendarEvent);
        } catch (e) {
          console.error(`Failed to create calendar event for ${participant.email}:`, e);
        }
      }
    }
    return ok(c, created);
  });

  app.post('/api/events/:eventId/tournament/initialize', async (c) => {
    const eventId = c.req.param('eventId');    const eventEntity = new EventEntity(c.env, eventId);
    if (!(await eventEntity.exists())) return notFound(c, 'Event not found');
    const event = await eventEntity.getState();

    if (event.tournamentStatus === 'active') return bad(c, 'Le tournoi est déjà actif.');
    const body = await c.req.json();
    const parsed = tournamentInitSchema.safeParse(body);
    if (!parsed.success) return bad(c, 'Invalid tournament config');

    const { matchType, size } = parsed.data;
    let participants: { id: string }[] = [];

    if (matchType === 'individual') {
      const eventIndex = new Index<string>(c.env, `event-participants:${eventId}`);
      const ids = await eventIndex.list();
      participants = ids.map(id => ({ id }));
    } else {
      const eventIndex = new Index<string>(c.env, `event-teams:${eventId}`);
      const ids = await eventIndex.list();
      participants = ids.map(id => ({ id }));
    }

    if (participants.length < size / 2) return bad(c, 'Not enough participants to start tournament');

    // Prepare seeded list (pad with byes if needed, though usually we expect full power of 2)
    const shuffled = shuffleArray(participants);
    const eventIndex = new Index<string>(c.env, `event-matches:${eventId}`);

    // Create round 0 matches
    for (let i = 0; i < size / 2; i++) {
      const p1 = shuffled[i * 2]?.id;
      const p2 = shuffled[i * 2 + 1]?.id;
      
      const matchPayload: Partial<Match> = {
        eventId,
        matchType,
        round: 0,
        position: i,
        timestamp: Date.now(),
      };

      if (matchType === 'individual') {
        matchPayload.participant1Id = p1;
        matchPayload.participant2Id = p2;
      } else {
        matchPayload.team1Id = p1;
        matchPayload.team2Id = p2;
      }

      const created = await createMatchInDB(c.env, matchPayload);
      await eventIndex.add(created.id);
    }

    await eventEntity.patch({ isTournament: true, tournamentStatus: 'active', tournamentSize: size });    return ok(c, { success: true });
  });
  app.delete('/api/events/:eventId/tournament', async (c) => {
    const eventId = c.req.param('eventId');
    const eventEntity = new EventEntity(c.env, eventId);
    if (!(await eventEntity.exists())) return notFound(c, 'Event not found');
    
    // Find matches associated with the event and the tournament
    const eventIndex = new Index<string>(c.env, `event-matches:${eventId}`);
    const matchIds = await eventIndex.list();
    const allMatches = await MatchEntity.getMany(c.env, matchIds);
    
    // Only matches that were part of the bracket (have round defined)
    const tournamentMatches = allMatches.filter(m => m.round !== undefined);
    const tMatchIds = tournamentMatches.map(m => m.id);
    
    if (tMatchIds.length > 0) {
      await MatchEntity.deleteMany(c.env, tMatchIds);
      for (const id of tMatchIds) {
        await eventIndex.remove(id);
      }
    }

    await eventEntity.patch({ isTournament: false, tournamentStatus: 'setup', tournamentSize: undefined });
    return ok(c, { success: true, message: 'Tournament reset successfully' });
  });

  app.put('/api/events/:eventId/matches/:matchId', async (c) => {
    const { matchId } = c.req.param();
    const matchEntity = new MatchEntity(c.env, matchId);
    if (!(await matchEntity.exists())) return notFound(c, 'Match not found');
    const body = await c.req.json();
    const parsed = matchUpdateSchema.safeParse(body);
    if (!parsed.success) return bad(c, 'Invalid winner data');
    const currentState = await matchEntity.getState();
    if (currentState.winnerId) return bad(c, 'Match already has a winner.');
    const updatedState: Match = { ...currentState, winnerId: parsed.data.winnerId };
    await matchEntity.save(updatedState);

    // Tournament Advancement
    const event = await new EventEntity(c.env, currentState.eventId).getState();
    if (event.isTournament && currentState.round !== undefined && currentState.position !== undefined) {
      const nextRound = currentState.round + 1;
      const nextPosition = Math.floor(currentState.position / 2);
      const isFirstSlot = currentState.position % 2 === 0;

      // Find if next match exists
      const eventIndex = new Index<string>(c.env, `event-matches:${currentState.eventId}`);
      const allMatchIds = await eventIndex.list();
      const allMatches = await MatchEntity.getMany(c.env, allMatchIds);
      
      let nextMatch = allMatches.find(m => m.round === nextRound && m.position === nextPosition);
      
      if (!nextMatch) {
        // Create it
        const nextMatchPayload: Partial<Match> = {
          eventId: currentState.eventId,
          matchType: currentState.matchType,
          round: nextRound,
          position: nextPosition,
          timestamp: Date.now() + (nextRound * 86400000), // Placeholder: next day
        };
        
        if (currentState.matchType === 'individual') {
          if (isFirstSlot) nextMatchPayload.participant1Id = parsed.data.winnerId;
          else nextMatchPayload.participant2Id = parsed.data.winnerId;
        } else {
          if (isFirstSlot) nextMatchPayload.team1Id = parsed.data.winnerId;
          else nextMatchPayload.team2Id = parsed.data.winnerId;
        }
        
        const created = await createMatchInDB(c.env, nextMatchPayload);
        await eventIndex.add(created.id);
      } else {
        // Update it
        const nextMatchEntity = new MatchEntity(c.env, nextMatch.id);
        const patch: Partial<Match> = {};
        if (currentState.matchType === 'individual') {
          if (isFirstSlot) patch.participant1Id = parsed.data.winnerId;
          else patch.participant2Id = parsed.data.winnerId;
        } else {
          if (isFirstSlot) patch.team1Id = parsed.data.winnerId;
          else patch.team2Id = parsed.data.winnerId;
        }
        await nextMatchEntity.patch(patch);
      }
    }

    const winnerId = parsed.data.winnerId;
    let winningParticipants: Participant[] = [];
    if (currentState.matchType === 'individual') {
      const winnerParticipantEntity = new ParticipantEntity(c.env, winnerId);
      if (await winnerParticipantEntity.exists()) {
        winningParticipants.push(await winnerParticipantEntity.getState());
      }
    } else { // team
      const { items: allParticipants } = await ParticipantEntity.list(c.env);
      winningParticipants = allParticipants.filter(p => p.teamId === winnerId);
    }
    const { items: badges } = await BadgeEntity.list(c.env);
    const firstWinBadge = badges.find(b => b.name.toLowerCase() === 'première victoire');
    for (const winnerData of winningParticipants) {
      const profileEntity = new PlayerProfileEntity(c.env, winnerData.email);
      let profile = await profileEntity.getState();
      if (!profile.email) {
        profile = {
          id: profileEntity.id,
          email: winnerData.email,
          name: winnerData.name,
          level: 1,
          xp: 0,
          badges: [],
          sportsFavoris: [],
          niveauxParSport: {},
          recordsPersonnels: [],
          disponibilitesHebdomadaires: {},
        };
      }
      profile.xp += 100;
      profile.level = Math.floor(profile.xp / 500) + 1;
      if (firstWinBadge && !profile.badges.includes(firstWinBadge.id)) {
        profile.badges.push(firstWinBadge.id);
      }
      await profileEntity.save(profile);
      await (new Index<string>(c.env, PlayerProfileEntity.indexName)).add(profile.email);
    }
    return ok(c, updatedState);
  });
  app.delete('/api/events/:eventId/matches/:matchId', async (c) => {
    const { eventId, matchId } = c.req.param();
    const deleted = await MatchEntity.delete(c.env, matchId);
    if (!deleted) return notFound(c, 'Match not found');
    const eventIndex = new Index<string>(c.env, `event-matches:${eventId}`);
    await eventIndex.remove(matchId);
    return ok(c, { id: matchId, deleted: true });
  });
  // SCORE EVENTS
  app.get('/api/events/:eventId/score-events', async (c) => {
    const eventId = c.req.param('eventId');
    const eventMatchesIndex = new Index<string>(c.env, `event-matches:${eventId}`);
    const matchIds = await eventMatchesIndex.list();
    const { items: allScoreEvents } = await ScoreEventEntity.list(c.env);
    const eventScoreEvents = allScoreEvents.filter(se => matchIds.includes(se.matchId));
    return ok(c, eventScoreEvents);
  });
  app.post('/api/events/:eventId/matches/:matchId/score-events', async (c) => {
    const { matchId } = c.req.param();
    const body = await c.req.json();
    const parsed = scoreEventSchema.safeParse(body);
    if (!parsed.success) return bad(c, 'Invalid score event data');
    const newScoreEvent: ScoreEvent = {
      id: crypto.randomUUID(),
      matchId,
      ...parsed.data,
      timestamp: Date.now(),
    };
    const created = await ScoreEventEntity.create(c.env, newScoreEvent);
    return ok(c, created);
  });
  app.delete('/api/events/:eventId/matches/:matchId/score-events/:scoreEventId', async (c) => {
    const { scoreEventId } = c.req.param();
    const deleted = await ScoreEventEntity.delete(c.env, scoreEventId);
    if (!deleted) return notFound(c, 'Score event not found');
    return ok(c, { id: scoreEventId, deleted: true });
  });
  // BADGES (Admin)
  app.get('/api/admin/badges', async (c) => {
    const { items } = await BadgeEntity.list(c.env);
    return ok(c, items);
  });
  app.post('/api/admin/badges', async (c) => {
    const body = await c.req.json();
    const parsed = badgeSchema.safeParse(body);
    if (!parsed.success) return bad(c, 'Invalid badge data');
    const newBadge: Badge = { id: crypto.randomUUID(), ...parsed.data };
    const created = await BadgeEntity.create(c.env, newBadge);
    return ok(c, created);
  });
  app.put('/api/admin/badges/:id', async (c) => {
    const id = c.req.param('id');
    const badge = new BadgeEntity(c.env, id);
    if (!(await badge.exists())) return notFound(c, 'Badge not found');
    const body = await c.req.json();
    const parsed = badgeSchema.safeParse(body);
    if (!parsed.success) return bad(c, 'Invalid badge data');
    const currentState = await badge.getState();
    const updatedState: Badge = { ...currentState, ...parsed.data };
    await badge.save(updatedState);
    return ok(c, updatedState);
  });
  app.delete('/api/admin/badges/:id', async (c) => {
    const id = c.req.param('id');
    const deleted = await BadgeEntity.delete(c.env, id);
    if (!deleted) return notFound(c, 'Badge not found');
    return ok(c, { id, deleted: true });
  });
  // PLAYER PROFILES
  app.get('/api/profiles/:email', async (c) => {
    const email = c.req.param('email');
    const profileEntity = new PlayerProfileEntity(c.env, email);
    if (!(await profileEntity.exists())) return notFound(c, 'Profile not found');
    const profile = await profileEntity.getState();
    const badges = await BadgeEntity.getMany(c.env, profile.badges);
    return ok(c, { ...profile, badges });
  });
  app.put('/api/profiles/:email', async (c) => {
    const email = c.req.param('email');
    const profileEntity = new PlayerProfileEntity(c.env, email);
    if (!(await profileEntity.exists())) return notFound(c, 'Profile not found');
    const body = await c.req.json();
    const parsed = profileUpdateSchema.safeParse(body);
    if (!parsed.success) return bad(c, 'Invalid profile data');
    const currentState = await profileEntity.getState();
    const updatedState: PlayerProfile = { ...currentState, ...parsed.data };
    await profileEntity.save(updatedState);
    if (currentState.name !== updatedState.name) {
      const { items: allParticipants } = await ParticipantEntity.list(c.env);
      const participantsToUpdate = allParticipants.filter(p => p.email === email);
      for (const p of participantsToUpdate) {
        const participantEntity = new ParticipantEntity(c.env, p.id);
        await participantEntity.patch({ name: updatedState.name });
      }
    }
    return ok(c, updatedState);
  });
  app.post('/api/profiles/:email/badges', async (c) => {
    const email = c.req.param('email');
    const body = await c.req.json();
    const parsed = assignBadgeSchema.safeParse(body);
    if (!parsed.success) {
      return bad(c, 'Invalid badge assignment data');
    }
    const { badgeId } = parsed.data;
    const profileEntity = new PlayerProfileEntity(c.env, email);
    if (!(await profileEntity.exists())) {
      return notFound(c, 'Profile not found');
    }
    const badgeEntity = new BadgeEntity(c.env, badgeId);
    if (!(await badgeEntity.exists())) {
      return notFound(c, 'Badge not found');
    }
    const profile = await profileEntity.getState();
    if (profile.badges.includes(badgeId)) {
      return bad(c, 'Badge already assigned to this participant.');
    }
    profile.badges.push(badgeId);
    await profileEntity.save(profile);
    return ok(c, profile);
  });
  app.post('/api/profiles/bulk', async (c) => {
    const { emails } = await c.req.json<{ emails: string[] }>();
    if (!emails || !Array.isArray(emails)) return bad(c, 'Invalid request body');
    const profiles = await PlayerProfileEntity.getMany(c.env, emails);
    return ok(c, profiles);
  });
}