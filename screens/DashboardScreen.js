import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  Modal,
  TextInput,
  Pressable,
} from 'react-native';
import Slider from '@react-native-community/slider';
import { LineChart } from 'react-native-chart-kit';

import {
  getUserName,
  getUserProfile,
  getEntries,
  deleteEntryById,
  updateEntryById,
} from '../storage/storage';
import { useBanner } from '../context/BannerContext';
import { colors, radius, spacing, type } from '../theme/tokens';
import Card from '../components/ui/Card';
import SectionTitle from '../components/ui/SectionTitle';
import EmptyState from '../components/ui/EmptyState';
import Pill from '../components/ui/Pill';
import PrimaryButton from '../components/ui/PrimaryButton';

const periodOptions = [
  { key: 'all', label: 'All' },
  { key: 'week', label: '7 Days' },
  { key: 'month', label: '30 Days' },
];

const stressOptions = [
  { key: 'all', label: 'All Stress' },
  { key: 'low', label: 'Low (1-3)' },
  { key: 'mid', label: 'Medium (4-6)' },
  { key: 'high', label: 'High (7-10)' },
];

const getFeelingLabel = (entry) =>
  entry.customFeeling || entry.primaryFeeling || entry.mood || 'Not set';

const isSameDay = (isoDate) => {
  const d = new Date(isoDate);
  const now = new Date();
  return (
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate()
  );
};

