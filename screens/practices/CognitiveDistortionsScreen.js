import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, spacing, type } from '../../theme/tokens';

const DISTORTIONS = [
  {
    name: 'All-or-Nothing Thinking',
    description:
      'Seeing things in black-and-white categories. If your performance falls short of perfect, you see yourself as a total failure.',
    example: '"I missed one question on the exam, so I failed."',
  },
  {
    name: 'Overgeneralization',
    description:
      'Drawing a broad conclusion from a single negative event — treating one setback as a never-ending pattern.',
    example: '"I didn\'t get that job — I\'ll never find one."',
  },
  {
    name: 'Mental Filter',
    description:
      'Picking out a single negative detail and dwelling on it exclusively, so your view of reality darkens.',
    example:
      '"I got great feedback, but my boss mentioned one thing I could improve — the whole review was bad."',
  },
  {
    name: 'Disqualifying the Positive',
    description:
      'Rejecting positive experiences by insisting they "don\'t count" for one reason or another.',
    example: '"They only complimented me to be polite."',
  },
  {
    name: 'Jumping to Conclusions',
    description:
      'Making a negative interpretation without real evidence. Two forms: mind reading ("I know what they\'re thinking") and fortune telling ("I know how this will turn out").',
    example: '"She didn\'t text back — she must be upset with me."',
  },
  {
    name: 'Magnification / Minimization',
    description:
      'Blowing up the importance of negatives (your mistakes, others\' strengths) while shrinking the positives (your strengths, others\' flaws).',
    example:
      '"My small error will ruin everything — and my successes are no big deal."',
  },
  {
    name: 'Emotional Reasoning',
    description:
      'Taking your emotions as evidence for the truth. "I feel it, therefore it must be true."',
    example: '"I feel like a fraud, so I must actually be one."',
  },
  {
    name: 'Should Statements',
    description:
      'Using "should," "must," or "ought" to motivate yourself. The emotional cost is guilt; when directed at others, it produces anger and frustration.',
    example: '"I should never feel this anxious."',
  },
  {
    name: 'Labeling',
    description:
      'Attaching a negative label to yourself or others instead of describing the specific behavior or error.',
    example: '"I made a mistake" becomes "I\'m a loser."',
  },
  {
    name: 'Personalization',
    description:
      'Seeing yourself as the cause of some negative external event for which you were not primarily responsible.',
    example: '"My friend is in a bad mood — I must have done something."',
  },
];

export default function CognitiveDistortionsScreen({ navigation }) {
  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={22} color={colors.text} />
        </Pressable>
        <Text style={styles.headerTitle}>Cognitive Distortions</Text>
        <View style={{ width: 32 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.intro}>
          These are common thinking patterns that can make difficult situations
          feel worse than they are. Spotting them is the first step toward
          reframing.
        </Text>

        {DISTORTIONS.map((d, idx) => (
          <View key={d.name} style={styles.item}>
            <Text style={styles.index}>{String(idx + 1).padStart(2, '0')}</Text>
            <Text style={styles.name}>{d.name}</Text>
            <Text style={styles.description}>{d.description}</Text>
            <Text style={styles.exampleLabel}>Example</Text>
            <Text style={styles.example}>{d.example}</Text>
          </View>
        ))}

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Adapted from Dr. David Burns' work on cognitive behavioral therapy.
          </Text>
        </View>
      </ScrollView>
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
  intro: {
    fontSize: type.body,
    color: colors.textSecondary,
    lineHeight: 22,
    marginBottom: spacing.xl,
  },
  item: {
    marginBottom: spacing.xl,
    paddingBottom: spacing.xl,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  index: {
    fontSize: type.caption,
    color: colors.primary,
    fontWeight: '700',
    letterSpacing: 2,
    marginBottom: spacing.xs,
  },
  name: {
    fontSize: type.heading,
    fontWeight: '700',
    color: colors.text,
    letterSpacing: -0.3,
    marginBottom: spacing.sm,
  },
  description: {
    fontSize: type.body,
    color: colors.textSecondary,
    lineHeight: 22,
    marginBottom: spacing.md,
  },
  exampleLabel: {
    fontSize: type.caption,
    color: colors.textMuted,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: spacing.xs,
  },
  example: {
    fontSize: type.bodySmall,
    color: colors.text,
    fontStyle: 'italic',
    lineHeight: 20,
  },
  footer: {
    marginTop: spacing.md,
    paddingTop: spacing.lg,
  },
  footerText: {
    fontSize: type.bodySmall,
    color: colors.textMuted,
    textAlign: 'center',
    fontStyle: 'italic',
  },
});
