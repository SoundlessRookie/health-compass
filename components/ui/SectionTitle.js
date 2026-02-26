import React from 'react';
import { Text, StyleSheet } from 'react-native';
import { colors, spacing, type } from '../../theme/tokens';

export default function SectionTitle({ children, style }) {
  return <Text style={[styles.title, style]}>{children}</Text>;
}

const styles = StyleSheet.create({
  title: {
    fontSize: type.label,
    fontWeight: '700',
    color: colors.primaryDark,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
});
