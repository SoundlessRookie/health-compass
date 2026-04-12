import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Pressable,
  ScrollView,
} from 'react-native';
import Slider from '@react-native-community/slider';
import { saveEntry } from '../storage/storage';
import { colors, radius, spacing, type } from '../theme/tokens';
import Card from '../components/ui/Card';
import PrimaryButton from '../components/ui/PrimaryButton';
import { useBanner } from '../context/BannerContext';

const feelingOptions = [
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

const contextOptions = [
  'Work/School',
  'Relationships',
  'Health',
  'Finances',
  'Sleep',
  'Social',
  'Unknown',
];

const trendOptions = ['Better', 'Same', 'Worse'];

export default function CheckInScreen({ navigation }) {
  const showBanner = useBanner();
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
    const selectedFeeling = customFeeling.trim() || primaryFeeling;

    if (!selectedFeeling) {
      setError('Add how you feel first.');
      return;
    }

    const entry = {
      // ##Functional requirement 4: daily check-in includes mood/stress/energy/sleep quality.
      mood: selectedFeeling,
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
      // ##Functional requirement 9: manual physical metrics for users without wearables.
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
    showBanner('Check-in saved!');
    navigation.goBack();
  };

  const toggleContextTag = (tag) => {
    setContextTags((prev) =>
      prev.includes(tag)
        ? prev.filter((value) => value !== tag)
        : [...prev, tag]
    );
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Daily Check-In</Text>
      <Text style={styles.subtitle}>Step {step} of 3</Text>

      {step === 1 ? (
        <Card>
          <Text style={styles.label}>How are you feeling?</Text>
          <Text style={styles.helper}>
            Pick a feeling or type your own.
          </Text>

          <View style={styles.pillRow}>
            {feelingOptions.map((feeling) => (
              <Pressable
                key={feeling}
                onPress={() => {
                  setPrimaryFeeling(feeling);
                  setError('');
                }}
                style={[
                  styles.chip,
                  primaryFeeling === feeling && styles.selected,
                ]}
              >
                <Text style={styles.chipText}>{feeling}</Text>
              </Pressable>
            ))}
          </View>

          <Text style={[styles.label, styles.inputLabel]}>
            Custom feeling
          </Text>
          <TextInput
            value={customFeeling}
            onChangeText={(value) => {
              setCustomFeeling(value);
              setError('');
            }}
            style={styles.input}
            placeholder="Example: drained but optimistic"
            placeholderTextColor={colors.textMuted}
          />

          <Text style={styles.label}>Feeling Intensity: {feelingIntensity}/10</Text>
          <Slider
            style={styles.slider}
            minimumValue={0}
            maximumValue={10}
            step={1}
            value={feelingIntensity}
            onValueChange={setFeelingIntensity}
            minimumTrackTintColor={colors.primary}
            thumbTintColor={colors.primary}
          />

          {error ? <Text style={styles.error}>{error}</Text> : null}
          <PrimaryButton
            title="Next"
            onPress={() => {
              if (!customFeeling.trim() && !primaryFeeling) {
                setError('Pick or enter a feeling to continue.');
                return;
              }
              setStep(2);
            }}
          />
        </Card>
      ) : null}

      {step === 2 ? (
        <Card>
          <Text style={styles.label}>Stress Level: {stress}/10</Text>
          <Text style={styles.helper}>0 none • 5 manageable • 10 extreme</Text>
          <Slider
            style={styles.slider}
            minimumValue={0}
            maximumValue={10}
            step={1}
            value={stress}
            onValueChange={setStress}
            minimumTrackTintColor={colors.primary}
            thumbTintColor={colors.primary}
          />
          <View style={styles.pillRow}>
            {['Restless', 'Pressured', 'Grounded'].map((tag) => (
              <Pressable
                key={tag}
                onPress={() => setStressTag(tag)}
                style={[
                  styles.chip,
                  stressTag === tag && styles.selected,
                ]}
              >
                <Text style={styles.chipText}>{tag}</Text>
              </Pressable>
            ))}
          </View>
          <View style={styles.trendRow}>
            {trendOptions.map((option) => (
              <Pressable
                key={option}
                onPress={() => setStressTrend(option)}
                style={[
                  styles.trend,
                  stressTrend === option && styles.selected,
                ]}
              >
                <Text style={styles.chipText}>{option}</Text>
              </Pressable>
            ))}
          </View>

          <Text style={styles.label}>Energy Level: {energy}/10</Text>
          <Text style={styles.helper}>0 depleted • 5 okay • 10 energized</Text>
          <Slider
            style={styles.slider}
            minimumValue={0}
            maximumValue={10}
            step={1}
            value={energy}
            onValueChange={setEnergy}
            minimumTrackTintColor={colors.primary}
            thumbTintColor={colors.primary}
          />
          <View style={styles.pillRow}>
            {['Focused', 'Fatigued', 'Wired'].map((tag) => (
              <Pressable
                key={tag}
                onPress={() => setEnergyTag(tag)}
                style={[
                  styles.chip,
                  energyTag === tag && styles.selected,
                ]}
              >
                <Text style={styles.chipText}>{tag}</Text>
              </Pressable>
            ))}
          </View>
          <View style={styles.trendRow}>
            {trendOptions.map((option) => (
              <Pressable
                key={option}
                onPress={() => setEnergyTrend(option)}
                style={[
                  styles.trend,
                  energyTrend === option && styles.selected,
                ]}
              >
                <Text style={styles.chipText}>{option}</Text>
              </Pressable>
            ))}
          </View>

          <Text style={styles.label}>Sleep Quality: {sleepQuality}/10</Text>
          <Text style={styles.helper}>0 very poor • 5 average • 10 excellent</Text>
          <Slider
            style={styles.slider}
            minimumValue={0}
            maximumValue={10}
            step={1}
            value={sleepQuality}
            onValueChange={setSleepQuality}
            minimumTrackTintColor={colors.primary}
            thumbTintColor={colors.primary}
          />
          <View style={styles.pillRow}>
            {['Rested', 'Restless', 'Interrupted'].map((tag) => (
              <Pressable
                key={tag}
                onPress={() => setSleepTag(tag)}
                style={[
                  styles.chip,
                  sleepTag === tag && styles.selected,
                ]}
              >
                <Text style={styles.chipText}>{tag}</Text>
              </Pressable>
            ))}
          </View>
          <View style={styles.trendRow}>
            {trendOptions.map((option) => (
              <Pressable
                key={option}
                onPress={() => setSleepTrend(option)}
                style={[
                  styles.trend,
                  sleepTrend === option && styles.selected,
                ]}
              >
                <Text style={styles.chipText}>{option}</Text>
              </Pressable>
            ))}
          </View>

          <PrimaryButton
            title="Back"
            onPress={() => setStep(1)}
            style={styles.secondary}
          />
          <PrimaryButton title="Next" onPress={() => setStep(3)} />
        </Card>
      ) : null}

      {step === 3 ? (
        <Card>
          <Text style={styles.label}>What affected you most today?</Text>
          <View style={styles.pillRow}>
            {contextOptions.map((tag) => (
              <Pressable
                key={tag}
                onPress={() => toggleContextTag(tag)}
                style={[
                  styles.chip,
                  contextTags.includes(tag) && styles.selected,
                ]}
              >
                <Text style={styles.chipText}>{tag}</Text>
              </Pressable>
            ))}
          </View>

          <Text style={styles.label}>Impact on your day: {impactLevel}/10</Text>
          <Slider
            style={styles.slider}
            minimumValue={0}
            maximumValue={10}
            step={1}
            value={impactLevel}
            onValueChange={setImpactLevel}
            minimumTrackTintColor={colors.primary}
            thumbTintColor={colors.primary}
          />

          <Text style={styles.label}>Did you feel unsafe or in crisis today?</Text>
          <View style={styles.trendRow}>
            <Pressable
              onPress={() => setCrisisFlag(false)}
              style={[styles.trend, !crisisFlag && styles.selected]}
            >
              <Text style={styles.chipText}>No</Text>
            </Pressable>
            <Pressable
              onPress={() => setCrisisFlag(true)}
              style={[styles.trend, crisisFlag && styles.selected]}
            >
              <Text style={styles.chipText}>Yes</Text>
            </Pressable>
          </View>

          <Text style={styles.label}>Sleep Hours (manual)</Text>
          <TextInput
            value={sleepHours}
            onChangeText={setSleepHours}
            keyboardType="numeric"
            style={styles.input}
            placeholder="8"
            placeholderTextColor={colors.textMuted}
          />

          <Text style={styles.label}>Steps (manual)</Text>
          <TextInput
            value={steps}
            onChangeText={setSteps}
            keyboardType="numeric"
            style={styles.input}
            placeholder="5000"
            placeholderTextColor={colors.textMuted}
          />

          <Text style={styles.label}>Water Cups (manual)</Text>
          <TextInput
            value={waterIntake}
            onChangeText={setWaterIntake}
            keyboardType="numeric"
            style={styles.input}
            placeholder="6"
            placeholderTextColor={colors.textMuted}
          />

          <Text style={[styles.label, styles.notesLabel]}>Notes (optional)</Text>
          <TextInput
            value={notes}
            onChangeText={setNotes}
            placeholder="What influenced your mood today?"
            multiline
            numberOfLines={4}
            textAlignVertical="top"
            style={styles.notes}
            placeholderTextColor={colors.textMuted}
          />

          <PrimaryButton
            title="Back"
            onPress={() => setStep(2)}
            style={styles.secondary}
          />
          <PrimaryButton title="Save Entry" onPress={handleSave} />
        </Card>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.lg,
    paddingBottom: spacing.xl,
  },
  title: {
    fontSize: type.title,
    color: colors.text,
    fontWeight: '800',
  },
  subtitle: {
    color: colors.primaryDark,
    marginTop: spacing.xs,
    marginBottom: spacing.lg,
    textTransform: 'uppercase',
    letterSpacing: 1,
    fontSize: type.label,
    fontWeight: '700',
  },
  label: {
    marginBottom: spacing.xs,
    fontSize: type.body,
    color: colors.text,
    fontWeight: '700',
  },
  helper: {
    color: colors.textMuted,
    fontSize: type.label,
    marginTop: -2,
    marginBottom: spacing.xs,
  },
  pillRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: spacing.sm,
  },
  chip: {
    padding: spacing.sm,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    marginRight: spacing.xs,
    marginBottom: spacing.xs,
  },
  selected: {
    backgroundColor: '#ffe3db',
    borderColor: '#ffbba9',
  },
  chipText: {
    color: colors.text,
    fontWeight: '600',
    fontSize: type.label,
  },
  trendRow: {
    flexDirection: 'row',
    marginBottom: spacing.sm,
  },
  trend: {
    flex: 1,
    paddingVertical: spacing.xs,
    alignItems: 'center',
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    marginRight: spacing.xs,
  },
  slider: {
    width: '100%',
    height: 40,
    marginBottom: spacing.sm,
  },
  inputLabel: {
    marginTop: spacing.xs,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    backgroundColor: '#ffffff',
    padding: spacing.sm,
    marginBottom: spacing.sm,
    color: colors.text,
  },
  notesLabel: {
    marginTop: spacing.sm,
  },
  notes: {
    minHeight: 100,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    backgroundColor: '#ffffff',
    padding: spacing.sm,
    color: colors.text,
    marginBottom: spacing.sm,
  },
  secondary: {
    backgroundColor: colors.primaryDark,
    marginBottom: spacing.sm,
  },
  error: {
    color: colors.danger,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
});
