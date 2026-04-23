import React from 'react';
import { View, Pressable, Text, StyleSheet, Platform } from 'react-native';
import { colors, radius, spacing, type } from '../../theme/tokens';

export default function SegmentedControl({ options, value, onChange }) {
  return (
    <View style={styles.container}>
      {options.map((option) => {
        const active = value === option.key;
        return (
          <Pressable
            key={option.key}
            onPress={() => onChange(option.key)}
            style={[styles.segment, active && styles.segmentActive]}
          >
            <Text style={[styles.text, active && styles.textActive]}>
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceElevated,
    borderRadius: radius.md,
    padding: 3,
  },
  segment: {
    flex: 1,
    paddingVertical: spacing.sm,
    alignItems: 'center',
    borderRadius: radius.sm,
  },
  segmentActive: {
    backgroundColor: colors.background,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOpacity: 0.08,
        shadowOffset: { width: 0, height: 1 },
        shadowRadius: 2,
      },
      android: { elevation: 1 },
      web: {
        boxShadow: '0 1px 2px rgba(0,0,0,0.08)',
      },
    }),
  },
  text: {
    fontSize: type.bodySmall,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  textActive: {
    color: colors.text,
    fontWeight: '600',
  },
});
