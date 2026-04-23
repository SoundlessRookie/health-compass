import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Dimensions,
  Modal,
  TextInput,
  Pressable,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Slider from '@react-native-community/slider';
import { LineChart } from 'react-native-chart-kit';
import { Ionicons } from '@expo/vector-icons';

import {
  getUserName,
  getUserProfile,
  getEntries,
  deleteEntryById,
  updateEntryById,
  getWeekReviewCache,
  saveWeekReviewCache,
} from '../storage/storage';
import { generateWeekReview, CoachError } from '../services/coach';
import { colors, radius, spacing, type } from '../theme/tokens';
import Card from '../components/ui/Card';
import Section from '../components/ui/Section';
import EmptyState from '../components/ui/EmptyState';
import Button from '../components/ui/Button';
import SegmentedControl from '../components/ui/SegmentedControl';
import StatTile from '../components/ui/StatTile';

const rangeOptions = [
  { key: 'week', label: '7 Days' },
  { key: 'month', label: '30 Days' },
  { key: 'all', label: 'All' },
];

const stressOptions = [
  { key: 'all', label: 'All' },
  { key: 'low', label: 'Low' },
  { key: 'mid', label: 'Medium' },
  { key: 'high', label: 'High' },
];

// Which field on an entry each chart metric reads from.
// 'lowerIsBetter' flips the trend arrow interpretation for the weekly summary
// (e.g. stress going down is good; energy going down is bad).
const METRIC_CONFIG = {
  stress: { label: 'Stress', field: 'stress', lowerIsBetter: true },
  energy: { label: 'Energy', field: 'energy', lowerIsBetter: false },
  sleepQuality: { label: 'Sleep', field: 'sleepQuality', lowerIsBetter: false },
};

const metricOptions = [
  { key: 'stress', label: 'Stress' },
  { key: 'energy', label: 'Energy' },
  { key: 'sleepQuality', label: 'Sleep' },
];

// Average of a numeric field over a list of entries, skipping zero/missing values.
const averageField = (entries, field) => {
  const values = entries
    .map((e) => Number(e[field] || 0))
    .filter((v) => v > 0);
  if (values.length === 0) return null;
  return values.reduce((s, v) => s + v, 0) / values.length;
};

// Returns entries that fall inside the last `days` days ending at `now`.
// If `offsetDays` is given, shifts the window that many days earlier (for
// comparing "this week" vs "last week").
const entriesInWindow = (entries, days, offsetDays = 0) => {
  const now = Date.now();
  const endMs = now - offsetDays * 24 * 60 * 60 * 1000;
  const startMs = endMs - days * 24 * 60 * 60 * 1000;
  return entries.filter((e) => {
    const t = new Date(e.createdAt).getTime();
    return t >= startMs && t < endMs;
  });
};

const getFeelingLabel = (entry) =>
  entry.customFeeling || entry.primaryFeeling || entry.mood || 'Not set';

