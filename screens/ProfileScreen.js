import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Switch,
  Alert,
  Share,
  ScrollView,
  Pressable,
  Modal,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Notifications from 'expo-notifications';
import {
  getUserName,
  logoutUser,
  getEntries,
  getReminderSettings,
  getUserProfile,
  updateUserProfile,
  getJournalEntries,
  getCoachConversation,
  clearAllUserData,
  clearCoachConversation,
  setOnboardingCompleted,
  getThemeScheme,
  setThemeScheme,
} from '../storage/storage';
import { applyColorScheme } from '../theme/tokens';
import { colors, radius, spacing, type } from '../theme/tokens';
import Button from '../components/ui/Button';
import Section from '../components/ui/Section';
import StatTile from '../components/ui/StatTile';
import {
  disableDailyReminder,
  isValidReminderTime,
  saveReminderTimePreference,
  scheduleDailyReminder,
} from '../services/reminders';

function calculateStreak(entries) {
  if (!entries.length) return 0;
  const days = new Set(
    entries.map((e) => new Date(e.createdAt).toDateString())
  );
  let streak = 0;
  const cursor = new Date();
  while (days.has(cursor.toDateString())) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

const csvEscape = (v) => {
  const s = String(v ?? '');
  if (s.includes(',') || s.includes('"') || s.includes('\n')) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
};

export default function ProfileScreen({ navigation }) {
  const [name, setName] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [entries, setEntries] = useState([]);
  const [reminderEnabled, setReminderEnabled] = useState(false);
  const [reminderTime, setReminderTime] = useState('20:00');
  const [busy, setBusy] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  const isWeb = Platform.OS === 'web';

  const load = async () => {
    const userName = (await getUserName()) || '';
    setName(userName);
    setEntries(await getEntries());
    const profile = await getUserProfile();
    setDisplayName(profile.displayName || userName);
    const reminder = await getReminderSettings();
    setReminderEnabled(!!reminder.enabled);
    setReminderTime(reminder.time || '20:00');
    const scheme = await getThemeScheme();
    setDarkMode(scheme === 'dark');
  };

  // Dark mode requires a full reload of the JS bundle because every screen's
  // StyleSheet.create captured `colors` at module-load time. We persist the
  // choice, apply it to the live palette (so the flash during reload looks
  // right), then reload. On web that's window.location.reload(). On native
  // in dev we use DevSettings.reload(); in a production build that falls
  // through to a friendly "please restart the app" message.
  const handleToggleDarkMode = async (value) => {
    setBusy(true);
    try {
      const next = value ? 'dark' : 'light';
      await setThemeScheme(next);
      applyColorScheme(next);
      setDarkMode(value);
      if (Platform.OS === 'web') {
        if (typeof window !== 'undefined') window.location.reload();
        return;
      }
      try {
        const { DevSettings } = require('react-native');
        if (DevSettings && typeof DevSettings.reload === 'function') {
          DevSettings.reload();
          return;
        }
      } catch {
        /* DevSettings not available in production builds */
      }
      Alert.alert(
        'Restart required',
        'Close and reopen the app to finish switching themes.'
      );
    } catch (e) {
      Alert.alert('Theme error', e.message || 'Could not change theme.');
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    const unsub = navigation.addListener('focus', load);
    return unsub;
  }, [navigation]);

  const stats = useMemo(() => {
    const count = entries.length;
    const avgStress =
      count > 0
        ? (entries.reduce((s, e) => s + e.stress, 0) / count).toFixed(1)
        : '0.0';
    const moodCounts = {};
    entries.forEach((e) => {
      moodCounts[e.mood] = (moodCounts[e.mood] || 0) + 1;
    });
    const topMood =
      Object.keys(moodCounts).sort(
        (a, b) => moodCounts[b] - moodCounts[a]
      )[0] || '—';
    return { count, avgStress, topMood, streak: calculateStreak(entries) };
  }, [entries]);

  const handleSaveProfile = async () => {
    await updateUserProfile({ displayName: displayName.trim() });
    Alert.alert('Saved', 'Your profile has been updated.');
  };

  const handleToggleReminder = async (value) => {
    setBusy(true);
    try {
      if (value) {
        await scheduleDailyReminder(reminderTime);
        setReminderEnabled(true);
      } else {
        await disableDailyReminder();
        setReminderEnabled(false);
      }
    } catch (e) {
      Alert.alert('Reminder error', e.message);
    } finally {
      setBusy(false);
    }
  };

  const handleSaveReminderTime = async () => {
    if (!isValidReminderTime(reminderTime)) {
      Alert.alert('Invalid time', 'Use HH:MM in 24-hour format.');
      return;
    }
    setBusy(true);
    try {
      if (reminderEnabled) await scheduleDailyReminder(reminderTime);
      else await saveReminderTimePreference(reminderTime);
      Alert.alert('Saved', 'Reminder settings updated.');
    } catch (e) {
      Alert.alert('Reminder error', e.message);
    } finally {
      setBusy(false);
    }
  };

  const handleExportCsv = async () => {
    if (!entries.length) {
      Alert.alert('No data', 'Log at least one check-in first.');
      return;
    }
    const header = [
      'date', 'time', 'mood', 'primary_feeling', 'custom_feeling',
      'feeling_intensity', 'stress', 'stress_tag', 'stress_trend',
      'energy', 'energy_tag', 'energy_trend', 'sleep_quality',
      'sleep_tag', 'sleep_trend', 'impact_level', 'context_tags',
      'crisis_flag', 'sleep_hours', 'steps', 'water_intake', 'notes',
    ];
    const rows = entries.map((e) => [
      e.date, e.time, e.mood, e.primaryFeeling, e.customFeeling,
      e.feelingIntensity, e.stress, e.stressTag, e.stressTrend,
      e.energy, e.energyTag, e.energyTrend, e.sleepQuality,
      e.sleepTag, e.sleepTrend, e.impactLevel,
      (e.contextTags || []).join('|'),
      e.crisisFlag ? 'yes' : 'no',
      e.sleepHours, e.steps, e.waterIntake, e.notes,
    ]);
    const csv = [header, ...rows]
      .map((row) => row.map(csvEscape).join(','))
      .join('\n');
    await Share.share({
      title: 'Health Compass CSV export',
      message: csv,
    });
  };

  // Full, portable JSON bundle of everything the app stores for this user:
  // check-ins, journal, and coach conversation. This is the "export my data"
  // option promised by the proposal's Profile & Settings section.
  const handleExportJson = async () => {
    try {
      const journal = await getJournalEntries();
      const coach = await getCoachConversation();
      const payload = {
        app: 'Health Compass',
        exportedAt: new Date().toISOString(),
        user: { name, displayName },
        counts: {
          checkIns: entries.length,
          journalEntries: journal.length,
          coachMessages: coach.length,
        },
        checkIns: entries,
        journal,
        coachConversation: coach,
      };
      await Share.share({
        title: 'Health Compass data export',
        message: JSON.stringify(payload, null, 2),
      });
    } catch (e) {
      Alert.alert('Export failed', e.message || 'Please try again.');
    }
  };

  // Fires a one-off notification ~3 seconds out so the user can confirm that
  // OS-level permissions are granted and the app can actually notify them.
  const handleTestReminder = async () => {
    if (isWeb) {
      Alert.alert(
        'Not available on web',
        'Scheduled notifications require a physical device or simulator. Open the app on your phone to test.'
      );
      return;
    }
    try {
      const permission = await Notifications.requestPermissionsAsync();
      if (permission.status !== 'granted') {
        Alert.alert(
          'Permission needed',
          'Enable notifications in system settings to receive reminders.'
        );
        return;
      }
      await Notifications.scheduleNotificationAsync({
        content: {
          title: 'Health Compass',
          body: "Test reminder — you're all set.",
          sound: true,
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
          seconds: 3,
        },
      });
      Alert.alert('Test sent', 'A notification will appear in ~3 seconds.');
    } catch (e) {
      Alert.alert('Test failed', e.message || 'Could not schedule a test.');
    }
  };

  const handleConfirmDeleteAll = async () => {
    setBusy(true);
    try {
      await disableDailyReminder().catch(() => {});
      await clearCoachConversation().catch(() => {});
      await clearAllUserData();
      setShowDeleteConfirm(false);
      setEntries([]);
      setDisplayName(name);
      setReminderEnabled(false);
      Alert.alert(
        'Data cleared',
        'All your tracked data on this device has been removed.'
      );
    } catch (e) {
      Alert.alert('Delete failed', e.message || 'Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const initial = (displayName || name || '?').charAt(0).toUpperCase();

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initial}</Text>
          </View>
          <Text style={styles.name}>{displayName || name || 'Guest'}</Text>
          <Text style={styles.role}>Wellness Explorer</Text>
        </View>

        <View style={styles.statsRow}>
          <StatTile
            value={stats.streak}
            label="Day streak"
            accent
            style={styles.statFlex}
          />
          <StatTile
            value={stats.count}
            label="Entries"
            style={[styles.statFlex, { marginLeft: spacing.md }]}
          />
        </View>
        <View style={[styles.statsRow, { marginTop: spacing.md }]}>
          <StatTile
            value={stats.avgStress}
            label="Avg stress"
            style={styles.statFlex}
          />
          <StatTile
            value={stats.topMood}
            label="Top mood"
            style={[styles.statFlex, { marginLeft: spacing.md }]}
          />
        </View>

        <Section title="Profile">
          <View style={styles.settingsCard}>
            <Text style={styles.inputLabel}>Display name</Text>
            <TextInput
              value={displayName}
              onChangeText={setDisplayName}
              style={styles.input}
              placeholder="Your display name"
              placeholderTextColor={colors.textMuted}
            />
            <Button
              title="Save profile"
              onPress={handleSaveProfile}
              variant="outline"
              style={{ marginTop: spacing.md }}
            />
          </View>
        </Section>

        <Section title="Appearance">
          <View style={styles.settingsCard}>
            <View style={styles.toggleRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.toggleTitle}>Dark mode</Text>
                <Text style={styles.toggleSub}>
                  Easier on the eyes at night. The app briefly reloads so every
                  screen picks up the new palette.
                </Text>
              </View>
              <Switch
                value={darkMode}
                onValueChange={handleToggleDarkMode}
                disabled={busy}
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor="#FFFFFF"
                ios_backgroundColor={colors.border}
              />
            </View>
          </View>
        </Section>

        <Section title="Daily reminder">
          <View style={styles.settingsCard}>
            <View style={styles.toggleRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.toggleTitle}>Enable reminder</Text>
                <Text style={styles.toggleSub}>
                  We'll nudge you at your preferred time.
                </Text>
              </View>
              <Switch
                value={reminderEnabled}
                onValueChange={handleToggleReminder}
                disabled={busy || isWeb}
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor="#FFFFFF"
                ios_backgroundColor={colors.border}
              />
            </View>

            {isWeb && (
              <View style={styles.infoBanner}>
                <Ionicons
                  name="information-circle-outline"
                  size={16}
                  color={colors.textSecondary}
                />
                <Text style={styles.infoBannerText}>
                  Scheduled reminders only work on iOS / Android. Open the app
                  on your phone to receive them.
                </Text>
              </View>
            )}

            <View style={styles.separator} />

            <Text style={styles.inputLabel}>Reminder time (HH:MM)</Text>
            <TextInput
              value={reminderTime}
              onChangeText={setReminderTime}
              style={styles.input}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="numbers-and-punctuation"
              placeholder="20:00"
              placeholderTextColor={colors.textMuted}
              maxLength={5}
              editable={!isWeb}
            />
            <View style={styles.inlineActions}>
              <Button
                title={busy ? 'Saving...' : 'Save time'}
                onPress={handleSaveReminderTime}
                disabled={busy || isWeb}
                variant="outline"
                fullWidth={false}
                style={{ flex: 1 }}
              />
              <Button
                title="Test"
                onPress={handleTestReminder}
                disabled={busy}
                variant="text"
                fullWidth={false}
              />
            </View>
          </View>
        </Section>

        <Section title="Your data">
          <Pressable onPress={handleExportCsv} style={styles.actionRow}>
            <View style={styles.actionIcon}>
              <Ionicons name="download-outline" size={20} color={colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.actionTitle}>Export check-ins (CSV)</Text>
              <Text style={styles.actionSub}>
                Spreadsheet-friendly export of your check-in history.
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
          </Pressable>

          <Pressable onPress={handleExportJson} style={styles.actionRow}>
            <View style={styles.actionIcon}>
              <Ionicons name="albums-outline" size={20} color={colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.actionTitle}>Export everything (JSON)</Text>
              <Text style={styles.actionSub}>
                Complete bundle: check-ins, journal, and coach history.
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
          </Pressable>

          <Pressable
            onPress={async () => {
              // Reset the flag and send the user back through the welcome
              // tour. `replace` keeps the back stack tidy so there's no way
              // to swipe back into Profile mid-tour.
              await setOnboardingCompleted(false);
              navigation.replace('Onboarding');
            }}
            style={styles.actionRow}
          >
            <View style={styles.actionIcon}>
              <Ionicons name="sparkles-outline" size={20} color={colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.actionTitle}>Replay welcome tour</Text>
              <Text style={styles.actionSub}>
                See the quick intro to Health Compass again.
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
          </Pressable>

          <Pressable
            onPress={async () => {
              await logoutUser();
              navigation.replace('Login');
            }}
            style={[styles.actionRow, { borderBottomWidth: 0 }]}
          >
            <View style={[styles.actionIcon, { backgroundColor: colors.dangerSoft }]}>
              <Ionicons name="log-out-outline" size={20} color={colors.danger} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.actionTitle, { color: colors.danger }]}>
                Sign out
              </Text>
              <Text style={styles.actionSub}>Return to the sign-in screen.</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
          </Pressable>
        </Section>

        <Section title="Privacy">
          <View style={styles.privacyCard}>
            <View style={styles.privacyHead}>
              <Ionicons
                name="shield-checkmark-outline"
                size={18}
                color={colors.success}
              />
              <Text style={styles.privacyTitle}>Local-only by design</Text>
            </View>
            <Text style={styles.privacyBody}>
              Your check-ins, journal entries, and coach conversations are
              stored on this device only. Nothing is sent to a server except
              the messages you send to the AI coach, which go directly to the
              Claude API to generate a reply. We don't collect analytics or
              share your data with third parties.
            </Text>
          </View>

          <Pressable
            onPress={() => setShowDeleteConfirm(true)}
            style={[styles.actionRow, { borderBottomWidth: 0, marginTop: spacing.sm }]}
          >
            <View style={[styles.actionIcon, { backgroundColor: colors.dangerSoft }]}>
              <Ionicons name="trash-outline" size={20} color={colors.danger} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.actionTitle, { color: colors.danger }]}>
                Delete all my data
              </Text>
              <Text style={styles.actionSub}>
                Wipes check-ins, journal, and coach history from this device.
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
          </Pressable>
        </Section>
      </ScrollView>

      <Modal
        transparent
        visible={showDeleteConfirm}
        animationType="fade"
        onRequestClose={() => setShowDeleteConfirm(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Delete all your data?</Text>
            <Text style={styles.modalText}>
              This permanently removes every check-in, journal entry, and
              coach message on this device. Your account itself is kept so you
              can still sign in, but your tracked history will be gone. This
              cannot be undone.
            </Text>
            <View style={styles.modalActions}>
              <Pressable
                onPress={() => setShowDeleteConfirm(false)}
                style={[styles.modalBtn, styles.modalBtnGhost]}
                disabled={busy}
              >
                <Text style={styles.modalBtnGhostText}>Cancel</Text>
              </Pressable>
              <Pressable
                onPress={handleConfirmDeleteAll}
                style={[styles.modalBtn, styles.modalBtnDanger, busy && { opacity: 0.6 }]}
                disabled={busy}
              >
                <Text style={styles.modalBtnDangerText}>
                  {busy ? 'Deleting…' : 'Delete everything'}
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  content: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xl,
    paddingBottom: spacing.xxxl,
  },
  header: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  avatar: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 36,
    fontWeight: '700',
  },
  name: {
    fontSize: type.heading,
    fontWeight: '700',
    color: colors.text,
  },
  role: {
    marginTop: 2,
    fontSize: type.bodySmall,
    color: colors.textSecondary,
  },
  statsRow: { flexDirection: 'row' },
  statFlex: { flex: 1 },
  settingsCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
  },
  inputLabel: {
    fontSize: type.label,
    color: colors.textSecondary,
    fontWeight: '500',
    marginBottom: spacing.sm,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    fontSize: type.body,
    color: colors.text,
    backgroundColor: colors.background,
  },
  toggleRow: { flexDirection: 'row', alignItems: 'center' },
  toggleTitle: {
    fontSize: type.body,
    color: colors.text,
    fontWeight: '600',
  },
  toggleSub: {
    marginTop: 2,
    fontSize: type.bodySmall,
    color: colors.textSecondary,
  },
  separator: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.lg,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  actionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  actionTitle: {
    fontSize: type.body,
    color: colors.text,
    fontWeight: '600',
  },
  actionSub: {
    marginTop: 2,
    fontSize: type.bodySmall,
    color: colors.textSecondary,
  },
  infoBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    marginTop: spacing.md,
    padding: spacing.md,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
  },
  infoBannerText: {
    flex: 1,
    fontSize: type.caption,
    color: colors.textSecondary,
    lineHeight: 16,
  },
  inlineActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  privacyCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
  },
  privacyHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  privacyTitle: {
    fontSize: type.body,
    fontWeight: '700',
    color: colors.text,
  },
  privacyBody: {
    fontSize: type.bodySmall,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.lg,
  },
  modalCard: {
    width: '100%',
    maxWidth: 440,
    backgroundColor: colors.background,
    borderRadius: radius.lg,
    padding: spacing.xl,
  },
  modalTitle: {
    fontSize: type.heading,
    fontWeight: '700',
    color: colors.text,
  },
  modalText: {
    marginTop: spacing.sm,
    fontSize: type.body,
    color: colors.textSecondary,
    lineHeight: 21,
  },
  modalActions: {
    marginTop: spacing.xl,
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: spacing.sm,
  },
  modalBtn: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
  },
  modalBtnGhost: {
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  modalBtnGhostText: {
    color: colors.text,
    fontSize: type.bodySmall,
    fontWeight: '600',
  },
  modalBtnDanger: {
    backgroundColor: colors.danger,
  },
  modalBtnDangerText: {
    color: '#fff',
    fontSize: type.bodySmall,
    fontWeight: '700',
  },
});
