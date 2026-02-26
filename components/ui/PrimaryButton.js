import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import { colors, radius, spacing, type } from '../../theme/tokens';

export default function PrimaryButton({
  title,
  onPress,
  disabled = false,
  style,
}) {
  return (
    <TouchableOpacity
      style={[styles.button, disabled && styles.disabled, style]}
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.85}
    >
      <Text style={styles.text}>{title}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: colors.primary,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#00000010',
    shadowColor: '#8f3a26',
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 8 },
    shadowRadius: 14,
    elevation: 2,
  },
  disabled: {
    backgroundColor: colors.primaryDark,
    opacity: 0.45,
  },
  text: {
    color: '#fffaf3',
    fontSize: type.body,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
});
