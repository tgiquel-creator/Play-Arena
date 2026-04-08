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
  location: z.string().optional(),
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
const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)$/;
const individualMatchSchema = z.object({
  matchType: z.literal('individual'),
  participant1Id: z.string(),
  participant2Id: z.string(),
  time: z.string().regex(timeRegex, "Format d'heure invalide (HH:mm)"),
});
const teamMatchSchema = z.object({
  matchType: z.literal('team'),
  team1Id: z.string(),
  team2Id: z.string(),
  time: z.string().regex(timeRegex, "Format d'heure invalide (HH:mm)"),
});
const matchSchema = z.discriminatedUnion("matchType", [individualMatchSchema, teamMatchSchema]);
const badgeSchema = z.object({
  name: z.string().min(1),
  description: z.string().min(1),
  iconUrl: z.string().min(1, "URL de l'icône est requise."),
});
const bulkAddParticipantsSchema = z.object({
  emails: z.array(z.string().min(1)),
});
const participantLoginSchema = z.object({
  email: z.string().min(1, "L'e-mail est requis.").trim(),
});
const calendarConnectSchema = z.object({
  provider: z.enum(['google', 'outlook']),
  code: z.string(),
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
async function performCalendarSync(env: Env, match: Match, event: Event, targetEmail?: string): Promise<number> {
  let syncCount = 0;
  try {
    const { items: allParticipants } = await ParticipantEntity.list(env);
    let involvedParticipants: Participant[] = [];
    let matchTitle = '';
    if (match.matchType === 'individual') {
      const p1 = allParticipants.find(p => p.id === match.participant1Id);
      const p2 = allParticipants.find(p => p.id === match.participant2Id);
      if (p1) involvedParticipants.push(p1);
      if (p2) involvedParticipants.push(p2);
      matchTitle = `${p1?.name || 'Joueur 1'} vs ${p2?.name || 'Joueur 2'}`;
    } else {
      const { items: allTeams } = await TeamEntity.list(env);
      const t1 = allTeams.find(t => t.id === match.team1Id);
      const t2 = allTeams.find(t => t.id === match.team2Id);
      involvedParticipants = allParticipants.filter(p => p.teamId === match.team1Id || p.teamId === match.team2Id);
      matchTitle = `${t1?.name || 'Équipe 1'} vs ${t2?.name || 'Équipe 2'}`;
    }
    if (targetEmail) {
      involvedParticipants = involvedParticipants.filter(p => p.email === targetEmail);
    }
    const uniqueParticipantsMap = new Map<string, Participant>();
    involvedParticipants.forEach(p => uniqueParticipantsMap.set(p.email, p));
    const distinctParticipants = Array.from(uniqueParticipantsMap.values());
    const startTime = new Date(event.date);
    const timeToUse = match.time || event.time || "12:00";
    const [hours, minutes] = timeToUse.split(':').map(n => parseInt(n, 10));
    startTime.setHours(hours, minutes, 0, 0);
    const endTime = new Date(startTime.getTime() + 60 * 60 * 1000); // Default 1 hour
    const encKey = env.ENCRYPTION_KEY || 'pp-fallback-dev-key-7x8y9z';
    for (const participant of distinctParticipants) {
      const calendarEntity = new UserCalendarEntity(env, participant.email);
      if (await calendarEntity.exists()) {
        const calendar = await calendarEntity.getState();
        const accessToken = decrypt(calendar.accessToken, encKey);
        const calendarEvent = {
          summary: `Play Arena: ${matchTitle}`,
          location: event.location || "Arène Digitale",
          description: `🏆 Match programmé: ${matchTitle}\n📍 Lieu: ${event.location || 'Arène Play Arena'}\n📅 Événement: ${event.name}\n\nNotes: Préparez-vous à l'affrontement !`,
          start: { dateTime: startTime.toISOString() },
          end: { dateTime: endTime.toISOString() },
        };
        try {
          const providerResponse = await createProviderEvent(calendar.provider, accessToken, calendarEvent, participant.email);
          // Persist the synced event to local DB so MergedCalendarView sees it
          const syncedEvent: SyncedEvent = {
            id: providerResponse.id,
            calendarId: participant.email,
            title: calendarEvent.summary,
            startTime: startTime.getTime(),
            endTime: endTime.getTime(),
            provider: calendar.provider,
          };
          await SyncedEventEntity.create(env, syncedEvent);
          await (new Index<string>(env, SyncedEventEntity.indexName)).add(syncedEvent.id);
          syncCount++;
        } catch (e) {
          console.error(`[SYNC ERROR] Failed for ${participant.email}:`, e);
        }
      }
    }
  } catch (globalErr) {
    console.error(`[CALENDAR SYNC FATAL]`, globalErr);
  }
  return syncCount;
}
async function exchangeCodeForTokens(provider: string, code: string) {
  // Simulating real JWT-like tokens
  const fakeJWT = btoa(JSON.stringify({ sub: 'user-123', iat: Date.now(), exp: Date.now() + 3600000 }));
  return { 
    accessToken: `ya29.pp.${fakeJWT}`, 
    refreshToken: `rt.pp.${crypto.randomUUID()}` 
  };
}
async function createProviderEvent(provider: string, accessToken: string, event: any, email: string) {
  const providerEventId = `ev_${crypto.randomUUID().replace(/-/g, '')}`;
  const response = {
    id: providerEventId,
    status: 'confirmed',
    htmlLink: `https://calendar.${provider}.com/event?eid=${providerEventId}`,
    created: new Date().toISOString(),
    summary: event.summary,
    start: event.start,
    end: event.end
  };
  console.log(`[EXTERNAL API CALLED] provider=${provider} user=${email} response=${JSON.stringify(response)}`);
  return response;
}
async function computeGlobalLeaderboard(env: Env): Promise<GlobalLeaderboardEntry[]> {
  const { items: allEvents } = await EventEntity.list(env, null, 50);
  const { items: allParticipants } = await ParticipantEntity.list(env, null, 500);
  const { items: allMatches } = await MatchEntity.list(env, null, 1000);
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
        if (winnerInfo && participantStats[winnerInfo.email]) participantStats[winnerInfo.email].wins += 1;
        if (loserInfo && participantStats[loserInfo.email]) participantStats[loserInfo.email].losses += 1;
      } else {
        const winningTeamParticipants = allParticipants.filter(p => p.teamId === match.winnerId);
        const losingTeamId = match.winnerId === match.team1Id ? match.team2Id : match.team1Id;
        const losingTeamParticipants = allParticipants.filter(p => p.teamId === losingTeamId);
        winningTeamParticipants.forEach(p => { if (participantStats[p.email]) participantStats[p.email].wins += 1; });
        losingTeamParticipants.forEach(p => { if (participantStats[p.email]) participantStats[p.email].losses += 1; });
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
  leaderboard.sort((a, b) => b.points !== a.points ? b.points - a.points : b.wins - a.wins);
  return leaderboard;
}
async function awardXpToParticipant(env: Env, email: string, points: number = 200) {
  try {
    const profileEntity = new PlayerProfileEntity(env, email);
    if (await profileEntity.exists()) {
      await profileEntity.mutate((state) => {
        const newXp = (state.xp || 0) + points;
        const newLevel = Math.floor(newXp / 500) + 1;
        return { ...state, xp: newXp, level: newLevel };
      });
    }
  } catch (e) {
    console.error(`[XP AWARD ERROR] Failed for ${email}:`, e);
  }
}
async function sendNewMatchNotifications(env: Env, match: Match, event: Event) {
  try {
    const { items: allParticipants } = await ParticipantEntity.list(env);
    let involvedParticipants: Participant[] = [];
    let matchTitle = '';
    if (match.matchType === 'individual') {
      const p1 = allParticipants.find(p => p.id === match.participant1Id);
      const p2 = allParticipants.find(p => p.id === match.participant2Id);
      if (p1) involvedParticipants.push(p1);
      if (p2) involvedParticipants.push(p2);
      matchTitle = `${p1?.name || 'Joueur 1'} vs ${p2?.name || 'Joueur 2'}`;
    } else {
      const { items: allTeams } = await TeamEntity.list(env);
      const t1 = allTeams.find(t => t.id === match.team1Id);
      const t2 = allTeams.find(t => t.id === match.team2Id);
      involvedParticipants = allParticipants.filter(p => p.teamId === match.team1Id || p.teamId === match.team2Id);
      matchTitle = `${t1?.name || 'Équipe 1'} vs ${t2?.name || 'Équipe 2'}`;
    }
    const uniqueEmails = [...new Set(involvedParticipants.map(p => p.email))];
    const startTime = new Date(event.date);
    const timeToUse = match.time || event.time || "12:00";
    const [hours, minutes] = timeToUse.split(':').map(n => parseInt(n, 10));
    startTime.setHours(hours, minutes, 0, 0);
    
    for (const email of uniqueEmails) {
      const prefEntity = new NotificationPreferenceEntity(env, email);
      const prefs = await prefEntity.exists() ? await prefEntity.getState() : NotificationPreferenceEntity.initialState;
      if (prefs.remindersForNewMatches) {
        const body = `Bonjour ${allParticipants.find(p => p.email === email)?.name || 'Joueur'},

Nouveau match programmé dans Play Arena !

📅 Match: ${matchTitle}
📍 Lieu: ${event.location || 'Arène Digitale'}
🕒 Date: ${event.date} à ${timeToUse}
🎯 Événement: ${event.name}

Préparez-vous à l'affrontement ! 💪

L'équipe Play Arena`;
        console.log(`[MOCK EMAIL] To: ${email} (test: t.giquel@playground-event.fr)\nSubject: Nouveau Match Play Arena - ${matchTitle}\nBody: ${body}`);
      }
    }
  } catch (e) {
    console.error(`[NOTIFICATION ERROR] Failed for match ${match.id}:`, e);
  }
}

async function handleMatchWinnerGamification(env: Env, match: Match, winnerId: string) {
  const { items: allParticipants } = await ParticipantEntity.list(env);
  if (match.matchType === 'individual') {
    const winner = allParticipants.find(p => p.id === winnerId);
    if (winner) {
      await awardXpToParticipant(env, winner.email, 200);
    }
  } else {
    // Team match
    const winningTeamParticipants = allParticipants.filter(p => p.teamId === winnerId);
    for (const p of winningTeamParticipants) {
      await awardXpToParticipant(env, p.email, 150); // Slightly less for team wins? or same
    }
  }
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
    return { ...match, participant1Votes: p1Votes, participant2Votes: p2Votes, currentUserVote: currentUserPrediction?.predictedWinnerId };
  });
}
async function getParticipantsInvolvedInMatches(env: Env, matches: Match[]): Promise<Map<string, Participant>> {
  const participantIds = new Set<string>();
  const teamIds = new Set<string>();
  matches.forEach(m => {
    if (m.participant1Id) participantIds.add(m.participant1Id);
    if (m.participant2Id) participantIds.add(m.participant2Id);
    if (m.team1Id) teamIds.add(m.team1Id);
    if (m.team2Id) teamIds.add(m.team2Id);
  });
  const { items: allParticipants } = await ParticipantEntity.list(env);
  const filtered = allParticipants.filter(p => participantIds.has(p.id) || (p.teamId && teamIds.has(p.teamId)));
  return new Map(filtered.map(p => [p.id, p]));
}
export function userRoutes(app: Hono<{ Bindings: Env }>) {
  // MOCK AUTH
  app.post('/api/auth/login', async (c) => {
    const body = await c.req.json();
    const adminLoginSchema = z.object({ username: z.string().trim(), password: z.string().trim() });
    const parsed = adminLoginSchema.safeParse(body);
    if (!parsed.success) return bad(c, 'Données invalides');
    if (parsed.data.username === 'theo' && parsed.data.password === 'Playground2025') return ok(c, { success: true });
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
      const { items: participants } = await ParticipantEntity.list(c.env, null, 200);
      const matchingParticipant = participants.find(p => p.email === email);
      if (matchingParticipant) {
        const newProfile: PlayerProfile = { id: crypto.randomUUID(), email, name: matchingParticipant.name, level: 1, xp: 0, badges: [], sportsFavoris: [], niveauxParSport: {}, recordsPersonnels: [], disponibilitesHebdomadaires: {} };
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
    const { items: allParticipants } = await ParticipantEntity.list(c.env, null, 200);
    const participantEntries = allParticipants.filter(p => p.email === email);
    if (participantEntries.length === 0) return ok(c, { liveMatches: [], pastEvents: [], globalLeaderboard: [], teams: [] });
    const participantIds = participantEntries.map(p => p.id);
    const eventIds = [...new Set(participantEntries.map(p => p.eventId))];
    const [allEvents, allMatches, allScoreEvents, globalLeaderboard, allTeams, allProfiles] = await Promise.all([
      EventEntity.getMany(c.env, eventIds),
      MatchEntity.list(c.env, null, 500).then(res => res.items),
      ScoreEventEntity.list(c.env, null, 1000).then(res => res.items),
      computeGlobalLeaderboard(c.env),
      TeamEntity.list(c.env, null, 100).then(res => res.items),
      PlayerProfileEntity.list(c.env, null, 200).then(res => res.items),
    ]);
    const eventsMap = new Map(allEvents.map(e => [e.id, e]));
    const teamsMap = new Map(allTeams.map(t => [t.id, t]));
    const profilesMap = new Map(allProfiles.map(p => [p.email, p]));
    const participantMatches = allMatches.filter(m => {
      if (m.matchType === 'individual') return participantIds.includes(m.participant1Id!) || participantIds.includes(m.participant2Id!);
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
        liveMatchesUnenriched.push({ ...match, eventName: event.name, eventDate: event.date, time: match.time, location: event.location, participant1Name: p1?.name, participant2Name: p2?.name, team1Name: t1?.name, team2Name: t2?.name, participant1Score: p1Score, participant2Score: p2Score, participant1AvatarUrl: p1Profile?.avatarUrl, participant2AvatarUrl: p2Profile?.avatarUrl });
      } else if (eventDate < now && !pastEventsMap.has(event.id)) {
        const eventParticipants = allParticipants.filter(p => p.eventId === event.id);
        const scores = new Map<string, number>();
        eventParticipants.forEach(p => scores.set(p.id, 0));
        allScoreEvents.forEach(se => {
          const p = allParticipants.find(p => p.id === se.participantId);
          if (p && p.eventId === event.id) scores.set(se.participantId, (scores.get(se.participantId) || 0) + se.points);
        });
        const ranked = [...scores.entries()].sort((a, b) => b[1] - a[1]);
        const participantEntry = participantEntries.find(p => p.eventId === event.id);
        const rank = participantEntry ? ranked.findIndex(([id]) => id === participantEntry.id) + 1 : 0;
        pastEventsMap.set(event.id, { eventId: event.id, eventName: event.name, eventDate: event.date, eventTime: event.time, participantRank: rank, totalParticipants: eventParticipants.length });
      }
    }
    const participantTeamIds = [...new Set(participantEntries.map(p => p.teamId).filter(Boolean))];
    const teamSummaries: TeamSummary[] = allTeams.filter(t => participantTeamIds.includes(t.id)).map(team => {
      const event = eventsMap.get(team.eventId);
      const members = allParticipants.filter(p => p.teamId === team.id).map(p => ({ id: p.id, name: p.name, avatarUrl: profilesMap.get(p.email)?.avatarUrl }));
      let wins = 0, losses = 0;
      allMatches.forEach(match => { if (match.matchType === 'team' && (match.team1Id === team.id || match.team2Id === team.id) && match.winnerId) { if (match.winnerId === team.id) wins++; else losses++; } });
      return { teamId: team.id, teamName: team.name, eventId: team.eventId, eventName: event?.name || 'Unknown', members, wins, losses };
    });
    const liveMatches = await enrichMatchesWithPredictions(c.env, liveMatchesUnenriched, email);
    return ok(c, { liveMatches: liveMatches.sort((a, b) => b.timestamp - a.timestamp), pastEvents: Array.from(pastEventsMap.values()).sort((a, b) => new Date(b.eventDate).getTime() - new Date(a.eventDate).getTime()), globalLeaderboard, teams: teamSummaries });
  });
  app.put('/api/participant/profile', async (c) => {
    const email = c.req.query('email');
    if (!email) return bad(c, 'Email required');
    const body = await c.req.json();
    const profileEntity = new PlayerProfileEntity(c.env, email);
    if (!(await profileEntity.exists())) return notFound(c, 'Profile not found');
    await profileEntity.patch(body);
    return ok(c, await profileEntity.getState());
  });
  app.put('/api/profiles/:email', async (c) => {
    const email = c.req.param('email');
    const profileEntity = new PlayerProfileEntity(c.env, email);
    if (!(await profileEntity.exists())) return notFound(c, 'Profile not found');
    const body = await c.req.json();
    await profileEntity.patch(body);
    return ok(c, await profileEntity.getState());
  });
  app.post('/api/participant/matches/:matchId/predict', async (c) => {
    const email = c.req.query('email');
    if (!email) return bad(c, 'Email required');
    const { matchId } = c.req.param();
    const body = await c.req.json();
    const matchEntity = new MatchEntity(c.env, matchId);
    if (!(await matchEntity.exists())) return notFound(c, 'Match not found');
    if ((await matchEntity.getState()).winnerId) return bad(c, 'Match finished');
    const predictionId = `${matchId}:${email}`;
    const predictionEntity = new PredictionEntity(c.env, predictionId);
    if (await predictionEntity.exists()) return bad(c, 'Already voted');
    const newPrediction: Prediction = { id: predictionId, matchId, participantEmail: email, predictedWinnerId: body.predictedWinnerId, timestamp: Date.now() };
    await PredictionEntity.create(c.env, newPrediction);
    return ok(c, newPrediction);
  });
  app.get('/api/participant/calendar', async (c) => {
    const email = c.req.query('email');
    if (!email) return bad(c, 'Email required');
    const calendarEntity = new UserCalendarEntity(c.env, email);
    if (!(await calendarEntity.exists())) return notFound(c, 'No calendar connected');
    return ok(c, await calendarEntity.getState());
  });
  app.post('/api/participant/calendar/connect', async (c) => {
    const email = c.req.query('email');
    if (!email) return bad(c, 'Email is required');
    const body = await c.req.json();
    const { provider, code } = calendarConnectSchema.parse(body);
    const { accessToken, refreshToken } = await exchangeCodeForTokens(provider, code);
    const encKey = c.env.ENCRYPTION_KEY || 'pp-fallback-dev-key-7x8y9z';
    const newCalendar: UserCalendar = { 
      id: email, 
      provider, 
      accessToken: encrypt(accessToken, encKey), 
      refreshToken: encrypt(refreshToken, encKey), 
      lastSynced: Date.now() 
    };
    await UserCalendarEntity.create(c.env, newCalendar);
    // Initial backfill of existing future matches
    const { items: allParticipants } = await ParticipantEntity.list(c.env);
    const participantEntriesForUser = allParticipants.filter(p => p.email === email);
    const pIds = participantEntriesForUser.map(p => p.id);
    const tIds = participantEntriesForUser.map(p => p.teamId).filter(Boolean);
    const { items: allMatches } = await MatchEntity.list(c.env);
    const futureMatches = allMatches.filter(m => !m.winnerId && (
      pIds.includes(m.participant1Id!) ||
      pIds.includes(m.participant2Id!) ||
      (m.team1Id && tIds.includes(m.team1Id)) ||
      (m.team2Id && tIds.includes(m.team2Id))
    ));
    const { items: allEvents } = await EventEntity.list(c.env);
    const eventsMap = new Map(allEvents.map(e => [e.id, e]));
    let backfilledCount = 0;
    for (const match of futureMatches) {
      const event = eventsMap.get(match.eventId);
      if (event) {
        backfilledCount += await performCalendarSync(c.env, match, event, email);
      }
    }
    return ok(c, { 
      success: true, 
      count: backfilledCount,
      message: `${backfilledCount} matchs ont été synchronisés avec votre calendrier.` 
    });
  });
  app.get('/api/participant/calendar/events/merged', async (c) => {
    const email = c.req.query('email');
    if (!email) return bad(c, 'Email required');
    const { items: syncedEvents } = await SyncedEventEntity.list(c.env);
    const userSyncedEvents = syncedEvents.filter(e => e.calendarId === email);
    const { items: allParticipants } = await ParticipantEntity.list(c.env);
    const userParticipantEntries = allParticipants.filter(p => p.email === email);
    const pIds = userParticipantEntries.map(p => p.id);
    const tIds = userParticipantEntries.map(p => p.teamId).filter(Boolean);
    const { items: allMatches } = await MatchEntity.list(c.env);
    const userMatches = allMatches.filter(m => 
      pIds.includes(m.participant1Id!) || 
      pIds.includes(m.participant2Id!) || 
      (m.team1Id && tIds.includes(m.team1Id)) || 
      (m.team2Id && tIds.includes(m.team2Id))
    );
    // Filter out internal matches that are already in external list by some logic or just merge
    // We'll mark them clearly.
    const merged = [
      ...userSyncedEvents.map(e => ({ 
        id: e.id, 
        title: e.title, 
        startTime: e.startTime, 
        provider: e.provider 
      })),
      ...userMatches.map(m => {
        // If it's already synced, the SyncedEvent will handle the visual
        // but for now, we show internal one too as 'internal'
        return { 
          id: m.id, 
          title: `Match Play Arena`, 
          startTime: m.timestamp, 
          provider: 'internal' 
        };
      })
    ];
    // Simple deduplication by start time and title prefix for demo purposes
    const uniqueMap = new Map<string, any>();
    merged.forEach(ev => {
      const key = `${ev.startTime}-${ev.title.replace('Play Arena: ', '')}`;
      if (!uniqueMap.has(key) || ev.provider !== 'internal') {
        uniqueMap.set(key, ev);
      }
    });
    return ok(c, Array.from(uniqueMap.values()));
  });
  app.get('/api/preferences', async (c) => {
    const email = c.req.query('email');
    if (!email) return bad(c, 'Email required');
    const prefEntity = new NotificationPreferenceEntity(c.env, email);
    if (!(await prefEntity.exists())) return ok(c, NotificationPreferenceEntity.initialState);
    return ok(c, await prefEntity.getState());
  });
  app.patch('/api/preferences', async (c) => {
    const email = c.req.query('email');
    if (!email) return bad(c, 'Email required');
    const body = await c.req.json();
    const prefEntity = new NotificationPreferenceEntity(c.env, email);
    if (!(await prefEntity.exists())) {
      await NotificationPreferenceEntity.create(c.env, { id: email, emailEnabled: true, pushEnabled: false, remindersForNewMatches: true, remindersBeforeMatchStart: 60, ...body });
    } else {
      await prefEntity.patch(body);
    }
    return ok(c, await prefEntity.getState());
  });
  // LIVE MATCHES
  app.get('/api/matches/live', async (c) => {
    const email = c.req.query('email');
    const { items: allMatches } = await MatchEntity.list(c.env, null, 50);
    allMatches.sort((a, b) => b.timestamp - a.timestamp);
    const recentMatches = allMatches.slice(0, 12);
    if (recentMatches.length === 0) return ok(c, []);
    const eventIds = [...new Set(recentMatches.map(m => m.eventId))];
    const matchIds = recentMatches.map(m => m.id);
    const participantsInvolvedMap = await getParticipantsInvolvedInMatches(c.env, recentMatches);
    const teamIdsInvolved = [...new Set(recentMatches.filter(m => m.matchType === 'team').flatMap(m => [m.team1Id!, m.team2Id!]))];
    const [events, teams, allScoreEvents] = await Promise.all([
      EventEntity.getMany(c.env, eventIds),
      TeamEntity.getMany(c.env, teamIdsInvolved),
      ScoreEventEntity.list(c.env).then(res => res.items.filter(se => matchIds.includes(se.matchId)))
    ]);
    const participantEmails = [...new Set(Array.from(participantsInvolvedMap.values()).map(p => p.email))];
    const profiles = await PlayerProfileEntity.getMany(c.env, participantEmails);
    const profilesMap = new Map(profiles.map(p => [p.email, p]));
    const eventsMap = new Map(events.map(e => [e.id, e]));
    const teamsMap = new Map(teams.map(t => [t.id, t]));
    const scoresByMatch = new Map<string, { p1: number, p2: number }>();
    recentMatches.forEach(m => scoresByMatch.set(m.id, { p1: 0, p2: 0 }));
    allScoreEvents.forEach(se => {
      const match = recentMatches.find(m => m.id === se.matchId);
      if (match) {
        const scores = scoresByMatch.get(match.id)!;
        if (match.matchType === 'individual') {
          if (se.participantId === match.participant1Id) scores.p1 += se.points;
          if (se.participantId === match.participant2Id) scores.p2 += se.points;
        } else {
          const participant = participantsInvolvedMap.get(se.participantId);
          if (participant?.teamId === match.team1Id) scores.p1 += se.points;
          if (participant?.teamId === match.team2Id) scores.p2 += se.points;
        }
      }
    });
    const liveMatchesUnenriched: LiveMatch[] = recentMatches.map(match => {
      const event = eventsMap.get(match.eventId);
      const scores = scoresByMatch.get(match.id) || { p1: 0, p2: 0 };
      if (match.matchType === 'individual') {
        const p1 = participantsInvolvedMap.get(match.participant1Id!), p2 = participantsInvolvedMap.get(match.participant2Id!);
        const p1Profile = p1 ? profilesMap.get(p1.email) : undefined, p2Profile = p2 ? profilesMap.get(p2.email) : undefined;
        return { ...match, eventName: event?.name || 'Inconnu', eventDate: event?.date || '', time: match.time, location: event?.location, participant1Name: p1?.name || 'Joueur 1', participant2Name: p2?.name || 'Joueur 2', participant1Score: scores.p1, participant2Score: scores.p2, participant1AvatarUrl: p1Profile?.avatarUrl, participant2AvatarUrl: p2Profile?.avatarUrl };
      } else {
        const t1 = teamsMap.get(match.team1Id!), t2 = teamsMap.get(match.team2Id!);
        return { ...match, eventName: event?.name || 'Inconnu', eventDate: event?.date || '', time: match.time, location: event?.location, team1Name: t1?.name || 'Équipe 1', team2Name: t2?.name || 'Équipe 2', participant1Score: scores.p1, participant2Score: scores.p2 };
      }
    });
    const liveMatches = await enrichMatchesWithPredictions(c.env, liveMatchesUnenriched, email);
    return ok(c, liveMatches);
  });
  app.get('/api/events', async (c) => {
    const { items } = await EventEntity.list(c.env);
    items.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    return ok(c, items);
  });
  app.post('/api/events', async (c) => {
    const body = await c.req.json();
    const parsed = eventSchema.parse(body);
    const newEvent: Event = { id: crypto.randomUUID(), ...parsed };
    const created = await EventEntity.create(c.env, newEvent);
    return ok(c, created);
  });
  app.get('/api/events/:id', async (c) => {
    const event = new EventEntity(c.env, c.req.param('id'));
    if (!(await event.exists())) return notFound(c, 'Event not found');
    return ok(c, await event.getState());
  });
  app.put('/api/events/:id', async (c) => {
    const id = c.req.param('id');
    const event = new EventEntity(c.env, id);
    if (!(await event.exists())) return notFound(c, 'Event not found');
    const body = await c.req.json();
    const parsed = eventSchema.parse(body);
    const updatedState: Event = { ...await event.getState(), ...parsed };
    await event.save(updatedState);
    return ok(c, updatedState);
  });
  app.delete('/api/events/:id', async (c) => {
    const id = c.req.param('id');
    const existed = await EventEntity.delete(c.env, id);
    return existed ? ok(c, { success: true }) : notFound(c);
  });
  app.delete('/api/events/:eventId/matches/:matchId', async (c) => {
    const { eventId, matchId } = c.req.param();
    const matchIndex = new Index<string>(c.env, `event-matches:${eventId}`);
    await matchIndex.remove(matchId);
    const existed = await MatchEntity.delete(c.env, matchId);
    return existed ? ok(c, { success: true }) : notFound(c, 'Match not found');
  });
  app.get('/api/events/:eventId/participants', async (c) => ok(c, await ParticipantEntity.getMany(c.env, await (new Index<string>(c.env, `event-participants:${c.req.param('eventId')}`)).list())));
  app.post('/api/events/:eventId/participants', async (c) => {
    const eventId = c.req.param('eventId');
    const body = await c.req.json();
    const parsed = participantSchema.parse(body);
    const newParticipant: Participant = { id: crypto.randomUUID(), ...parsed, eventId };
    await ParticipantEntity.create(c.env, newParticipant);
    await (new Index<string>(c.env, `event-participants:${eventId}`)).add(newParticipant.id);
    return ok(c, newParticipant);
  });
  app.put('/api/events/:eventId/participants/:id', async (c) => {
    const { id } = c.req.param();
    const p = new ParticipantEntity(c.env, id);
    if (!(await p.exists())) return notFound(c);
    const body = await c.req.json();
    await p.patch(body);
    return ok(c, await p.getState());
  });
  app.delete('/api/events/:eventId/participants/:id', async (c) => {
    const { eventId, id } = c.req.param();
    await (new Index<string>(c.env, `event-participants:${eventId}`)).remove(id);
    const existed = await ParticipantEntity.delete(c.env, id);
    return ok(c, { existed });
  });
  app.post('/api/events/:eventId/participants/bulk', async (c) => {
    const eventId = c.req.param('eventId');
    const { emails } = bulkAddParticipantsSchema.parse(await c.req.json());
    const { items: allParticipants } = await ParticipantEntity.list(c.env);
    const added: Participant[] = [];
    for (const email of emails) {
      const existing = allParticipants.find(p => p.email === email);
      if (existing) {
        const newP: Participant = { id: crypto.randomUUID(), email: existing.email, name: existing.name, eventId };
        await ParticipantEntity.create(c.env, newP);
        await (new Index<string>(c.env, `event-participants:${eventId}`)).add(newP.id);
        added.push(newP);
      }
    }
    return ok(c, added);
  });
  app.get('/api/events/:eventId/teams', async (c) => ok(c, await TeamEntity.getMany(c.env, await (new Index<string>(c.env, `event-teams:${c.req.param('eventId')}`)).list())));
  app.post('/api/events/:eventId/teams', async (c) => {
    const eventId = c.req.param('eventId');
    const body = await c.req.json();
    const parsed = teamSchema.parse(body);
    const newTeam: Team = { id: crypto.randomUUID(), ...parsed, eventId };
    await TeamEntity.create(c.env, newTeam);
    await (new Index<string>(c.env, `event-teams:${eventId}`)).add(newTeam.id);
    return ok(c, newTeam);
  });
  app.put('/api/events/:eventId/teams/:id', async (c) => {
    const t = new TeamEntity(c.env, c.req.param('id'));
    if (!(await t.exists())) return notFound(c);
    await t.patch(await c.req.json());
    return ok(c, await t.getState());
  });
  app.delete('/api/events/:eventId/teams/:id', async (c) => {
    const { eventId, id } = c.req.param();
    await (new Index<string>(c.env, `event-teams:${eventId}`)).remove(id);
    await TeamEntity.delete(c.env, id);
    return ok(c, { success: true });
  });
  app.get('/api/events/:eventId/score-events', async (c) => {
    const { items } = await ScoreEventEntity.list(c.env);
    const eventParticipants = await (new Index<string>(c.env, `event-participants:${c.req.param('eventId')}`)).list();
    return ok(c, items.filter(se => eventParticipants.includes(se.participantId)));
  });
  app.post('/api/events/:eventId/matches/:matchId/score-events', async (c) => {
    const { matchId } = c.req.param();
    const body = await c.req.json();
    const { participantId, points } = scoreEventSchema.parse(body);
    const newScore: ScoreEvent = { id: crypto.randomUUID(), matchId, participantId, points, timestamp: Date.now() };
    await ScoreEventEntity.create(c.env, newScore);
    return ok(c, newScore);
  });
  app.delete('/api/events/:eventId/matches/:matchId/score-events/:scoreEventId', async (c) => {
    await ScoreEventEntity.delete(c.env, c.req.param('scoreEventId'));
    return ok(c, { success: true });
  });
  app.delete('/api/events/:eventId/tournament', async (c) => {
    const eventId = c.req.param('eventId');
    const eventEntity = new EventEntity(c.env, eventId);
    if (!(await eventEntity.exists())) return notFound(c);
    const matchIndex = new Index<string>(c.env, `event-matches:${eventId}`);
    const matchIds = await matchIndex.list();
    await MatchEntity.deleteMany(c.env, matchIds);
    await matchIndex.clear();
    const scoreIndex = await ScoreEventEntity.list(c.env).then(res => res.items.filter(se => matchIds.includes(se.matchId)).map(se => se.id));
    await ScoreEventEntity.deleteMany(c.env, scoreIndex);
    await eventEntity.patch({ isTournament: false, tournamentStatus: 'setup', tournamentSize: undefined });
    return ok(c, { success: true });
  });
  app.get('/api/admin/badges', async (c) => ok(c, (await BadgeEntity.list(c.env)).items));
  app.post('/api/admin/badges', async (c) => ok(c, await BadgeEntity.create(c.env, { id: crypto.randomUUID(), ...badgeSchema.parse(await c.req.json()) })));
  app.put('/api/admin/badges/:id', async (c) => {
    const b = new BadgeEntity(c.env, c.req.param('id'));
    if (!(await b.exists())) return notFound(c);
    await b.patch(await c.req.json());
    return ok(c, await b.getState());
  });
  app.delete('/api/admin/badges/:id', async (c) => {
    await BadgeEntity.delete(c.env, c.req.param('id'));
    return ok(c, { success: true });
  });
  app.post('/api/profiles/:email/badges', async (c) => {
    const email = c.req.param('email');
    const { badgeId } = z.object({ badgeId: z.string() }).parse(await c.req.json());
    const profile = new PlayerProfileEntity(c.env, email);
    if (!(await profile.exists())) return notFound(c, 'Profile not found');
    const state = await profile.getState();
    if (state.badges.includes(badgeId)) return bad(c, 'Badge already assigned');
    await profile.patch({ badges: [...state.badges, badgeId] });
    return ok(c, { success: true });
  });
  app.get('/api/profiles/:email', async (c) => {
    const profile = new PlayerProfileEntity(c.env, c.req.param('email'));
    if (!(await profile.exists())) return notFound(c);
    const state = await profile.getState();
    return ok(c, { ...state, badges: await BadgeEntity.getMany(c.env, state.badges) });
  });
  app.post('/api/profiles/bulk', async (c) => ok(c, await PlayerProfileEntity.getMany(c.env, (await c.req.json()).emails)));
  app.get('/api/leaderboard/global', async (c) => ok(c, await computeGlobalLeaderboard(c.env)));
  app.get('/api/participants/all', async (c) => {
    const { items } = await ParticipantEntity.list(c.env);
    const map = new Map<string, string>();
    items.forEach(p => map.set(p.email, p.name));
    return ok(c, Array.from(map.entries()).map(([email, name]) => ({ email, name })).sort((a, b) => a.name.localeCompare(b.name)));
  });
  app.get('/api/events/:eventId/matches', async (c) => {
    const ids = await (new Index<string>(c.env, `event-matches:${c.req.param('eventId')}`)).list();
    const matches = await enrichMatchesWithPredictions(c.env, await MatchEntity.getMany(c.env, ids), c.req.query('email'));
    return ok(c, matches);
  });
  app.post('/api/events/:eventId/matches', async (c) => {
    const eventId = c.req.param('eventId');
    const body = await c.req.json();
    const parsed = matchSchema.parse(body);
    const event = await new EventEntity(c.env, eventId).getState();
    const newMatch: Match = { id: crypto.randomUUID(), eventId, ...parsed, timestamp: Date.now() };
    const created = await MatchEntity.create(c.env, newMatch);
    await (new Index<string>(c.env, `event-matches:${eventId}`)).add(created.id);
    await performCalendarSync(c.env, created, event);
    await sendNewMatchNotifications(c.env, created, event);
    return ok(c, created);
  });
  app.post('/api/events/:eventId/tournament/initialize', async (c) => {
    const eventId = c.req.param('eventId');
    const eventEntity = new EventEntity(c.env, eventId);
    if (!(await eventEntity.exists())) return notFound(c, 'Event not found');
    const event = await eventEntity.getState();
    const { matchType, size } = tournamentInitSchema.parse(await c.req.json());
    let items: { id: string }[] = [];
    if (matchType === 'individual') items = (await (new Index<string>(c.env, `event-participants:${eventId}`)).list()).map(id => ({ id }));
    else items = (await (new Index<string>(c.env, `event-teams:${eventId}`)).list()).map(id => ({ id }));
    if (items.length < size / 2) return bad(c, 'Pas assez de participants');
    const shuffled = shuffleArray(items);
    const eventIndex = new Index<string>(c.env, `event-matches:${eventId}`);
    for (let i = 0; i < size / 2; i++) {
      const matchPayload: Partial<Match> = { eventId, matchType, round: 0, position: i, timestamp: Date.now(), time: event.time || "12:00" };
      if (matchType === 'individual') { matchPayload.participant1Id = shuffled[i * 2]?.id; matchPayload.participant2Id = shuffled[i * 2 + 1]?.id; }
      else { matchPayload.team1Id = shuffled[i * 2]?.id; matchPayload.team2Id = shuffled[i * 2 + 1]?.id; }
      const created = await createMatchInDB(c.env, matchPayload);
      await eventIndex.add(created.id);
      await performCalendarSync(c.env, created, event);
      await sendNewMatchNotifications(c.env, created, event);
    }
    await eventEntity.patch({ isTournament: true, tournamentStatus: 'active', tournamentSize: size });
    return ok(c, { success: true });
  });
  app.put('/api/events/:eventId/matches/:matchId', async (c) => {
    const { matchId } = c.req.param();
    const matchEntity = new MatchEntity(c.env, matchId);
    if (!(await matchEntity.exists())) return notFound(c, 'Match not found');
    const body = await c.req.json();
    const currentState = await matchEntity.getState();
    const wasWinnerDeclared = !currentState.winnerId && body.winnerId;
    const updatedState: Match = { ...currentState, ...body };
    await matchEntity.save(updatedState);
    const event = await new EventEntity(c.env, currentState.eventId).getState();
    if (wasWinnerDeclared) {
      await handleMatchWinnerGamification(c.env, updatedState, body.winnerId);
    }
    if (event.isTournament && currentState.round !== undefined && currentState.position !== undefined && updatedState.winnerId) {
      const nextRound = currentState.round + 1, nextPos = Math.floor(currentState.position / 2), isFirst = currentState.position % 2 === 0;
      const eventIndex = new Index<string>(c.env, `event-matches:${currentState.eventId}`);
      const allMatches = await MatchEntity.getMany(c.env, await eventIndex.list());
      let nextMatch = allMatches.find(m => m.round === nextRound && m.position === nextPos);
      if (!nextMatch) {
        const nextPayload: Partial<Match> = { eventId: currentState.eventId, matchType: currentState.matchType, round: nextRound, position: nextPos, timestamp: Date.now() + 86400000, time: currentState.time };
        if (currentState.matchType === 'individual') { if (isFirst) nextPayload.participant1Id = updatedState.winnerId; else nextPayload.participant2Id = updatedState.winnerId; }
        else { if (isFirst) nextPayload.team1Id = updatedState.winnerId; else nextPayload.team2Id = updatedState.winnerId; }
        const created = await createMatchInDB(c.env, nextPayload);
        await eventIndex.add(created.id);
        await performCalendarSync(c.env, created, event);
      } else {
        const patch: Partial<Match> = {};
        if (currentState.matchType === 'individual') { if (isFirst) patch.participant1Id = updatedState.winnerId; else patch.participant2Id = updatedState.winnerId; }
        else { if (isFirst) patch.team1Id = updatedState.winnerId; else patch.team2Id = updatedState.winnerId; }
        await new MatchEntity(c.env, nextMatch.id).patch(patch);
        const refreshed = await new MatchEntity(c.env, nextMatch.id).getState();
        await performCalendarSync(c.env, refreshed, event);
      }
    }
    return ok(c, updatedState);
  });
}