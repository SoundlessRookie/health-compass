import AsyncStorage from '@react-native-async-storage/async-storage';

const USERS_KEY = '@users';
const SESSION_KEY = '@session';
const REMINDER_KEY = '@reminder_settings';
const THEME_KEY = '@theme_scheme';

const ensureEntryShape = (entry) => {
  const createdAt = entry.createdAt || new Date().toISOString();
  const parsedDate = new Date(createdAt);
  const primaryFeeling = entry.primaryFeeling || '';
  const customFeeling = entry.customFeeling || '';
  const fallbackMood = entry.mood || primaryFeeling || customFeeling || '';

  return {
    id: entry.id || `${createdAt}-${Math.random().toString(36).slice(2, 8)}`,
    mood: fallbackMood,
    primaryFeeling,
    customFeeling,
    feelingIntensity: Number(entry.feelingIntensity || 0),
    stress: Number(entry.stress || 0),
    // ##Functional requirement 4: include energy and sleep quality in daily check-in.
    energy: Number(entry.energy || 0),
    sleepQuality: Number(entry.sleepQuality || 0),
    stressTag: entry.stressTag || '',
    energyTag: entry.energyTag || '',
    sleepTag: entry.sleepTag || '',
    stressTrend: entry.stressTrend || '',
    energyTrend: entry.energyTrend || '',
    sleepTrend: entry.sleepTrend || '',
    impactLevel: Number(entry.impactLevel || 0),
    contextTags: Array.isArray(entry.contextTags) ? entry.contextTags : [],
    crisisFlag: !!entry.crisisFlag,
    // ##Functional requirement 9: support manual physical metric entry.
    sleepHours: Number(entry.sleepHours || 0),
    steps: Number(entry.steps || 0),
    waterIntake: Number(entry.waterIntake || 0),
    notes: entry.notes || '',
    createdAt,
    updatedAt: entry.updatedAt || null,
    date: entry.date || parsedDate.toLocaleDateString(),
    time:
      entry.time ||
      parsedDate.toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      }),
  };
};

const getUserEntriesKey = async () => {
  const username = await getUserName();
  return `@entries_${username}`;
};

const getUserProfileKey = async () => {
  const username = await getUserName();
  return `@profile_${username}`;
};

const getUserJournalKey = async () => {
  const username = await getUserName();
  return `@journal_${username}`;
};

const getUserCoachKey = async () => {
  const username = await getUserName();
  return `@coach_${username}`;
};

const getUserWeekReviewKey = async () => {
  const username = await getUserName();
  return `@week_review_${username}`;
};

const getUserOnboardingKey = async () => {
  const username = await getUserName();
  return `@onboarded_${username}`;
};

// ---------- USER MANAGEMENT ----------

export const registerUser = async (name, password) => {
  const existing = await AsyncStorage.getItem(USERS_KEY);
  const users = existing ? JSON.parse(existing) : [];

  if (users.find((u) => u.name === name)) {
    return false;
  }

  users.push({ name, password });
  await AsyncStorage.setItem(USERS_KEY, JSON.stringify(users));

  return true;
};

export const loginUser = async (name, password) => {
  const existing = await AsyncStorage.getItem(USERS_KEY);
  if (!existing) return false;

  const users = JSON.parse(existing);

  const found = users.find(
    (u) => u.name === name && u.password === password
  );

  if (found) {
    await AsyncStorage.setItem(SESSION_KEY, name);
    return true;
  }

  return false;
};

export const isLoggedIn = async () => {
  const session = await AsyncStorage.getItem(SESSION_KEY);
  return session !== null;
};

export const logoutUser = async () => {
  await AsyncStorage.removeItem(SESSION_KEY);
};

export const getUserName = async () => {
  return await AsyncStorage.getItem(SESSION_KEY);
};

// ---------- USER-SPECIFIC ENTRIES ----------

export const saveEntry = async (entry) => {
  const key = await getUserEntriesKey();
  const existing = await getEntries();
  const updated = [...existing, ensureEntryShape(entry)];
  await AsyncStorage.setItem(key, JSON.stringify(updated));
};

export const getEntries = async () => {
  const key = await getUserEntriesKey();
  const data = await AsyncStorage.getItem(key);
  if (!data) return [];
  return JSON.parse(data).map(ensureEntryShape);
};

export const deleteEntryById = async (id) => {
  const key = await getUserEntriesKey();
  const entries = await getEntries();
  const filtered = entries.filter((entry) => entry.id !== id);
  await AsyncStorage.setItem(key, JSON.stringify(filtered));
};

export const updateEntryById = async (id, changes) => {
  const key = await getUserEntriesKey();
  const entries = await getEntries();
  const updated = entries.map((entry) =>
    entry.id === id ? ensureEntryShape({ ...entry, ...changes }) : entry
  );
  await AsyncStorage.setItem(key, JSON.stringify(updated));
};

// ---------- PROFILE / PREFERENCES ----------

export const getUserProfile = async () => {
  const key = await getUserProfileKey();
  const raw = await AsyncStorage.getItem(key);
  if (!raw) return { displayName: '' };
  return JSON.parse(raw);
};

