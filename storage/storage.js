import AsyncStorage from '@react-native-async-storage/async-storage';

const USERS_KEY = '@users';
const SESSION_KEY = '@session';

// ---------- USER MANAGEMENT ----------

export const registerUser = async (name, password) => {
  const existing = await AsyncStorage.getItem(USERS_KEY);
  const users = existing ? JSON.parse(existing) : [];

  // prevent duplicate usernames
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

const getUserEntriesKey = async () => {
  const username = await getUserName();
  return `@entries_${username}`;
};

export const saveEntry = async (entry) => {
  const key = await getUserEntriesKey();
  const existing = await getEntries();
  const updated = [...existing, entry];
  await AsyncStorage.setItem(key, JSON.stringify(updated));
};

export const getEntries = async () => {
  const key = await getUserEntriesKey();
  const data = await AsyncStorage.getItem(key);
  return data ? JSON.parse(data) : [];
};
