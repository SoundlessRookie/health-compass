import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Linking,
  Pressable,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, type, radius } from '../theme/tokens';

const resources = [
  {
    name: '988 Suicide & Crisis Lifeline',
    detail: 'Call or text 988 · available 24/7',
    url: 'tel:988',
    icon: 'call',
  },
  {
    name: 'Crisis Text Line',
    detail: 'Text HOME to 741741',
    url: 'sms:741741',
    icon: 'chatbubble-ellipses',
  },
  {
    name: 'SAMHSA National Helpline',
    detail: '1-800-662-4357 for treatment referrals',
    url: 'tel:18006624357',
    icon: 'medkit',
  },
];

export default function CrisisSupportScreen() {
  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.kicker}>Support</Text>
        <Text style={styles.title}>Get help now</Text>
        <Text style={styles.subtitle}>
          If you're in immediate danger, call emergency services.
        </Text>

        <Pressable
          style={styles.emergencyButton}
          onPress={() => Linking.openURL('tel:911')}
        >
          <View style={styles.emergencyIconWrap}>
            <Ionicons name="warning" size={22} color="#FFFFFF" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.emergencyLabel}>EMERGENCY</Text>
            <Text style={styles.emergencyTitle}>Call 911</Text>
          </View>
          <Ionicons name="arrow-forward" size={22} color="#FFFFFF" />
        </Pressable>

        <Text style={styles.sectionTitle}>Crisis resources</Text>

        {resources.map((r) => (
          <Pressable
            key={r.name}
            style={styles.resourceRow}
            onPress={() => Linking.openURL(r.url)}
          >
            <View style={styles.resourceIcon}>
              <Ionicons name={r.icon} size={20} color={colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.resourceName}>{r.name}</Text>
              <Text style={styles.resourceDetail}>{r.detail}</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
          </Pressable>
        ))}

        <View style={styles.notice}>
          <Text style={styles.noticeText}>
            These resources are free, confidential, and available 24/7. You are not alone.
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
    marginBottom: spacing.xl,
  },
  emergencyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.danger,
    padding: spacing.lg,
    borderRadius: radius.lg,
  },
  emergencyIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  emergencyLabel: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: type.caption,
    fontWeight: '700',
    letterSpacing: 1,
  },
  emergencyTitle: {
    color: '#FFFFFF',
    fontSize: type.heading,
    fontWeight: '700',
  },
  sectionTitle: {
    marginTop: spacing.xl,
    marginBottom: spacing.sm,
    fontSize: type.label,
    color: colors.textMuted,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  resourceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  resourceIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  resourceName: {
    fontSize: type.body,
    color: colors.text,
    fontWeight: '600',
  },
  resourceDetail: {
    marginTop: 2,
    fontSize: type.bodySmall,
    color: colors.textSecondary,
  },
  notice: {
    marginTop: spacing.xl,
    padding: spacing.lg,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  noticeText: {
    color: colors.textSecondary,
    fontSize: type.bodySmall,
    lineHeight: 20,
    textAlign: 'center',
  },
});
