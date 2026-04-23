import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Pressable,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Slider from '@react-native-community/slider';
import { Ionicons } from '@expo/vector-icons';
import { saveEntry } from '../storage/storage';
import { colors, radius, spacing, type } from '../theme/tokens';
import Button from '../components/ui/Button';
import Stepper from '../components/ui/Stepper';

const feelings = [
  'Calm',
  'Anxious',
  'Overwhelmed',
  'Hopeful',
  'Focused',
  'Irritable',
  'Sad',
  'Tired',
  'Grateful',
  'Motivated',
];

const contexts = [
  'Work/School',
  'Relationships',
  'Health',
  'Finances',
  'Sleep',
  'Social',
  'Unknown',
];

const trends = ['Better', 'Same', 'Worse'];

function Chip({ label, active, onPress }) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.chip, active && styles.chipActive]}
    >
      <Text style={[styles.chipText, active && styles.chipTextActive]}>
        {label}
      </Text>
    </Pressable>
  );
}

function TrendChip({ label, active, onPress }) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.trend, active && styles.trendActive]}
    >
      <Text style={[styles.trendText, active && styles.trendTextActive]}>
        {label}
      </Text>
    </Pressable>
  );
}

export default function CheckInScreen({ navigation }) {
  const [step, setStep] = useState(1);
  const [primaryFeeling, setPrimaryFeeling] = useState('');
  const [customFeeling, setCustomFeeling] = useState('');
  const [feelingIntensity, setFeelingIntensity] = useState(5);
  const [stress, setStress] = useState(5);
  const [energy, setEnergy] = useState(5);
  const [sleepQuality, setSleepQuality] = useState(5);
  const [stressTag, setStressTag] = useState('');
  const [energyTag, setEnergyTag] = useState('');
  const [sleepTag, setSleepTag] = useState('');
  const [stressTrend, setStressTrend] = useState('Same');
  const [energyTrend, setEnergyTrend] = useState('Same');
  const [sleepTrend, setSleepTrend] = useState('Same');
  const [impactLevel, setImpactLevel] = useState(5);
  const [contextTags, setContextTags] = useState([]);
  const [crisisFlag, setCrisisFlag] = useState(false);
  const [sleepHours, setSleepHours] = useState('8');
  const [steps, setSteps] = useState('5000');
  const [waterIntake, setWaterIntake] = useState('6');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  const handleSave = async () => {
    const selected = customFeeling.trim() || primaryFeeling;
    if (!selected) {
      setError('Pick or type how you feel first.');
      return;
    }
    const entry = {
      mood: selected,
      primaryFeeling,
      customFeeling: customFeeling.trim(),
      feelingIntensity,
      stress,
      energy,
      sleepQuality,
      stressTag,
      energyTag,
      sleepTag,
      stressTrend,
      energyTrend,
      sleepTrend,
      impactLevel,
      contextTags,
      crisisFlag,
      sleepHours: Number(sleepHours) || 0,
      steps: Number(steps) || 0,
      waterIntake: Number(waterIntake) || 0,
      notes: notes.trim(),
      createdAt: new Date().toISOString(),
      date: new Date().toLocaleDateString(),
      time: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      }),
    };
    await saveEntry(entry);
    navigation.goBack();
  };

  const toggleContext = (tag) => {
    setContextTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <View style={styles.topBar}>
        <Pressable
          onPress={() => navigation.goBack()}
          style={styles.back}
          hitSlop={12}
        >
          <Ionicons name="close" size={26} color={colors.text} />
        </Pressable>
        <Text style={styles.topTitle}>Daily check-in</Text>
        <View style={{ width: 26 }} />
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <Stepper current={step} total={3} />

        {step === 1 ? (
          <>
            <Text style={styles.stepTitle}>How are you feeling?</Text>
            <Text style={styles.stepSub}>
              Choose one or type your own.
            </Text>

            <View style={styles.chipRow}>
              {feelings.map((f) => (
                <Chip
                  key={f}
                  label={f}
                  active={primaryFeeling === f}
                  onPress={() => {
                    setPrimaryFeeling(f);
                    setError('');
                  }}
                />
              ))}
            </View>

            <Text style={styles.fieldLabel}>Or write your own</Text>
            <TextInput
              value={customFeeling}
              onChangeText={(v) => {
                setCustomFeeling(v);
                setError('');
              }}
              style={styles.input}
              placeholder="e.g. drained but hopeful"
              placeholderTextColor={colors.textMuted}
            />

            <Text style={styles.fieldLabel}>
              Intensity · {feelingIntensity}/10
            </Text>
            <Slider
              style={styles.slider}
              minimumValue={0}
              maximumValue={10}
              step={1}
              value={feelingIntensity}
              onValueChange={setFeelingIntensity}
              minimumTrackTintColor={colors.primary}
              maximumTrackTintColor={colors.border}
              thumbTintColor={colors.primary}
            />

            {error ? <Text style={styles.error}>{error}</Text> : null}
          </>
        ) : null}

        {step === 2 ? (
          <>
            <Text style={styles.stepTitle}>Body & mind signals</Text>
            <Text style={styles.stepSub}>
              How are you doing physically today?
            </Text>

            <View style={styles.metricBlock}>
              <Text style={styles.fieldLabel}>Stress · {stress}/10</Text>
              <Text style={styles.helper}>0 none · 10 extreme</Text>
              <Slider
                style={styles.slider}
                minimumValue={0}
                maximumValue={10}
                step={1}
                value={stress}
                onValueChange={setStress}
                minimumTrackTintColor={colors.primary}
                maximumTrackTintColor={colors.border}
                thumbTintColor={colors.primary}
              />
              <View style={styles.chipRow}>
                {['Restless', 'Pressured', 'Grounded'].map((t) => (
                  <Chip
                    key={t}
                    label={t}
                    active={stressTag === t}
                    onPress={() => setStressTag(t)}
                  />
                ))}
              </View>
              <View style={styles.trendRow}>
                {trends.map((t) => (
                  <TrendChip
                    key={t}
                    label={t}
                    active={stressTrend === t}
                    onPress={() => setStressTrend(t)}
                  />
                ))}
              </View>
            </View>

            <View style={styles.metricBlock}>
              <Text style={styles.fieldLabel}>Energy · {energy}/10</Text>
              <Text style={styles.helper}>0 depleted · 10 energized</Text>
              <Slider
                style={styles.slider}
                minimumValue={0}
                maximumValue={10}
                step={1}
                value={energy}
                onValueChange={setEnergy}
                minimumTrackTintColor={colors.primary}
                maximumTrackTintColor={colors.border}
                thumbTintColor={colors.primary}
              />
              <View style={styles.chipRow}>
                {['Focused', 'Fatigued', 'Wired'].map((t) => (
                  <Chip
                    key={t}
                    label={t}
                    active={energyTag === t}
                    onPress={() => setEnergyTag(t)}
                  />
                ))}
              </View>
              <View style={styles.trendRow}>
                {trends.map((t) => (
                  <TrendChip
                    key={t}
                    label={t}
                    active={energyTrend === t}
                    onPress={() => setEnergyTrend(t)}
                  />
                ))}
              </View>
            </View>

            <View style={styles.metricBlock}>
              <Text style={styles.fieldLabel}>
                Sleep quality · {sleepQuality}/10
              </Text>
              <Text style={styles.helper}>0 very poor · 10 excellent</Text>
              <Slider
                style={styles.slider}
                minimumValue={0}
                maximumValue={10}
                step={1}
                value={sleepQuality}
                onValueChange={setSleepQuality}
                minimumTrackTintColor={colors.primary}
                maximumTrackTintColor={colors.border}
                thumbTintColor={colors.primary}
              />
              <View style={styles.chipRow}>
                {['Rested', 'Restless', 'Interrupted'].map((t) => (
                  <Chip
                    key={t}
                    label={t}
                    active={sleepTag === t}
                    onPress={() => setSleepTag(t)}
                  />
                ))}
              </View>
              <View style={styles.trendRow}>
                {trends.map((t) => (
                  <TrendChip
                    key={t}
                    label={t}
                    active={sleepTrend === t}
                    onPress={() => setSleepTrend(t)}
                  />
                ))}
              </View>
            </View>
          </>
        ) : null}

        {step === 3 ? (
          <>
            <Text style={styles.stepTitle}>Context & habits</Text>
            <Text style={styles.stepSub}>
              A few more details and we're done.
            </Text>

            <Text style={styles.fieldLabel}>What influenced you?</Text>
            <View style={styles.chipRow}>
              {contexts.map((c) => (
                <Chip
                  key={c}
                  label={c}
                  active={contextTags.includes(c)}
                  onPress={() => toggleContext(c)}
                />
              ))}
            </View>

            <Text style={styles.fieldLabel}>
              Impact on your day · {impactLevel}/10
            </Text>
            <Slider
              style={styles.slider}
              minimumValue={0}
              maximumValue={10}
              step={1}
              value={impactLevel}
              onValueChange={setImpactLevel}
              minimumTrackTintColor={colors.primary}
              maximumTrackTintColor={colors.border}
              thumbTintColor={colors.primary}
            />

            <Text style={styles.fieldLabel}>
              Did you feel unsafe or in crisis today?
            </Text>
            <View style={styles.trendRow}>
              <TrendChip
                label="No"
                active={!crisisFlag}
                onPress={() => setCrisisFlag(false)}
              />
              <TrendChip
                label="Yes"
                active={crisisFlag}
                onPress={() => setCrisisFlag(true)}
              />
            </View>

            <View style={styles.numericRow}>
              <View style={styles.numericField}>
                <Text style={styles.fieldLabel}>Sleep hrs</Text>
                <TextInput
                  value={sleepHours}
                  onChangeText={setSleepHours}
                  keyboardType="numeric"
                  style={styles.input}
                  placeholder="8"
                  placeholderTextColor={colors.textMuted}
                />
              </View>
              <View
                style={[styles.numericField, { marginLeft: spacing.md }]}
              >
                <Text style={styles.fieldLabel}>Steps</Text>
                <TextInput
                  value={steps}
                  onChangeText={setSteps}
                  keyboardType="numeric"
                  style={styles.input}
                  placeholder="5000"
                  placeholderTextColor={colors.textMuted}
                />
              </View>
              <View
                style={[styles.numericField, { marginLeft: spacing.md }]}
              >
                <Text style={styles.fieldLabel}>Water</Text>
                <TextInput
                  value={waterIntake}
                  onChangeText={setWaterIntake}
                  keyboardType="numeric"
                  style={styles.input}
                  placeholder="6"
                  placeholderTextColor={colors.textMuted}
                />
              </View>
            </View>

            <Text style={styles.fieldLabel}>Notes (optional)</Text>
            <TextInput
              value={notes}
              onChangeText={setNotes}
              placeholder="What influenced your mood today?"
              placeholderTextColor={colors.textMuted}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
              style={[styles.input, styles.textarea]}
            />
          </>
        ) : null}
      </ScrollView>

      <View style={styles.footer}>
        {step > 1 ? (
          <Pressable
            onPress={() => setStep(step - 1)}
            style={styles.backBtn}
            hitSlop={8}
          >
            <Ionicons name="chevron-back" size={18} color={colors.text} />
            <Text style={styles.backBtnText}>Back</Text>
          </Pressable>
        ) : (
          <View style={styles.backBtn} />
        )}

        {step < 3 ? (
          <Button
            title="Continue"
            onPress={() => {
              if (
                step === 1 &&
                !customFeeling.trim() &&
                !primaryFeeling
              ) {
                setError('Pick or type a feeling to continue.');
                return;
              }
              setStep(step + 1);
            }}
            fullWidth={false}
            style={styles.nextBtn}
          />
        ) : (
          <Button
            title="Save check-in"
            onPress={handleSave}
            fullWidth={false}
            style={styles.nextBtn}
          />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
  },
  back: { padding: 4 },
  topTitle: {
    fontSize: type.body,
    fontWeight: '600',
    color: colors.text,
  },
  content: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    paddingBottom: spacing.xxxl,
  },
  stepTitle: {
    fontSize: type.title,
    fontWeight: '700',
    color: colors.text,
    letterSpacing: -0.5,
  },
  stepSub: {
    marginTop: spacing.xs,
    marginBottom: spacing.lg,
    fontSize: type.body,
    color: colors.textSecondary,
  },
  fieldLabel: {
    fontSize: type.label,
    color: colors.textSecondary,
    fontWeight: '500',
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  helper: {
    marginTop: -spacing.xs,
    marginBottom: spacing.sm,
    fontSize: type.caption,
    color: colors.textMuted,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  chip: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
    marginRight: spacing.sm,
    marginBottom: spacing.sm,
  },
  chipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipText: {
    fontSize: type.bodySmall,
    color: colors.text,
    fontWeight: '500',
  },
  chipTextActive: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  trendRow: {
    flexDirection: 'row',
    marginTop: spacing.sm,
  },
  trend: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
    marginRight: spacing.sm,
  },
  trendActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
  },
  trendText: {
    fontSize: type.bodySmall,
    color: colors.text,
    fontWeight: '500',
  },
  trendTextActive: {
    color: colors.primary,
    fontWeight: '600',
  },
  slider: { width: '100%', height: 40, marginBottom: spacing.sm },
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
  textarea: {
    minHeight: 110,
    textAlignVertical: 'top',
  },
  metricBlock: {
    marginTop: spacing.lg,
    paddingTop: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  numericRow: {
    flexDirection: 'row',
    marginTop: spacing.sm,
  },
  numericField: { flex: 1 },
  error: {
    marginTop: spacing.md,
    fontSize: type.bodySmall,
    color: colors.danger,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.background,
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    minWidth: 90,
  },
  backBtnText: {
    marginLeft: 2,
    fontSize: type.body,
    color: colors.text,
    fontWeight: '500',
  },
  nextBtn: {
    paddingHorizontal: spacing.xl,
  },
});
