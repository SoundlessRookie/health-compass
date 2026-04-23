import React from 'react';
import { Text, StyleSheet } from 'react-native';
import { colors, spacing, type } from '../../theme/tokens';

export default function SectionTitle({ children, style }) {
  return <Text style={[styles.title, style]}>{children}</Text>;
}

const styles = StyleSheet.create({
  title: {
    fontSize: type.label,
    fontWeight: '600',
    color: colors.textMuted,
    marginTop: spacing.xl,
    marginBottom: spacing.md,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
});
