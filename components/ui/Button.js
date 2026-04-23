import React from 'react';
import {
  Pressable,
  Text,
  StyleSheet,
  ActivityIndicator,
  View,
} from 'react-native';
import { colors, radius, spacing, type } from '../../theme/tokens';

export default function Button({
  title,
  onPress,
  variant = 'filled',
  size = 'md',
  disabled = false,
  loading = false,
  style,
  leftIcon,
  fullWidth = true,
}) {
  const isFilled = variant === 'filled' || variant === 'danger';

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.base,
        styles[`size_${size}`],
        styles[`variant_${variant}`],
        fullWidth && styles.fullWidth,
        disabled && styles.disabled,
        pressed && !disabled && styles.pressed,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={isFilled ? '#FFFFFF' : colors.primary}
        />
      ) : (
        <View style={styles.inner}>
          {leftIcon ? <View style={styles.iconWrap}>{leftIcon}</View> : null}
          <Text style={[styles.text, styles[`text_${variant}`], styles[`textSize_${size}`]]}>
            {title}
          </Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fullWidth: { alignSelf: 'stretch' },
  size_sm: { paddingVertical: spacing.sm, paddingHorizontal: spacing.lg },
  size_md: { paddingVertical: 14, paddingHorizontal: spacing.lg },
  size_lg: { paddingVertical: spacing.lg, paddingHorizontal: spacing.xl },
  variant_filled: { backgroundColor: colors.primary },
  variant_outline: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: colors.border,
  },
  variant_text: { backgroundColor: 'transparent' },
  variant_danger: { backgroundColor: colors.danger },
  disabled: { opacity: 0.4 },
  pressed: { opacity: 0.85 },
  inner: { flexDirection: 'row', alignItems: 'center' },
  iconWrap: { marginRight: 8 },
  text: { fontWeight: '600' },
  text_filled: { color: '#FFFFFF' },
  text_outline: { color: colors.text },
  text_text: { color: colors.primary },
  text_danger: { color: '#FFFFFF' },
  textSize_sm: { fontSize: type.bodySmall },
  textSize_md: { fontSize: type.body },
  textSize_lg: { fontSize: type.subtitle },
});
