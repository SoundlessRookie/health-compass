import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Slider from '@react-native-community/slider';
import { colors, radius, spacing, type } from '../../theme/tokens';
import Button from '../../components/ui/Button';
import Stepper from '../../components/ui/Stepper';
import { saveJournalEntry } from '../../storage/storage';

const STEPS = [
  {
    key: 'situation',
    title: 'What happened?',
    helper: 'Describe the situation — who, what, where, when. Stick to facts.',
    placeholder: 'e.g. My presentation got pushed to next week with no reason…',
  },
  {
    key: 'thought',
    title: 'What went through your mind?',
    helper: 'The automatic thought. How strongly do you believe it right now?',
    placeholder: 'e.g. They think my work isn\'t good enough.',
    includeIntensity: true,
  },
  {
    key: 'evidenceFor',
    title: 'Evidence that supports the thought',
    helper: 'Be specific and factual.',
    placeholder: 'e.g. My manager gave short feedback last time…',
  },
  {
    key: 'evidenceAgainst',
    title: 'Evidence that contradicts the thought',
    helper: 'What facts suggest the thought might not be fully true?',
    placeholder: 'e.g. The reschedule came from a client conflict…',
  },
  {
    key: 'balanced',
    title: 'A more balanced thought',
    helper:
      'Given both sides, what\'s a fairer take? How strongly do you believe the first thought now?',
    placeholder: 'e.g. The delay is probably logistical, not a verdict on me.',
    includeIntensity: true,
    intensityKey: 'intensityAfter',
  },
];

const initialAnswers = () => {
  const map = {
    situation: '',
    thought: '',
    evidenceFor: '',
    evidenceAgainst: '',
    balanced: '',
    intensity: 5,
    intensityAfter: 5,
  };
  return map;
};

export default function ThoughtRecordScreen({ navigation }) {
  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState(initialAnswers());
  const step = STEPS[stepIndex];
  const isLast = stepIndex === STEPS.length - 1;

  const setField = (key, value) =>
    setAnswers((prev) => ({ ...prev, [key]: value }));

  const handleSave = async () => {
    const content = [
      'Thought Record',
      '',
      `Situation: ${answers.situation || '—'}`,
      '',
      `Automatic thought: ${answers.thought || '—'}`,
      `Belief before: ${answers.intensity}/10`,
      '',
      `Evidence for: ${answers.evidenceFor || '—'}`,
      '',
      `Evidence against: ${answers.evidenceAgainst || '—'}`,
      '',
      `Balanced thought: ${answers.balanced || '—'}`,
      `Belief after: ${answers.intensityAfter}/10`,
    ].join('\n');

    try {
      await saveJournalEntry(content);
      Alert.alert('Saved', 'Your thought record was saved to Journal.', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (e) {
      Alert.alert('Could not save', e.message || 'Please try again.');
    }
  };

  const intensityKey = step.intensityKey || 'intensity';
  const canAdvance = !!answers[step.key]?.trim();

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={22} color={colors.text} />
        </Pressable>
        <Text style={styles.headerTitle}>Thought Record</Text>
        <View style={{ width: 32 }} />
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          <Stepper current={stepIndex + 1} total={STEPS.length} />
          <Text style={styles.title}>{step.title}</Text>
          <Text style={styles.helper}>{step.helper}</Text>

          <View style={styles.card}>
            <TextInput
              value={answers[step.key]}
              onChangeText={(v) => setField(step.key, v)}
              placeholder={step.placeholder}
              placeholderTextColor={colors.textMuted}
              multiline
              style={styles.textarea}
            />
          </View>

          {step.includeIntensity && (
            <View style={styles.sliderCard}>
              <View style={styles.sliderHead}>
                <Text style={styles.sliderLabel}>
                  {intensityKey === 'intensityAfter'
                    ? 'Belief in the original thought now'
                    : 'How strongly do you believe this thought?'}
                </Text>
                <Text style={styles.sliderValue}>
                  {answers[intensityKey]}/10
                </Text>
              </View>
              <Slider
                minimumValue={0}
                maximumValue={10}
                step={1}
                value={answers[intensityKey]}
                onValueChange={(v) => setField(intensityKey, v)}
                minimumTrackTintColor={colors.primary}
                maximumTrackTintColor={colors.border}
                thumbTintColor={colors.primary}
              />
              <View style={styles.scaleRow}>
                <Text style={styles.scaleText}>Not at all</Text>
                <Text style={styles.scaleText}>Completely</Text>
              </View>
            </View>
          )}

          <View style={styles.footer}>
            {stepIndex > 0 ? (
              <Button
                title="Back"
                onPress={() => setStepIndex((i) => i - 1)}
                variant="outline"
                fullWidth={false}
                style={{ minWidth: 100 }}
              />
            ) : (
              <View />
            )}
            <Button
              title={isLast ? 'Save to Journal' : 'Next'}
              onPress={() => {
                if (isLast) handleSave();
                else setStepIndex((i) => i + 1);
              }}
              disabled={!canAdvance}
              fullWidth={false}
              style={{ minWidth: 160 }}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  backBtn: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: type.subtitle,
    fontWeight: '600',
    color: colors.text,
  },
  content: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xl,
    paddingBottom: spacing.xxxl,
  },
  title: {
    fontSize: type.heading,
    fontWeight: '700',
    color: colors.text,
    letterSpacing: -0.3,
  },
  helper: {
    marginTop: spacing.sm,
    fontSize: type.bodySmall,
    color: colors.textSecondary,
    lineHeight: 20,
    marginBottom: spacing.lg,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
  },
  textarea: {
    minHeight: 140,
    fontSize: type.body,
    color: colors.text,
    textAlignVertical: 'top',
    lineHeight: 22,
  },
  sliderCard: {
    marginTop: spacing.lg,
    padding: spacing.lg,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  sliderHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  sliderLabel: {
    flex: 1,
    fontSize: type.bodySmall,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  sliderValue: {
    fontSize: type.body,
    fontWeight: '700',
    color: colors.primary,
  },
  scaleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.xs,
  },
  scaleText: {
    fontSize: type.caption,
    color: colors.textMuted,
  },
  footer: {
    marginTop: spacing.xl,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
});
