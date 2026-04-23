import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, radius, spacing, type } from '../../theme/tokens';

export default function StatTile({ value, label, unit, accent = false, style }) {
  return (
    <View style={[styles.container, style]}>
      <View style={styles.valueRow}>
        <Text style={[styles.value, accent && styles.accent]} numberOfLines={1}>
          {value}
        </Text>
        {unit ? <Text style={styles.unit}>{unit}</Text> : null}
      </View>
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
  },
  valueRow: { flexDirection: 'row', alignItems: 'baseline' },
  value: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.text,
    letterSpacing: -0.5,
  },
  accent: { color: colors.primary },
  unit: {
    fontSize: type.body,
    color: colors.textSecondary,
    marginLeft: 2,
    fontWeight: '500',
  },
  label: {
    marginTop: spacing.xs,
    fontSize: type.bodySmall,
    color: colors.textSecondary,
  },
});
