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
  Platform,
} from 'react-native';
import {
  getUserName,
  logoutUser,
  getEntries,
  getReminderSettings,
  getUserProfile,
  updateUserProfile,
} from '../storage/storage';
import {
  colors,
  radius,
  spacing,
  type,
} from '../theme/tokens';
import Card from '../components/ui/Card';
import { useBanner } from '../context/BannerContext';
import PrimaryButton from '../components/ui/PrimaryButton';
import {
  disableDailyReminder,
  isValidReminderTime,
  saveReminderTimePreference,
  scheduleDailyReminder,
} from '../services/reminders';

function calculateStreak(entries) {
  if (!entries.length) return 0;

  const uniqueDays = new Set(
    entries.map((entry) =>
      new Date(entry.createdAt).toDateString()
    )
  );

  let streak = 0;
  const cursor = new Date();

  while (uniqueDays.has(cursor.toDateString())) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  return streak;
}

const csvEscape = (value) => {
  const str = String(value ?? '');
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
};

export default function ProfileScreen({ navigation }) {
  const showBanner = useBanner();
  const [name, setName] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [entries, setEntries] = useState([]);
  const [reminderEnabled, setReminderEnabled] = useState(false);
  const [reminderTime, setReminderTime] = useState('20:00');
  const [busy, setBusy] = useState(false);

  const load = async () => {
    const userName = getUserName() || '';
    setName(userName);
    setEntries(await getEntries());

    const profile = await getUserProfile();
    setDisplayName(profile.displayName || userName);

    const reminder = await getReminderSettings();
    setReminderEnabled(!!reminder.enabled);
    setReminderTime(reminder.time || '20:00');
  };

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', load);
    return unsubscribe;
  }, [navigation]);

  const stats = useMemo(() => {
    const count = entries.length;
    const avgStress =
      count > 0
        ? (
            entries.reduce((sum, entry) => sum + entry.stress, 0) /
            count
          ).toFixed(1)
        : '0.0';

    const moodCounts = {};
    entries.forEach((entry) => {
      moodCounts[entry.mood] = (moodCounts[entry.mood] || 0) + 1;
    });

    const topMood =
      Object.keys(moodCounts).sort(
        (a, b) => moodCounts[b] - moodCounts[a]
      )[0] || 'N/A';

    const streak = calculateStreak(entries);

    return { count, avgStress, topMood, streak };
  }, [entries]);

  const handleSaveProfile = async () => {
    // ##Functional requirement 15: user profile management for personal preferences.
    await updateUserProfile({ displayName: displayName.trim() });
    showBanner('Profile updated.');
  };

  const handleToggleReminder = async (value) => {
    setBusy(true);
    setReminderEnabled(value);

    try {
      if (value) {
        await scheduleDailyReminder(reminderTime);
      } else {
        await disableDailyReminder();
      }
    } catch (error) {
      setReminderEnabled(!value);
      Alert.alert('Reminder Error', error.message);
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
      if (reminderEnabled) {
        await scheduleDailyReminder(reminderTime);
      } else {
        await saveReminderTimePreference(reminderTime);
      }
      showBanner('Reminder settings saved.');
    } catch (error) {
      Alert.alert('Reminder Error', error.message);
    } finally {
      setBusy(false);
    }
  };

  const handleExportCsv = async () => {
    if (!entries.length) {
      Alert.alert('No Data', 'Add at least one check-in before exporting.');
      return;
    }

    // ##Functional requirement 17: export historical data in CSV format.
    const header = [
      'date',
      'time',
      'mood',
      'primary_feeling',
      'custom_feeling',
      'feeling_intensity',
      'stress',
      'stress_tag',
      'stress_trend',
      'energy',
      'energy_tag',
      'energy_trend',
      'sleep_quality',
      'sleep_tag',
      'sleep_trend',
      'impact_level',
      'context_tags',
      'crisis_flag',
      'sleep_hours',
      'steps',
      'water_intake',
      'notes',
    ];

    const rows = entries.map((entry) => [
      entry.date,
      entry.time,
      entry.mood,
      entry.primaryFeeling,
      entry.customFeeling,
      entry.feelingIntensity,
      entry.stress,
      entry.stressTag,
      entry.stressTrend,
      entry.energy,
      entry.energyTag,
      entry.energyTrend,
      entry.sleepQuality,
      entry.sleepTag,
      entry.sleepTrend,
      entry.impactLevel,
      (entry.contextTags || []).join('|'),
      entry.crisisFlag ? 'yes' : 'no',
      entry.sleepHours,
      entry.steps,
      entry.waterIntake,
      entry.notes,
    ]);

    const csv = [header, ...rows]
      .map((row) => row.map(csvEscape).join(','))
      .join('\n');

    if (Platform.OS === 'web') {
      const blob = new Blob([csv], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'health-compass-export.csv';
      a.click();
      URL.revokeObjectURL(url);
    } else {
      await Share.share({
        title: 'Health Compass CSV Export',
        message: csv,
      });
    }
    showBanner('CSV exported successfully.');
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.avatar}>
        <Text style={styles.initial}>{(displayName || name)?.charAt(0)}</Text>
      </View>

      <Text style={styles.name}>{displayName || name}</Text>
      <Text style={styles.subtitle}>Wellness Explorer</Text>

      <Card style={styles.profileCard}>
        <Text style={styles.inputLabel}>Display Name</Text>
        <TextInput
          value={displayName}
          onChangeText={setDisplayName}
          style={styles.input}
          placeholder="Your display name"
          placeholderTextColor={colors.textMuted}
        />
        <PrimaryButton
          title="Save Profile"
          onPress={handleSaveProfile}
          style={styles.saveProfileButton}
        />
      </Card>

      <Card style={styles.statCard}>
        <Text style={styles.statNumber}>{stats.count}</Text>
        <Text style={styles.statLabel}>Total Check-Ins</Text>
      </Card>

      <View style={styles.row}>
        <Card style={styles.smallCard}>
          <Text style={styles.smallValue}>{stats.streak}</Text>
          <Text style={styles.smallLabel}>Day Streak</Text>
        </Card>

        <Card style={styles.smallCard}>
          <Text style={styles.smallValue}>{stats.avgStress}</Text>
          <Text style={styles.smallLabel}>Avg Stress</Text>
        </Card>
      </View>

      <Card style={styles.topMoodCard}>
        <Text style={styles.smallLabel}>Most Common Mood</Text>
        <Text style={styles.topMood}>{stats.topMood}</Text>
      </Card>

      <Card style={styles.reminderCard}>
        <View style={styles.reminderHeader}>
          <Text style={styles.reminderTitle}>Daily Reminder</Text>
          <Switch
            value={reminderEnabled}
            onValueChange={handleToggleReminder}
            trackColor={{ false: '#d8cec3', true: '#ffc7b7' }}
            thumbColor={reminderEnabled ? colors.primary : '#fff'}
            disabled={busy}
          />
        </View>

        <Text style={styles.reminderLabel}>Reminder Time (HH:MM)</Text>
        <TextInput
          value={reminderTime}
          onChangeText={setReminderTime}
          style={styles.reminderInput}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="numbers-and-punctuation"
          placeholder="20:00"
          placeholderTextColor={colors.textMuted}
          maxLength={5}
        />

        {Platform.OS === 'web' && (
          <Text style={styles.reminderWebNote}>
            Notifications are sent to the iOS and Android apps only.
          </Text>
        )}

        <PrimaryButton
          title={busy ? 'Saving...' : 'Save Reminder Time'}
          onPress={handleSaveReminderTime}
          disabled={busy}
          style={styles.saveReminderButton}
        />
      </Card>

      <PrimaryButton
        title="Export CSV"
        onPress={handleExportCsv}
        style={styles.exportButton}
      />

      <PrimaryButton
        title="Logout"
        onPress={async () => {
          showBanner('Logged out successfully.');
          await logoutUser();
          navigation.replace('Login');
        }}
        style={styles.logout}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    alignItems: 'center',
    paddingVertical: spacing.lg,
    padding: spacing.lg,
  },
  avatar: {
    width: 98,
    height: 98,
    borderRadius: 49,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
    borderWidth: 4,
    borderColor: '#fff5ea',
  },
  initial: {
    color: '#fffaf3',
    fontSize: 38,
    fontWeight: '800',
  },
  name: {
    fontSize: type.subtitle,
    fontWeight: '800',
    color: colors.text,
  },
  subtitle: {
    color: colors.primaryDark,
    marginBottom: spacing.md,
    textTransform: 'uppercase',
    letterSpacing: 1,
    fontSize: type.label,
    fontWeight: '700',
  },
  profileCard: {
    width: '100%',
    marginBottom: spacing.sm,
  },
  inputLabel: {
    color: colors.textMuted,
    fontSize: type.label,
    marginBottom: spacing.xs,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    backgroundColor: colors.surface,
    padding: spacing.sm,
    color: colors.text,
  },
  saveProfileButton: {
    marginTop: spacing.sm,
    backgroundColor: colors.primaryDark,
  },
  statCard: {
    alignItems: 'center',
    width: '100%',
    marginBottom: spacing.sm,
  },
  statNumber: {
    fontSize: 36,
    fontWeight: '800',
    color: colors.text,
  },
  statLabel: {
    color: colors.textMuted,
  },
  row: {
    flexDirection: 'row',
    width: '100%',
    marginBottom: spacing.sm,
  },
  smallCard: {
    flex: 1,
    alignItems: 'center',
    marginHorizontal: spacing.xs,
  },
  smallValue: {
    fontSize: 26,
    fontWeight: '800',
    color: colors.text,
  },
  smallLabel: {
    color: colors.textMuted,
    fontSize: type.label,
  },
  topMoodCard: {
    width: '100%',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  topMood: {
    marginTop: spacing.xs,
    fontSize: 34,
  },
  reminderCard: {
    width: '100%',
    marginBottom: spacing.md,
  },
  reminderHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  reminderTitle: {
    color: colors.text,
    fontSize: type.body,
    fontWeight: '600',
  },
  reminderLabel: {
    marginTop: spacing.sm,
    color: colors.textMuted,
    fontSize: type.label,
  },
  reminderWebNote: {
    marginTop: spacing.sm,
    color: colors.textMuted,
    fontSize: type.label,
    fontStyle: 'italic',
  },
  reminderInput: {
    marginTop: spacing.xs,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    backgroundColor: colors.surface,
    padding: spacing.sm,
    color: colors.text,
  },
  saveReminderButton: {
    marginTop: spacing.sm,
    backgroundColor: colors.primaryDark,
  },
  exportButton: {
    width: '100%',
    backgroundColor: '#2f8f62',
    marginBottom: spacing.sm,
  },
  logout: {
    width: '100%',
    backgroundColor: colors.primary,
    borderRadius: radius.md,
  },
});
