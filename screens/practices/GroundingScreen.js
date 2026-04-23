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
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, spacing, type } from '../../theme/tokens';
import Button from '../../components/ui/Button';
import Stepper from '../../components/ui/Stepper';

const STEPS = [
  { count: 5, sense: 'see', prompt: 'Name 5 things you can see' },
  { count: 4, sense: 'hear', prompt: 'Name 4 things you can hear' },
  { count: 3, sense: 'feel', prompt: 'Name 3 things you can physically feel' },
  { count: 2, sense: 'smell', prompt: 'Name 2 things you can smell' },
  { count: 1, sense: 'taste', prompt: 'Name 1 thing you can taste' },
];

export default function GroundingScreen({ navigation }) {
  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState(
    STEPS.map((s) => Array(s.count).fill(''))
  );
  const [done, setDone] = useState(false);

  const setAnswer = (stepIdx, itemIdx, value) => {
    setAnswers((prev) => {
      const next = prev.map((arr) => [...arr]);
      next[stepIdx][itemIdx] = value;
      return next;
    });
  };

  const step = STEPS[stepIndex];
  const isLast = stepIndex === STEPS.length - 1;

  if (done) {
    return (
      <SafeAreaView style={styles.root} edges={['top']}>
        <View style={styles.header}>
          <Pressable onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Ionicons name="chevron-back" size={22} color={colors.text} />
          </Pressable>
          <Text style={styles.headerTitle}>5-4-3-2-1 Grounding</Text>
          <View style={{ width: 32 }} />
        </View>
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.doneCard}>
            <View style={styles.doneIcon}>
              <Ionicons name="checkmark" size={32} color={colors.primary} />
            </View>
            <Text style={styles.doneTitle}>You're grounded</Text>
            <Text style={styles.doneBody}>
              Take a slow breath. Notice how your body feels right now compared
              to when you started.
            </Text>
            <Button
              title="Done"
              onPress={() => navigation.goBack()}
              style={{ marginTop: spacing.lg }}
            />
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={22} color={colors.text} />
        </Pressable>
        <Text style={styles.headerTitle}>5-4-3-2-1 Grounding</Text>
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
          <Text style={styles.prompt}>{step.prompt}</Text>
          <Text style={styles.subtitle}>
            Go slowly. Pay attention to each one.
          </Text>

          <View style={styles.card}>
            {Array.from({ length: step.count }).map((_, i) => (
              <TextInput
                key={i}
                value={answers[stepIndex][i]}
                onChangeText={(v) => setAnswer(stepIndex, i, v)}
                placeholder={`${i + 1}. Something you can ${step.sense}`}
                placeholderTextColor={colors.textMuted}
                style={[
                  styles.input,
                  i < step.count - 1 && styles.inputDivider,
                ]}
              />
            ))}
          </View>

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
              title={isLast ? 'Finish' : 'Next'}
              onPress={() => {
                if (isLast) setDone(true);
                else setStepIndex((i) => i + 1);
              }}
              fullWidth={false}
              style={{ minWidth: 140 }}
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
  prompt: {
    marginTop: spacing.xl,
    fontSize: type.title,
    fontWeight: '700',
    color: colors.text,
    letterSpacing: -0.5,
  },
  subtitle: {
    marginTop: spacing.sm,
    fontSize: type.body,
    color: colors.textSecondary,
    marginBottom: spacing.lg,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.lg,
  },
  input: {
    paddingVertical: spacing.lg,
    fontSize: type.body,
    color: colors.text,
  },
  inputDivider: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  footer: {
    marginTop: spacing.xl,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  doneCard: {
    marginTop: spacing.xxl,
    padding: spacing.xl,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  doneIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  doneTitle: {
    fontSize: type.heading,
    fontWeight: '700',
    color: colors.text,
    marginBottom: spacing.sm,
  },
  doneBody: {
    fontSize: type.body,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
  },
});
