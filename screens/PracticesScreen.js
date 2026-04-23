import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, spacing, type } from '../theme/tokens';
import Section from '../components/ui/Section';

const TOOLS = [
  {
    id: 'Breathing',
    icon: 'sync-circle-outline',
    title: 'Box Breathing',
    subtitle: '4 seconds in · hold · out · hold · 2 min',
    group: 'Quick tools',
  },
  {
    id: 'Grounding',
    icon: 'earth-outline',
    title: '5-4-3-2-1 Grounding',
    subtitle: 'Reconnect with your senses when overwhelmed',
    group: 'Quick tools',
  },
  {
    id: 'ThoughtRecord',
    icon: 'create-outline',
    title: 'Thought Record',
    subtitle: 'A guided 4-step CBT worksheet',
    group: 'Reflective',
  },
  {
    id: 'CognitiveDistortions',
    icon: 'library-outline',
    title: 'Cognitive Distortions',
    subtitle: '10 common patterns to watch for in your thinking',
    group: 'Reference',
  },
];

export default function PracticesScreen({ navigation }) {
  const groups = ['Quick tools', 'Reflective', 'Reference'];

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.kicker}>Practice</Text>
        <Text style={styles.title}>CBT Toolkit</Text>
        <Text style={styles.subtitle}>
          Science-backed techniques for managing stress, anxious thoughts, and
          difficult moments.
        </Text>

        <Pressable
          onPress={() => navigation.navigate('Coach')}
          style={styles.featuredCard}
        >
          <View style={styles.featuredIcon}>
            <Ionicons name="sparkles" size={22} color="#fff" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.featuredTitle}>Talk to AI Coach</Text>
            <Text style={styles.featuredSub}>
              A private, judgment-free chat trained in CBT & mindfulness.
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color="#fff" />
        </Pressable>

        {groups.map((group) => (
          <Section key={group} title={group}>
            <View style={styles.card}>
              {TOOLS.filter((t) => t.group === group).map((tool, idx, arr) => (
                <Pressable
                  key={tool.id}
                  onPress={() => navigation.navigate(tool.id)}
                  style={[
                    styles.row,
                    idx < arr.length - 1 && styles.rowDivider,
                  ]}
                >
                  <View style={styles.iconWrap}>
                    <Ionicons
                      name={tool.icon}
                      size={20}
                      color={colors.primary}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.rowTitle}>{tool.title}</Text>
                    <Text style={styles.rowSub}>{tool.subtitle}</Text>
                  </View>
                  <Ionicons
                    name="chevron-forward"
                    size={18}
                    color={colors.textMuted}
                  />
                </Pressable>
              ))}
            </View>
          </Section>
        ))}

        <View style={styles.disclaimer}>
          <Text style={styles.disclaimerText}>
            These exercises are educational and are not a substitute for
            professional care. If you're in crisis, tap the Support tab.
          </Text>
        </View>
      </ScrollView>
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
  kicker: {
    fontSize: type.label,
    color: colors.primary,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1.5,
  },
  title: {
    marginTop: spacing.xs,
    fontSize: type.title,
    fontWeight: '700',
    color: colors.text,
    letterSpacing: -0.5,
  },
  subtitle: {
    marginTop: spacing.sm,
    fontSize: type.body,
    color: colors.textSecondary,
    lineHeight: 22,
    marginBottom: spacing.md,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  featuredCard: {
    marginTop: spacing.lg,
    marginBottom: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: radius.lg,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.lg,
  },
  featuredIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  featuredTitle: {
    fontSize: type.body,
    color: '#fff',
    fontWeight: '700',
  },
  featuredSub: {
    marginTop: 2,
    fontSize: type.bodySmall,
    color: 'rgba(255,255,255,0.85)',
    lineHeight: 18,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.lg,
  },
  rowDivider: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  rowTitle: {
    fontSize: type.body,
    color: colors.text,
    fontWeight: '600',
  },
  rowSub: {
    marginTop: 2,
    fontSize: type.bodySmall,
    color: colors.textSecondary,
  },
  disclaimer: {
    marginTop: spacing.xl,
    padding: spacing.lg,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  disclaimerText: {
    color: colors.textSecondary,
    fontSize: type.bodySmall,
    lineHeight: 20,
    textAlign: 'center',
  },
});
