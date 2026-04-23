import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, type, radius } from '../../theme/tokens';

// Richer empty state: supports an optional icon and a call-to-action button.
// Usage:
//   <EmptyState icon="book-outline" title="Nothing yet" subtitle="..." />
//   <EmptyState icon="sparkles" title="..." actionLabel="Try it" onAction={fn} />
export default function EmptyState({ icon, title, subtitle, actionLabel, onAction }) {
  return (
    <View style={styles.container}>
      {icon ? (
        <View style={styles.iconWrap}>
          <Ionicons name={icon} size={24} color={colors.primary} />
        </View>
      ) : null}
      <Text style={styles.title}>{title}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      {actionLabel && onAction ? (
        <Pressable onPress={onAction} style={styles.actionBtn}>
          <Text style={styles.actionText}>{actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: spacing.xxl,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  iconWrap: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  title: {
    fontSize: type.body,
    color: colors.text,
    fontWeight: '600',
    textAlign: 'center',
  },
  subtitle: {
    marginTop: spacing.xs,
    color: colors.textSecondary,
    textAlign: 'center',
    fontSize: type.bodySmall,
    lineHeight: 18,
    maxWidth: 280,
  },
  actionBtn: {
    marginTop: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm + 2,
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
  },
  actionText: {
    color: '#FFFFFF',
    fontSize: type.bodySmall,
    fontWeight: '700',
  },
});
