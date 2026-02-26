import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, spacing, type } from '../../theme/tokens';

export default function EmptyState({ title, subtitle }) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.md,
    alignItems: 'center',
    backgroundColor: '#fff5ea',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
  },
  title: {
    fontSize: type.body,
    color: colors.text,
    fontWeight: '700',
    textAlign: 'center',
  },
  subtitle: {
    marginTop: spacing.xs,
    color: colors.textMuted,
    textAlign: 'center',
    lineHeight: 20,
  },
});
