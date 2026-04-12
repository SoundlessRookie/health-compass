import AsyncStorage from '@react-native-async-storage/async-storage';
import { auth, db } from '../firebaseConfig';
import { signOut } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
} from 'firebase/firestore';

const REMINDER_KEY = '@reminder_settings';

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

const uid = () => auth.currentUser?.uid;
const entriesCol = () => collection(db, 'users', uid(), 'entries');
const journalCol = () => collection(db, 'users', uid(), 'journal');
const profileDoc = () => doc(db, 'users', uid(), 'profile', 'data');

// ---------- USER MANAGEMENT ----------

export const logoutUser = () => signOut(auth);

export const getUserName = () => auth.currentUser?.email ?? null;

// ---------- MIGRATION ----------
// Runs once per user: moves any existing AsyncStorage data into Firestore,
// then clears the local keys so it never runs again.

export const migrateLocalDataToFirestore = async () => {
  const currentUid = uid();
  if (!currentUid) return;

  const migrationKey = `@migrated_${currentUid}`;
  const alreadyMigrated = await AsyncStorage.getItem(migrationKey);
  if (alreadyMigrated) return;

  const entriesKey = `@entries_${currentUid}`;
  const profileKey = `@profile_${currentUid}`;
  const journalKey = `@journal_${currentUid}`;

  const [rawEntries, rawProfile, rawJournal] = await Promise.all([
    AsyncStorage.getItem(entriesKey),
    AsyncStorage.getItem(profileKey),
    AsyncStorage.getItem(journalKey),
  ]);

  const writes = [];

  if (rawEntries) {
    const entries = JSON.parse(rawEntries).map(ensureEntryShape);
    for (const entry of entries) {
      writes.push(setDoc(doc(entriesCol(), entry.id), entry));
    }
  }

  if (rawProfile) {
    writes.push(setDoc(profileDoc(), JSON.parse(rawProfile), { merge: true }));
  }

  if (rawJournal) {
    const journal = JSON.parse(rawJournal);
    for (const entry of journal) {
      writes.push(setDoc(doc(journalCol(), entry.dateKey), entry));
    }
  }

  await Promise.all(writes);

  await Promise.all([
    AsyncStorage.removeItem(entriesKey),
    AsyncStorage.removeItem(profileKey),
    AsyncStorage.removeItem(journalKey),
    AsyncStorage.setItem(migrationKey, 'true'),
  ]);
};

// ---------- USER-SPECIFIC ENTRIES ----------

export const saveEntry = async (entry) => {
  const shaped = ensureEntryShape(entry);
  await setDoc(doc(entriesCol(), shaped.id), shaped);
};

export const getEntries = async () => {
  const snapshot = await getDocs(entriesCol());
  return snapshot.docs.map((d) => ensureEntryShape(d.data()));
};

export const deleteEntryById = async (id) => {
  await deleteDoc(doc(entriesCol(), id));
};

export const updateEntryById = async (id, changes) => {
  const ref = doc(entriesCol(), id);
  const snapshot = await getDoc(ref);
  const updated = ensureEntryShape({ ...snapshot.data(), ...changes });
  await setDoc(ref, updated);
};

// ---------- PROFILE / PREFERENCES ----------

export const getUserProfile = async () => {
  const snapshot = await getDoc(profileDoc());
  if (!snapshot.exists()) return { displayName: '' };
  return snapshot.data();
};

export const updateUserProfile = async (changes) => {
  await setDoc(profileDoc(), changes, { merge: true });
};

// ---------- JOURNAL ----------

export const getJournalEntries = async () => {
  const snapshot = await getDocs(journalCol());
  const entries = snapshot.docs.map((d) => d.data());
  return entries.sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );
};

export const saveJournalEntry = async (content) => {
  const now = new Date();
  const dateKey = now.toISOString().slice(0, 10);
  await setDoc(doc(journalCol(), dateKey), {
    id: `${dateKey}-${Math.random().toString(36).slice(2, 8)}`,
    dateKey,
    content: content.trim(),
    updatedAt: now.toISOString(),
  });
};

// ---------- REMINDERS ----------
// Reminder settings remain in AsyncStorage — they hold a device-local
// notification ID and do not need to sync across devices.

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