export const updateUserProfile = async (changes) => {
  const key = await getUserProfileKey();
  const existing = await getUserProfile();
  await AsyncStorage.setItem(
    key,
    JSON.stringify({ ...existing, ...changes })
  );
};

// ---------- JOURNAL ----------

export const getJournalEntries = async () => {
  const key = await getUserJournalKey();
  const raw = await AsyncStorage.getItem(key);
  if (!raw) return [];
  return JSON.parse(raw);
};

export const saveJournalEntry = async (content) => {
  const key = await getUserJournalKey();
  const existing = await getJournalEntries();
  const now = new Date();
  const dateKey = now.toISOString().slice(0, 10);

  const next = existing.filter((entry) => entry.dateKey !== dateKey);
  next.push({
    id: `${dateKey}-${Math.random().toString(36).slice(2, 8)}`,
    dateKey,
    content: content.trim(),
    updatedAt: now.toISOString(),
  });

  next.sort((a, b) =>
    new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );

  await AsyncStorage.setItem(key, JSON.stringify(next));
};

// ---------- COACH CONVERSATION ----------
// Persists the most recent AI-coach chat so users can pick up where they left off.
// Capped to keep AsyncStorage small and Claude context windows reasonable.

const COACH_HISTORY_CAP = 50;

export const getCoachConversation = async () => {
  const key = await getUserCoachKey();
  const raw = await AsyncStorage.getItem(key);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export const saveCoachConversation = async (messages) => {
  const key = await getUserCoachKey();
  const clean = (Array.isArray(messages) ? messages : [])
    .filter((m) => m && !m.error && (m.role === 'user' || m.role === 'assistant'))
    .slice(-COACH_HISTORY_CAP)
    .map((m) => ({ role: m.role, content: String(m.content || '') }));
  await AsyncStorage.setItem(key, JSON.stringify(clean));
};

export const clearCoachConversation = async () => {
  const key = await getUserCoachKey();
  await AsyncStorage.removeItem(key);
};

// ---------- WEEK IN REVIEW CACHE ----------
// Caches the most recent Claude-generated week-in-review so the dashboard
// can render it instantly on load instead of burning an API call every time.
// Stored as { bullets, raw, generatedAt } — no TTL, user refreshes manually.

export const getWeekReviewCache = async () => {
  const key = await getUserWeekReviewKey();
  const raw = await AsyncStorage.getItem(key);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
};

export const saveWeekReviewCache = async (review) => {
  const key = await getUserWeekReviewKey();
  await AsyncStorage.setItem(key, JSON.stringify(review));
};

export const clearWeekReviewCache = async () => {
  const key = await getUserWeekReviewKey();
  await AsyncStorage.removeItem(key);
};

// ---------- ONBOARDING FLAG ----------
// Per-user one-time flag so each account sees the welcome tour exactly once.
// Users can replay it from Profile → "Replay welcome tour".

export const hasCompletedOnboarding = async () => {
  const key = await getUserOnboardingKey();
  const raw = await AsyncStorage.getItem(key);
  return raw === 'true';
};

export const setOnboardingCompleted = async (completed = true) => {
  const key = await getUserOnboardingKey();
  if (completed) {
    await AsyncStorage.setItem(key, 'true');
  } else {
    await AsyncStorage.removeItem(key);
  }
};

// ---------- BULK DATA CONTROLS ----------
// Removes ALL data for the currently signed-in user: check-ins, journal,
// coach conversation, and profile. Does not delete the account itself.
// Account + password removal is handled separately so that signing back in
// still works if the user only meant to wipe their tracked data.

export const clearAllUserData = async () => {
  const entriesKey = await getUserEntriesKey();
  const journalKey = await getUserJournalKey();
  const coachKey = await getUserCoachKey();
  const profileKey = await getUserProfileKey();
  const weekReviewKey = await getUserWeekReviewKey();
  await AsyncStorage.multiRemove([
    entriesKey,
    journalKey,
    coachKey,
    profileKey,
    weekReviewKey,
  ]);
};

// ---------- REMINDERS ----------

export const getReminderSettings = async () => {
  const raw = await AsyncStorage.getItem(REMINDER_KEY);
  if (!raw) {
    return { enabled: false, time: '20:00', notificationId: null };
  }
  return JSON.parse(raw);
};

export const setReminderSettings = async (settings) => {
  await AsyncStorage.setItem(REMINDER_KEY, JSON.stringify(settings));
};

// ---------- THEME ----------
// Device-wide (not per-user) so the whole device runs the same look. Valid
// values: 'light' | 'dark'. Defaults to 'light' when unset.

export const getThemeScheme = async () => {
  const raw = await AsyncStorage.getItem(THEME_KEY);
  return raw === 'dark' ? 'dark' : 'light';
};

export const setThemeScheme = async (scheme) => {
  const value = scheme === 'dark' ? 'dark' : 'light';
  await AsyncStorage.setItem(THEME_KEY, value);
};