// react-native-chart-kit expects color/labelColor as functions returning
// `rgba(...)`. We store theme colors as `#RRGGBB` hex, so this converts them
// for the chart. Handles `#RGB`, `#RRGGBB`, and passes through if the input
// isn't a recognized hex.
const hexToRgba = (hex, opacity = 1) => {
  if (typeof hex !== 'string' || !hex.startsWith('#')) return hex;
  let h = hex.slice(1);
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  if (h.length !== 6) return hex;
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${opacity})`;
};

const isSameDay = (isoDate) => {
  const d = new Date(isoDate);
  const now = new Date();
  return (
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate()
  );
};

const calculateStreak = (entries) => {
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
};

const formatDate = (d) =>
  d.toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

export default function DashboardScreen({ navigation }) {
  const [name, setName] = useState('');
  const [entries, setEntries] = useState([]);
  const [period, setPeriod] = useState('week');
  const [metric, setMetric] = useState('stress');
  const [stressFilter, setStressFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [pendingDeleteId, setPendingDeleteId] = useState(null);
  const [editingEntryId, setEditingEntryId] = useState(null);
  const [editMood, setEditMood] = useState('');
  const [editStress, setEditStress] = useState(5);
  const [editNotes, setEditNotes] = useState('');
  const [selectedPoint, setSelectedPoint] = useState(null);
  const [weekReview, setWeekReview] = useState(null);
  const [weekReviewLoading, setWeekReviewLoading] = useState(false);
  const [weekReviewError, setWeekReviewError] = useState(null);

  const screenWidth = Dimensions.get('window').width;
  const chartWidth =
    Platform.OS === 'web'
      ? Math.min(screenWidth, 480) - 48
      : screenWidth - 48;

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
    // Hydrate any cached week-in-review the user previously generated so the
    // card renders instantly on focus instead of requiring a re-generate.
    const cached = await getWeekReviewCache();
    if (cached) setWeekReview(cached);
    setLoading(false);
  };

  const handleGenerateWeekReview = async () => {
    setWeekReviewError(null);
    setWeekReviewLoading(true);
    try {
      const profile = await getUserProfile();
      const result = await generateWeekReview({
        entries,
        displayName: profile.displayName || name,
      });
      const payload = { ...result, generatedAt: new Date().toISOString() };
      setWeekReview(payload);
      await saveWeekReviewCache(payload);
    } catch (e) {
      const kind = e instanceof CoachError ? e.kind : 'unknown';
      setWeekReviewError(
        kind === 'missing_key'
          ? 'Add your Anthropic API key to .env to use Week in Review.'
          : e.message || "Couldn't generate your week in review."
      );
    } finally {
      setWeekReviewLoading(false);
    }
  };

  useEffect(() => {
    const unsub = navigation.addListener('focus', loadData);
    return unsub;
  }, [navigation]);

  useEffect(() => {
    setSelectedPoint(null);
  }, [period, stressFilter, metric, entries]);

  const todayHasCheckIn = useMemo(() => {
    const today = new Date().toDateString();
    return entries.some(
      (e) => new Date(e.createdAt).toDateString() === today
    );
  }, [entries]);

  const filteredEntries = useMemo(() => {
    const now = new Date();
    return entries.filter((entry) => {
      const ageDays =
        (now.getTime() - new Date(entry.createdAt).getTime()) /
        (1000 * 60 * 60 * 24);
      if (period === 'week' && ageDays > 7) return false;
      if (period === 'month' && ageDays > 30) return false;
      if (stressFilter === 'low') return entry.stress <= 3;
      if (stressFilter === 'mid')
        return entry.stress >= 4 && entry.stress <= 6;
      if (stressFilter === 'high') return entry.stress >= 7;
      return true;
    });
  }, [entries, period, stressFilter]);

  const metricField = METRIC_CONFIG[metric].field;
  const chartEntries = filteredEntries.slice().reverse();
  const metricData = chartEntries.map((e) => Number(e[metricField] || 0));
  const chartLabels = metricData.map((_, i) => `${i + 1}`);

  const stats = useMemo(() => {
    const count = entries.length;
    const avgStress =
      count > 0
        ? (entries.reduce((s, e) => s + e.stress, 0) / count).toFixed(1)
        : '0.0';
    return { count, avgStress, streak: calculateStreak(entries) };
  }, [entries]);

  // Weekly summary: compare the last 7 days against the 7 days before that.
  const weeklySummary = useMemo(() => {
    const thisWeek = entriesInWindow(entries, 7, 0);
    const lastWeek = entriesInWindow(entries, 7, 7);

    const buildRow = (key) => {
      const { label, field, lowerIsBetter } = METRIC_CONFIG[key];
      const current = averageField(thisWeek, field);
      const prior = averageField(lastWeek, field);
      let direction = 'flat';
      let delta = 0;
      if (current != null && prior != null) {
        delta = current - prior;
        if (Math.abs(delta) < 0.3) direction = 'flat';
        else if (delta > 0) direction = 'up';
        else direction = 'down';
      }
      const isGood =
        direction === 'flat'
          ? null
          : lowerIsBetter
          ? direction === 'down'
          : direction === 'up';
      return {
        key,
        label,
        current,
        prior,
        direction,
        delta,
        isGood,
      };
    };

    return {
      count: thisWeek.length,
      rows: [buildRow('stress'), buildRow('energy'), buildRow('sleepQuality')],
    };
  }, [entries]);

  const moodCounts = useMemo(() => {
    const counts = {};
    filteredEntries.forEach((e) => {
      const label = getFeelingLabel(e);
      counts[label] = (counts[label] || 0) + 1;
    });
    return counts;
  }, [filteredEntries]);

  const topMoods = Object.entries(moodCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3);

  const confirmDelete = async () => {
    if (!pendingDeleteId) return;
    await deleteEntryById(pendingDeleteId);
    setPendingDeleteId(null);
    loadData();
  };

  const openEdit = (entry) => {
    setEditingEntryId(entry.id);
    setEditMood(getFeelingLabel(entry));
    setEditStress(entry.stress);
    setEditNotes(entry.notes || '');
  };

  const saveEdit = async () => {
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
  };

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.dateKicker}>{formatDate(new Date())}</Text>
        <Text style={styles.greeting}>Hi, {name || 'friend'}</Text>

        <View style={styles.statusCard}>
          <View style={{ flex: 1 }}>
            <Text style={styles.statusLabel}>TODAY'S CHECK-IN</Text>
            <Text style={styles.statusValue}>
              {todayHasCheckIn ? 'Completed' : 'Pending'}
            </Text>
          </View>
          <Pressable
            onPress={() => navigation.navigate('CheckIn')}
            style={styles.statusButton}
          >
            <Text style={styles.statusButtonText}>
              {todayHasCheckIn ? 'Add another' : 'Check in'}
            </Text>
            <Ionicons name="arrow-forward" size={14} color={colors.primary} />
          </Pressable>
        </View>

        <View style={styles.statsRow}>
          <StatTile
            value={stats.streak}
            label="Day streak"
            accent
            style={styles.statFlex}
          />
          <StatTile
            value={stats.avgStress}
            label="Avg stress"
            style={[styles.statFlex, { marginLeft: spacing.md }]}
          />
          <StatTile
            value={stats.count}
            label="Total"
            style={[styles.statFlex, { marginLeft: spacing.md }]}
          />
        </View>

        <Section title="This week">
          <View style={styles.weeklyCard}>
            <View style={styles.weeklyHead}>
              <Text style={styles.weeklyHeadValue}>
                {weeklySummary.count}
                <Text style={styles.weeklyHeadUnit}>
                  {' '}
                  check-in{weeklySummary.count === 1 ? '' : 's'}
                </Text>
              </Text>
              <Text style={styles.weeklyHeadSub}>vs. previous 7 days</Text>
            </View>
            <View style={styles.weeklyGrid}>
              {weeklySummary.rows.map((row, idx) => {
                const arrow =
                  row.direction === 'up'
                    ? 'arrow-up'
                    : row.direction === 'down'
                    ? 'arrow-down'
                    : 'remove';
                const tone =
                  row.isGood == null
                    ? colors.textMuted
                    : row.isGood
                    ? colors.success
                    : colors.danger;
                return (
                  <View
                    key={row.key}
                    style={[
                      styles.weeklyItem,
                      idx < weeklySummary.rows.length - 1 && styles.weeklyItemDivider,
                    ]}
                  >
                    <Text style={styles.weeklyLabel}>{row.label}</Text>
                    <View style={styles.weeklyValueRow}>
                      <Text style={styles.weeklyValue}>
                        {row.current != null ? row.current.toFixed(1) : '—'}
                      </Text>
                      <View style={[styles.weeklyTrend, { backgroundColor: tone + '18' }]}>
                        <Ionicons name={arrow} size={12} color={tone} />
                        <Text style={[styles.weeklyTrendText, { color: tone }]}>
                          {row.current != null && row.prior != null
                            ? Math.abs(row.delta).toFixed(1)
                            : '—'}
                        </Text>
                      </View>
                    </View>
                  </View>
                );
              })}
            </View>
          </View>
        </Section>

        <Section title="Week in review">
          <View style={styles.reviewCard}>
            <View style={styles.reviewHead}>
              <View style={styles.reviewHeadLeft}>
                <Ionicons name="sparkles" size={14} color={colors.primary} />
                <Text style={styles.reviewHeadLabel}>AI summary</Text>
              </View>
              {weekReview ? (
                <Pressable
                  onPress={handleGenerateWeekReview}
                  disabled={weekReviewLoading}
                  hitSlop={8}
                >
                  <Text style={styles.reviewRefresh}>
                    {weekReviewLoading ? 'Refreshing…' : 'Refresh'}
                  </Text>
                </Pressable>
              ) : null}
            </View>

            {weekReview && weekReview.bullets?.length ? (
              <View style={styles.reviewBody}>
                {weekReview.bullets.map((b, i) => (
                  <View key={`${i}-${b.slice(0, 12)}`} style={styles.reviewBulletRow}>
                    <Text style={styles.reviewBulletDot}>•</Text>
                    <Text style={styles.reviewBulletText}>{b}</Text>
                  </View>
                ))}
                {weekReview.generatedAt ? (
                  <Text style={styles.reviewMeta}>
                    Generated{' '}
                    {new Date(weekReview.generatedAt).toLocaleDateString(
                      undefined,
                      { month: 'short', day: 'numeric' }
                    )}
                  </Text>
                ) : null}
              </View>
            ) : (
              <View style={styles.reviewBody}>
                <Text style={styles.reviewEmpty}>
                  Get a short, warm recap of the past week — one pattern, one
                  reflection, one small suggestion.
                </Text>
                <Pressable
                  onPress={handleGenerateWeekReview}
                  disabled={weekReviewLoading}
                  style={styles.reviewCta}
                >
                  <Text style={styles.reviewCtaText}>
                    {weekReviewLoading ? 'Thinking…' : 'Generate week in review'}
                  </Text>
                </Pressable>
              </View>
            )}

            {weekReviewError ? (
              <Text style={styles.reviewError}>{weekReviewError}</Text>
            ) : null}
          </View>
        </Section>

        <Section title="Trend">
          <SegmentedControl
            options={metricOptions}
            value={metric}
            onChange={setMetric}
          />
          <View style={{ height: spacing.sm }} />
          <SegmentedControl
            options={rangeOptions}
            value={period}
            onChange={setPeriod}
          />

          {metricData.length > 0 ? (
            <View style={styles.chartWrap}>
              <LineChart
                data={{
                  labels: chartLabels,
                  datasets: [{ data: metricData }],
                }}
                width={chartWidth}
                height={200}
                chartConfig={{
                  backgroundGradientFrom: colors.background,
                  backgroundGradientTo: colors.background,
                  // react-native-chart-kit requires these as functions
                  // returning rgba(). Re-reading `colors` on every render
                  // keeps the line and label colors in sync with the theme.
                  color: (opacity = 1) => hexToRgba(colors.chartLine, opacity),
                  labelColor: (opacity = 1) =>
                    hexToRgba(colors.textMuted, opacity),
                  decimalPlaces: 0,
                  propsForDots: { r: '3', strokeWidth: '0' },
                  propsForBackgroundLines: { stroke: colors.chartGrid },
                  strokeWidth: 2,
                }}
                bezier
                fromZero
                withInnerLines
                onDataPointClick={({ value, index }) => {
                  const e = chartEntries[index];
                  if (!e) return;
                  setSelectedPoint({
                    value,
                    mood: getFeelingLabel(e),
                    date: e.date,
                    time: e.time,
                  });
                }}
                style={styles.chart}
              />
              {selectedPoint ? (
                <View style={styles.tooltip}>
                  <Text style={styles.tooltipTitle}>
                    {selectedPoint.mood}
                  </Text>
                  <Text style={styles.tooltipText}>
                    {METRIC_CONFIG[metric].label} {selectedPoint.value}/10 ·{' '}
                    {selectedPoint.date} · {selectedPoint.time}
                  </Text>
                </View>
              ) : null}
            </View>
          ) : (
            <View style={styles.chartEmpty}>
              <Text style={styles.chartEmptyText}>
                No data for this range yet.
              </Text>
            </View>
          )}
        </Section>

        {topMoods.length > 0 ? (
          <Section title="Top feelings">
            <Card padding="md">
              {topMoods.map(([mood, count], idx) => (
                <View
                  key={mood}
                  style={[
                    styles.moodRow,
                    idx < topMoods.length - 1 && styles.moodRowDivider,
                  ]}
                >
                  <Text style={styles.moodName}>{mood}</Text>
                  <Text style={styles.moodCount}>{count}×</Text>
                </View>
              ))}
            </Card>
          </Section>
        ) : null}

        <Section title="Filter by stress">
          <SegmentedControl
            options={stressOptions}
            value={stressFilter}
            onChange={setStressFilter}
          />
        </Section>

        <Section title="Check-ins">
          {!loading && filteredEntries.length === 0 ? (
            <EmptyState
              icon="clipboard-outline"
              title="No check-ins in this range"
              subtitle="Try widening the date range, clearing the stress filter, or logging a fresh check-in."
              actionLabel="Check in now"
              onAction={() => navigation.navigate('CheckIn')}
            />
          ) : null}

          {filteredEntries.map((item) => {
            const canMutate = isSameDay(item.createdAt);
            const stressColor =
              item.stress <= 3
                ? colors.success
                : item.stress <= 6
                ? colors.warning
                : colors.danger;
            return (
              <View key={item.id} style={styles.entryCard}>
                <View style={styles.entryHeader}>
                  <Text style={styles.entryMood}>
                    {getFeelingLabel(item)}
                  </Text>
                  <View
                    style={[
                      styles.stressChip,
                      {
                        backgroundColor: stressColor + '15',
                        borderColor: stressColor + '40',
                      },
                    ]}
                  >
                    <Text
                      style={[styles.stressChipText, { color: stressColor }]}
                    >
                      Stress {item.stress}/10
                    </Text>
                  </View>
                </View>

                {item.feelingIntensity ? (
                  <Text style={styles.entryMeta}>
                    Intensity {item.feelingIntensity}/10
                  </Text>
                ) : null}

                <View style={styles.metricsGrid}>
                  <View style={styles.metricItem}>
                    <Text style={styles.metricLabel}>Energy</Text>
                    <Text style={styles.metricValue}>
                      {item.energy || 0}/10
                    </Text>
                  </View>
                  <View style={styles.metricItem}>
                    <Text style={styles.metricLabel}>Sleep Qty</Text>
                    <Text style={styles.metricValue}>
                      {item.sleepQuality || 0}/10
                    </Text>
                  </View>
                  <View style={styles.metricItem}>
                    <Text style={styles.metricLabel}>Sleep Hrs</Text>
                    <Text style={styles.metricValue}>
                      {item.sleepHours || 0}
                    </Text>
                  </View>
                  <View style={styles.metricItem}>
                    <Text style={styles.metricLabel}>Steps</Text>
                    <Text style={styles.metricValue}>
                      {item.steps || 0}
                    </Text>
                  </View>
                  <View style={styles.metricItem}>
                    <Text style={styles.metricLabel}>Water</Text>
                    <Text style={styles.metricValue}>
                      {item.waterIntake || 0}
                    </Text>
                  </View>
                  {item.impactLevel > 0 ? (
                    <View style={styles.metricItem}>
                      <Text style={styles.metricLabel}>Impact</Text>
                      <Text style={styles.metricValue}>
                        {item.impactLevel}/10
                      </Text>
                    </View>
                  ) : null}
                </View>

                {item.stressTag || item.energyTag || item.sleepTag ? (
                  <Text style={styles.entrySub}>
                    Tags:{' '}
                    {[item.stressTag, item.energyTag, item.sleepTag]
                      .filter(Boolean)
                      .join(' · ')}
                  </Text>
                ) : null}
                {item.stressTrend || item.energyTrend || item.sleepTrend ? (
                  <Text style={styles.entrySub}>
                    vs yesterday: Stress {item.stressTrend || '—'} · Energy{' '}
                    {item.energyTrend || '—'} · Sleep{' '}
                    {item.sleepTrend || '—'}
                  </Text>
                ) : null}
                {item.contextTags?.length ? (
                  <Text style={styles.entrySub}>
                    Context: {item.contextTags.join(', ')}
                  </Text>
                ) : null}
                {item.crisisFlag ? (
                  <View style={styles.crisisBadge}>
                    <Ionicons
                      name="warning"
                      size={14}
                      color={colors.danger}
                    />
                    <Text style={styles.crisisBadgeText}>
                      Safety flag raised
                    </Text>
                  </View>
                ) : null}
                {item.notes ? (
                  <Text style={styles.entryNotes}>{item.notes}</Text>
                ) : null}

                <View style={styles.entryFooter}>
                  <Text style={styles.entryDate}>
                    {item.date} · {item.time}
                    {item.updatedAt ? ' · Edited' : ''}
                  </Text>
                  {canMutate ? (
                    <View style={styles.entryActions}>
                      <Pressable onPress={() => openEdit(item)} hitSlop={8}>
                        <Text style={styles.actionLink}>Edit</Text>
                      </Pressable>
                      <Pressable
                        onPress={() => setPendingDeleteId(item.id)}
                        hitSlop={8}
                        style={{ marginLeft: spacing.lg }}
                      >
                        <Text
                          style={[
                            styles.actionLink,
                            { color: colors.danger },
                          ]}
                        >
                          Delete
                        </Text>
                      </Pressable>
                    </View>
                  ) : null}
                </View>
              </View>
            );
          })}
        </Section>
      </ScrollView>

      <Modal transparent visible={!!pendingDeleteId} animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Delete entry?</Text>
            <Text style={styles.modalText}>
              This check-in will be permanently removed.
            </Text>
            <View style={styles.modalActions}>
              <Button
                title="Cancel"
                variant="outline"
                onPress={() => setPendingDeleteId(null)}
              />
              <View style={{ height: spacing.sm }} />
              <Button
                title="Delete"
                variant="danger"
                onPress={confirmDelete}
              />
            </View>
          </View>
        </View>
      </Modal>

      <Modal transparent visible={!!editingEntryId} animationType="slide">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Edit check-in</Text>

            <Text style={styles.modalLabel}>Feeling</Text>
            <TextInput
              value={editMood}
              onChangeText={setEditMood}
              style={styles.modalInput}
              placeholder="How are you feeling?"
              placeholderTextColor={colors.textMuted}
            />

            <Text style={styles.modalLabel}>Stress · {editStress}/10</Text>
            <Slider
              style={{ width: '100%', height: 40 }}
              minimumValue={1}
              maximumValue={10}
              step={1}
              value={editStress}
              onValueChange={setEditStress}
              minimumTrackTintColor={colors.primary}
              maximumTrackTintColor={colors.border}
              thumbTintColor={colors.primary}
            />

            <Text style={styles.modalLabel}>Notes</Text>
            <TextInput
              value={editNotes}
              onChangeText={setEditNotes}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
              style={[styles.modalInput, styles.modalTextarea]}
              placeholder="Update your notes"
              placeholderTextColor={colors.textMuted}
            />

            <View style={styles.modalActions}>
              <Button
                title="Cancel"
                variant="outline"
                onPress={() => setEditingEntryId(null)}
              />
              <View style={{ height: spacing.sm }} />
              <Button title="Save changes" onPress={saveEdit} />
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
    paddingTop: spacing.lg,
    paddingBottom: spacing.xxxl,
  },
  dateKicker: {
    fontSize: type.label,
    color: colors.textSecondary,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  greeting: {
    marginTop: spacing.xs,
    fontSize: type.title,
    fontWeight: '700',
    color: colors.text,
    letterSpacing: -0.5,
    marginBottom: spacing.xl,
  },
  statusCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: radius.lg,
    padding: spacing.lg,
  },
  statusLabel: {
    fontSize: type.caption,
    color: 'rgba(255,255,255,0.7)',
    fontWeight: '600',
    letterSpacing: 1,
  },
  statusValue: {
    marginTop: spacing.xs,
    fontSize: type.heading,
    color: '#FFFFFF',
    fontWeight: '700',
  },
  statusButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  statusButtonText: {
    color: colors.primary,
    fontWeight: '600',
    fontSize: type.bodySmall,
    marginRight: 4,
  },
  statsRow: { flexDirection: 'row', marginTop: spacing.md },
  statFlex: { flex: 1 },
  weeklyCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
  },
  weeklyHead: {
    marginBottom: spacing.md,
  },
  weeklyHeadValue: {
    fontSize: type.title,
    fontWeight: '700',
    color: colors.text,
    letterSpacing: -0.5,
  },
  weeklyHeadUnit: {
    fontSize: type.body,
    fontWeight: '500',
    color: colors.textSecondary,
    letterSpacing: 0,
  },
  weeklyHeadSub: {
    marginTop: 2,
    fontSize: type.caption,
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  weeklyGrid: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.md,
  },
  weeklyItem: {
    flex: 1,
    paddingHorizontal: spacing.xs,
  },
  weeklyItemDivider: {
    borderRightWidth: 1,
    borderRightColor: colors.border,
  },
  weeklyLabel: {
    fontSize: type.caption,
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    fontWeight: '600',
  },
  weeklyValueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.xs,
    gap: spacing.xs,
  },
  weeklyValue: {
    fontSize: type.heading,
    fontWeight: '700',
    color: colors.text,
  },
  weeklyTrend: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.pill,
    gap: 2,
  },
  weeklyTrendText: {
    fontSize: type.caption,
    fontWeight: '700',
  },
  reviewCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
  },
  reviewHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  reviewHeadLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  reviewHeadLabel: {
    fontSize: type.label,
    color: colors.primary,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  reviewRefresh: {
    fontSize: type.bodySmall,
    color: colors.primary,
    fontWeight: '700',
  },
  reviewBody: {
    marginTop: spacing.md,
  },
  reviewBulletRow: {
    flexDirection: 'row',
    marginBottom: spacing.sm,
  },
  reviewBulletDot: {
    width: 16,
    color: colors.primary,
    fontSize: type.body,
    fontWeight: '700',
    lineHeight: 22,
  },
  reviewBulletText: {
    flex: 1,
    fontSize: type.body,
    color: colors.text,
    lineHeight: 22,
  },
  reviewMeta: {
    marginTop: spacing.xs,
    fontSize: type.caption,
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  reviewEmpty: {
    fontSize: type.bodySmall,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  reviewCta: {
    alignSelf: 'flex-start',
    marginTop: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm + 2,
    backgroundColor: colors.primary,
    borderRadius: radius.pill,
  },
  reviewCtaText: {
    color: '#FFFFFF',
    fontSize: type.bodySmall,
    fontWeight: '700',
  },
  reviewError: {
    marginTop: spacing.sm,
    fontSize: type.bodySmall,
    color: colors.danger ?? '#C0392B',
  },
  chartWrap: { marginTop: spacing.md, alignItems: 'center' },
  chart: { borderRadius: radius.md },
  chartEmpty: {
    marginTop: spacing.md,
    padding: spacing.xl,
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chartEmptyText: {
    color: colors.textMuted,
    fontSize: type.bodySmall,
  },
  tooltip: {
    marginTop: spacing.md,
    padding: spacing.md,
    backgroundColor: colors.primarySoft,
    borderRadius: radius.md,
    borderLeftWidth: 3,
    borderLeftColor: colors.primary,
    alignSelf: 'stretch',
  },
  tooltipTitle: {
    color: colors.text,
    fontWeight: '600',
    fontSize: type.body,
  },
  tooltipText: {
    marginTop: 2,
    color: colors.textSecondary,
    fontSize: type.bodySmall,
  },
  moodRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.md,
  },
  moodRowDivider: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  moodName: {
    fontSize: type.body,
    color: colors.text,
    fontWeight: '500',
  },
  moodCount: {
    fontSize: type.body,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  entryCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  entryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  entryMood: {
    fontSize: type.heading,
    fontWeight: '700',
    color: colors.text,
    flex: 1,
  },
  stressChip: {
    borderRadius: radius.pill,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: 4,
  },
  stressChipText: {
    fontSize: type.caption,
    fontWeight: '600',
  },
  entryMeta: {
    marginTop: spacing.xs,
    fontSize: type.bodySmall,
    color: colors.textSecondary,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: spacing.md,
    marginHorizontal: -4,
  },
  metricItem: {
    width: '33.33%',
    paddingHorizontal: 4,
    paddingVertical: spacing.sm,
  },
  metricLabel: {
    fontSize: type.caption,
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  metricValue: {
    fontSize: type.body,
    fontWeight: '600',
    color: colors.text,
    marginTop: 2,
  },
  entrySub: {
    marginTop: spacing.sm,
    fontSize: type.bodySmall,
    color: colors.textSecondary,
  },
  crisisBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    alignSelf: 'flex-start',
    backgroundColor: colors.dangerSoft,
    borderRadius: radius.pill,
  },
  crisisBadgeText: {
    color: colors.danger,
    fontSize: type.caption,
    fontWeight: '600',
    marginLeft: 4,
  },
  entryNotes: {
    marginTop: spacing.md,
    fontSize: type.body,
    color: colors.text,
    lineHeight: 20,
  },
  entryFooter: {
    marginTop: spacing.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  entryDate: {
    fontSize: type.caption,
    color: colors.textMuted,
  },
  entryActions: { flexDirection: 'row' },
  actionLink: {
    fontSize: type.bodySmall,
    fontWeight: '600',
    color: colors.primary,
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
    color: colors.textSecondary,
    fontSize: type.body,
  },
  modalLabel: {
    marginTop: spacing.lg,
    fontSize: type.label,
    color: colors.textSecondary,
    fontWeight: '500',
    marginBottom: spacing.xs,
  },
  modalInput: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    backgroundColor: colors.surface,
    fontSize: type.body,
    color: colors.text,
  },
  modalTextarea: {
    minHeight: 96,
    textAlignVertical: 'top',
  },
  modalActions: {
    marginTop: spacing.xl,
  },
});