export default function DashboardScreen({ navigation }) {
  const showBanner = useBanner();
  const [name, setName] = useState('');
  const [entries, setEntries] = useState([]);
  const [period, setPeriod] = useState('all');
  const [stressFilter, setStressFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [pendingDeleteId, setPendingDeleteId] = useState(null);

  const [editingEntryId, setEditingEntryId] = useState(null);
  const [editMood, setEditMood] = useState('');
  const [editStress, setEditStress] = useState(5);
  const [editNotes, setEditNotes] = useState('');
  const [page, setPage] = useState(0);

  const [selectedPoint, setSelectedPoint] = useState(null);

  const { width: screenWidth } = useWindowDimensions();

  const loadData = async () => {
    setLoading(true);
    const username = await getUserName();
    const profile = await getUserProfile();
    const storedEntries = await getEntries();

    const sorted = storedEntries
      .slice()
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() -
          new Date(a.createdAt).getTime()
      );

    setName(profile.displayName || username || '');
    setEntries(sorted);
    setLoading(false);
  };

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', loadData);
    return unsubscribe;
  }, [navigation]);

  useEffect(() => {
    setSelectedPoint(null);
  }, [period, stressFilter, entries]);

  const todayHasCheckIn = useMemo(() => {
    const todayKey = new Date().toDateString();
    return entries.some(
      (entry) =>
        new Date(entry.createdAt).toDateString() === todayKey
    );
  }, [entries]);

  const filteredEntries = useMemo(() => {
    const now = new Date();

    return entries.filter((entry) => {
      const date = new Date(entry.createdAt);
      const ageDays =
        (now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24);

      if (period === 'week' && ageDays > 7) return false;
      if (period === 'month' && ageDays > 30) return false;

      if (stressFilter === 'low') return entry.stress <= 3;
      if (stressFilter === 'mid') {
        return entry.stress >= 4 && entry.stress <= 6;
      }
      if (stressFilter === 'high') return entry.stress >= 7;

      return true;
    });
  }, [entries, period, stressFilter]);

  const PAGE_SIZE = 10;
  const totalPages = Math.ceil(filteredEntries.length / PAGE_SIZE);
  const pageEntries = filteredEntries.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  useEffect(() => {
    setPage(0);
  }, [period, stressFilter]);

  const chartEntries = filteredEntries.slice().reverse();
  const stressData = chartEntries.map((entry) => entry.stress);

  const moodCounts = useMemo(() => {
    const counts = {};
    filteredEntries.forEach((entry) => {
      const feeling = getFeelingLabel(entry);
      counts[feeling] = (counts[feeling] || 0) + 1;
    });
    return counts;
  }, [filteredEntries]);

  const chartLabels = stressData.map((_, idx) => `${idx + 1}`);

  const confirmDeleteEntry = async () => {
    if (!pendingDeleteId) return;
    await deleteEntryById(pendingDeleteId);
    setPendingDeleteId(null);
    loadData();
    showBanner('Check-in deleted.');
  };

  const openEditModal = (entry) => {
    setEditingEntryId(entry.id);
    setEditMood(getFeelingLabel(entry));
    setEditStress(entry.stress);
    setEditNotes(entry.notes || '');
  };

  const saveEditedEntry = async () => {
    if (!editingEntryId || !editMood.trim()) return;

    await updateEntryById(editingEntryId, {
      mood: editMood.trim(),
      customFeeling: editMood.trim(),
      stress: editStress,
      notes: editNotes.trim(),
      updatedAt: new Date().toISOString(),
    });

    setEditingEntryId(null);
    loadData();
    showBanner('Check-in updated.');
  };

  return (
    <>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator
      >
        <Text style={styles.logo}>Health Compass</Text>
        <Text style={styles.welcome}>Welcome back, {name}</Text>

        <Card style={styles.statusCard}>
          <Text style={styles.statusLabel}>Today's Check-In</Text>
          <Text
            style={[
              styles.statusValue,
              todayHasCheckIn ? styles.done : styles.pending,
            ]}
          >
            {todayHasCheckIn ? 'Completed' : 'Pending'}
          </Text>
        </Card>

        <TouchableOpacity
          style={styles.checkInButton}
          onPress={() => navigation.navigate('CheckIn')}
        >
          <Text style={styles.checkInText}>Daily Check-In</Text>
        </TouchableOpacity>

        <Card style={styles.quoteCard}>
          <Text style={styles.quote}>
            Small daily check-ins create big life changes.
          </Text>
        </Card>

        <SectionTitle>Time Range</SectionTitle>
        <View style={styles.pillRow}>
          {periodOptions.map((option) => (
            <Pill
              key={option.key}
              label={option.label}
              active={period === option.key}
              onPress={() => setPeriod(option.key)}
            />
          ))}
        </View>

        <SectionTitle>Stress Filter</SectionTitle>
        <View style={styles.pillRow}>
          {stressOptions.map((option) => (
            <Pill
              key={option.key}
              label={option.label}
              active={stressFilter === option.key}
              onPress={() => setStressFilter(option.key)}
            />
          ))}
        </View>

        {Object.keys(moodCounts).length > 0 && (
          <Card style={styles.summaryCard}>
            <SectionTitle style={styles.summaryTitle}>Mood Summary</SectionTitle>
            {Object.keys(moodCounts).map((mood) => (
              <Text key={mood} style={styles.summaryText}>
                {mood} x {moodCounts[mood]}
              </Text>
            ))}
          </Card>
        )}

        {stressData.length > 0 && (
          <>
            <SectionTitle>Stress Trend</SectionTitle>
            <LineChart
              data={{
                labels: chartLabels,
                datasets: [{ data: stressData }],
              }}
              width={screenWidth - spacing.lg * 2}
              height={190}
              chartConfig={{
                backgroundGradientFrom: '#fffaf3',
                backgroundGradientTo: '#fffaf3',
                color: () => colors.primary,
                labelColor: () => colors.textMuted,
                decimalPlaces: 0,
                propsForDots: {
                  r: '4',
                },
              }}
              fromZero
              yAxisInterval={1}
              onDataPointClick={({ value, index }) => {
                const entry = chartEntries[index];
                if (!entry) return;

                setSelectedPoint({
                  stress: value,
                  mood: getFeelingLabel(entry),
                  date: entry.date,
                  time: entry.time,
                });
              }}
              bezier
              style={styles.chart}
            />

            {selectedPoint && (
              <Card style={styles.tooltipCard}>
                <Text style={styles.tooltipTitle}>Selected Point</Text>
                <Text style={styles.tooltipText}>
                  {selectedPoint.mood} Stress {selectedPoint.stress}/10
                </Text>
                <Text style={styles.tooltipSub}>
                  {selectedPoint.date} • {selectedPoint.time}
                </Text>
              </Card>
            )}
          </>
        )}

        <SectionTitle>Your Check-Ins</SectionTitle>

        {!loading && filteredEntries.length === 0 && (
          <EmptyState
            title="No check-ins for this filter."
            subtitle="Adjust filters or create a new check-in."
          />
        )}

        {pageEntries.map((item) => {
          const canMutate = isSameDay(item.createdAt);

          return (
            <Card key={item.id} style={styles.entryCard}>
              <Text style={styles.mood}>Feeling</Text>
              <Text style={styles.feelingLabel}>
                {getFeelingLabel(item)}
                {item.feelingIntensity ? ` • Intensity ${item.feelingIntensity}/10` : ''}
              </Text>

              <Text
                style={[
                  styles.stress,
                  {
                    color:
                      item.stress <= 3
                        ? colors.success
                        : item.stress <= 6
                        ? colors.warning
                        : colors.danger,
                  },
                ]}
              >
                Stress: {item.stress}/10
              </Text>

              <Text style={styles.metricLine}>
                Energy: {item.energy || 0}/10 • Sleep Quality: {item.sleepQuality || 0}/10
              </Text>
              {!!(item.stressTag || item.energyTag || item.sleepTag) && (
                <Text style={styles.metricLine}>
                  Tags: {[item.stressTag, item.energyTag, item.sleepTag].filter(Boolean).join(' • ')}
                </Text>
              )}
              {!!(item.stressTrend || item.energyTrend || item.sleepTrend) && (
                <Text style={styles.metricLine}>
                  vs Previous: Stress {item.stressTrend || '-'} • Energy {item.energyTrend || '-'} • Sleep {item.sleepTrend || '-'}
                </Text>
              )}
              {!!item.contextTags?.length && (
                <Text style={styles.metricLine}>
                  Context: {item.contextTags.join(', ')}
                </Text>
              )}
              {typeof item.impactLevel === 'number' && item.impactLevel > 0 && (
                <Text style={styles.metricLine}>
                  Daily Impact: {item.impactLevel}/10
                </Text>
              )}
              {item.crisisFlag ? (
                <Text style={styles.riskLine}>Safety Flag: User marked crisis/unsafe</Text>
              ) : null}
              <Text style={styles.metricLine}>
                Sleep Hours: {item.sleepHours || 0} • Steps: {item.steps || 0} • Water: {item.waterIntake || 0}
              </Text>

              {!!item.notes && (
                <Text style={styles.notes} numberOfLines={3}>
                  {item.notes}
                </Text>
              )}

              <Text style={styles.date}>
                {item.date} • {item.time}
              </Text>

              {!!item.updatedAt && (
                <Text style={styles.editedTag}>Edited</Text>
              )}

              {/* ##Functional requirement 6: edit/delete allowed only for same-day entries. */}
              {canMutate ? (
                <View style={styles.entryActions}>
                  <Pressable
                    onPress={() => openEditModal(item)}
                    style={styles.editBtn}
                  >
                    <Text style={styles.editText}>Edit</Text>
                  </Pressable>
                  <Pressable
                    onPress={() => setPendingDeleteId(item.id)}
                    style={styles.deleteBtn}
                  >
                    <Text style={styles.deleteText}>Delete</Text>
                  </Pressable>
                </View>
              ) : (
                <Text style={styles.lockedText}>
                  Edit/Delete available only on the day of entry.
                </Text>
              )}
            </Card>
          );
        })}

        {totalPages > 1 && (
          <View style={styles.pagination}>
            <Pressable
              onPress={() => setPage((p) => p - 1)}
              disabled={page === 0}
              style={[styles.pageBtn, page === 0 && styles.pageBtnDisabled]}
            >
              <Text style={styles.pageBtnText}>Previous</Text>
            </Pressable>
            <Text style={styles.pageLabel}>{page + 1} / {totalPages}</Text>
            <Pressable
              onPress={() => setPage((p) => p + 1)}
              disabled={page >= totalPages - 1}
              style={[styles.pageBtn, page >= totalPages - 1 && styles.pageBtnDisabled]}
            >
              <Text style={styles.pageBtnText}>Next</Text>
            </Pressable>
          </View>
        )}
      </ScrollView>

      <Modal transparent visible={!!pendingDeleteId} animationType="fade">
        <View style={styles.modalBackdrop}>
          <Card style={styles.modalCard}>
            <Text style={styles.modalTitle}>Delete entry?</Text>
            <Text style={styles.modalText}>
              This check-in will be removed permanently.
            </Text>
            <View style={styles.modalActions}>
              <PrimaryButton
                title="Cancel"
                onPress={() => setPendingDeleteId(null)}
                style={styles.modalSecondary}
              />
              <PrimaryButton
                title="Delete"
                onPress={confirmDeleteEntry}
                style={styles.modalDanger}
              />
            </View>
          </Card>
        </View>
      </Modal>

      <Modal transparent visible={!!editingEntryId} animationType="slide">
        <View style={styles.modalBackdrop}>
          <Card style={styles.editModalCard}>
            <Text style={styles.modalTitle}>Edit Check-In</Text>

            <Text style={styles.modalLabel}>Feeling</Text>
            <TextInput
              value={editMood}
              onChangeText={setEditMood}
              style={styles.modalFeeling}
              placeholder="Update feeling"
              placeholderTextColor={colors.textMuted}
            />

            <Text style={styles.modalLabel}>Stress: {editStress}/10</Text>
            <Slider
              style={{ width: '100%', height: 38 }}
              minimumValue={1}
              maximumValue={10}
              step={1}
              value={editStress}
              onValueChange={setEditStress}
              minimumTrackTintColor={colors.primary}
              thumbTintColor={colors.primary}
            />

            <Text style={styles.modalLabel}>Notes</Text>
            <TextInput
              value={editNotes}
              onChangeText={setEditNotes}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
              style={styles.modalNotes}
              placeholder="Update your notes"
            />

            <View style={styles.modalActions}>
              <PrimaryButton
                title="Cancel"
                onPress={() => setEditingEntryId(null)}
                style={styles.modalSecondary}
              />
              <PrimaryButton
                title="Save Changes"
                onPress={saveEditedEntry}
              />
            </View>
          </Card>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: spacing.lg,
  },
  content: {
    paddingBottom: spacing.xl,
  },
  logo: {
    marginTop: spacing.lg,
    fontSize: type.label,
    letterSpacing: 1.4,
    color: colors.primaryDark,
    marginBottom: spacing.xs,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  welcome: {
    fontSize: type.subtitle,
    marginBottom: spacing.md,
    color: colors.text,
    fontWeight: '800',
  },
  statusCard: {
    marginBottom: spacing.sm,
  },
  statusLabel: {
    color: colors.textMuted,
    fontSize: type.label,
  },
  statusValue: {
    marginTop: spacing.xs,
    fontSize: type.body,
    fontWeight: '700',
  },
  done: {
    color: colors.success,
  },
  pending: {
    color: colors.warning,
  },
  checkInButton: {
    backgroundColor: colors.primary,
    padding: spacing.md,
    borderRadius: radius.md,
    alignItems: 'center',
    marginTop: spacing.xs,
  },
  checkInText: {
    color: '#fffaf3',
    fontSize: type.body,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
  quoteCard: {
    marginTop: spacing.md,
  },
  quote: {
    fontStyle: 'normal',
    color: colors.textMuted,
    lineHeight: 22,
  },
  pillRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: spacing.xs,
  },
  summaryCard: {
    marginTop: spacing.sm,
  },
  summaryTitle: {
    marginTop: 0,
  },
  summaryText: {
    color: colors.text,
    marginBottom: spacing.xs,
  },
  chart: {
    marginTop: spacing.xs,
    borderRadius: radius.md,
  },
  tooltipCard: {
    marginTop: spacing.sm,
    borderLeftWidth: 3,
    borderLeftColor: colors.primary,
    backgroundColor: '#fff2eb',
  },
  tooltipTitle: {
    color: colors.text,
    fontWeight: '700',
  },
  tooltipText: {
    marginTop: spacing.xs,
    color: colors.text,
  },
  tooltipSub: {
    marginTop: 2,
    color: colors.textMuted,
    fontSize: type.label,
  },
  entryCard: {
    marginTop: spacing.sm,
  },
  mood: {
    fontSize: type.label,
    color: colors.primaryDark,
    textTransform: 'uppercase',
    letterSpacing: 1,
    fontWeight: '700',
  },
  feelingLabel: {
    marginTop: spacing.xs,
    fontSize: type.body,
    color: colors.text,
    fontWeight: '700',
  },
  stress: {
    fontSize: type.body,
    fontWeight: '600',
    marginTop: spacing.xs,
  },
  metricLine: {
    marginTop: spacing.xs,
    color: colors.textMuted,
    fontSize: type.label,
  },
  riskLine: {
    marginTop: spacing.xs,
    color: colors.danger,
    fontSize: type.label,
    fontWeight: '700',
  },
  notes: {
    marginTop: spacing.xs,
    color: colors.text,
  },
  date: {
    color: colors.textMuted,
    marginTop: spacing.xs,
  },
  editedTag: {
    color: colors.primaryDark,
    marginTop: spacing.xs,
    fontSize: type.label,
    fontWeight: '700',
  },
  entryActions: {
    flexDirection: 'row',
    marginTop: spacing.sm,
  },
  lockedText: {
    marginTop: spacing.sm,
    color: colors.textMuted,
    fontSize: type.label,
  },
  pagination: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.md,
    marginBottom: spacing.lg,
  },
  pageBtn: {
    flex: 1,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    alignItems: 'center',
  },
  pageBtnDisabled: {
    backgroundColor: colors.primaryDark,
    opacity: 0.45,
  },
  pageBtnText: {
    color: '#fffaf3',
    fontWeight: '700',
    fontSize: type.label,
  },
  pageLabel: {
    flex: 1,
    textAlign: 'center',
    color: colors.textMuted,
    fontWeight: '700',
    fontSize: type.label,
  },
  editBtn: {
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    backgroundColor: '#ffe3db',
    marginRight: spacing.xs,
  },
  deleteBtn: {
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    backgroundColor: '#ffe4e4',
  },
  editText: {
    color: colors.primaryDark,
    fontWeight: '700',
  },
  deleteText: {
    color: colors.danger,
    fontWeight: '700',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  modalCard: {
    width: '100%',
  },
  editModalCard: {
    width: '100%',
    maxHeight: '85%',
  },
  modalTitle: {
    fontSize: type.subtitle,
    fontWeight: '700',
    color: colors.text,
  },
  modalText: {
    marginTop: spacing.xs,
    color: colors.textMuted,
  },
  modalLabel: {
    marginTop: spacing.sm,
    color: colors.text,
    fontWeight: '600',
  },
  modalFeeling: {
    marginTop: spacing.xs,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    backgroundColor: colors.surface,
    color: colors.text,
    padding: spacing.sm,
  },
  modalNotes: {
    marginTop: spacing.xs,
    minHeight: 96,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    padding: spacing.sm,
    textAlignVertical: 'top',
    color: colors.text,
    backgroundColor: colors.surface,
  },
  modalActions: {
    marginTop: spacing.md,
  },
  modalSecondary: {
    backgroundColor: colors.primaryDark,
    marginBottom: spacing.sm,
  },
  modalDanger: {
    backgroundColor: colors.danger,
  },
});
