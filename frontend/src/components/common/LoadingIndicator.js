import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { spacing, typography } from '../../constants/theme';
import { useTheme } from '../../context/ThemeContext';

export default function LoadingIndicator({
  message = 'Loading...',
  fullScreen = false,
  size = 'large',
  color,
  style,
}) {
  const { colors } = useTheme();
  const styles = createStyles(colors);

  return (
    <View
      accessibilityLiveRegion="polite"
      style={[fullScreen ? styles.fullScreen : styles.inline, style]}
    >
      <ActivityIndicator color={color || colors.primary} size={size} />
      {message ? <Text style={styles.message}>{message}</Text> : null}
    </View>
  );
}

const createStyles = (colors) => StyleSheet.create({
  inline: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  fullScreen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
    padding: spacing.xl,
  },
  message: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    marginTop: spacing.md,
    textAlign: 'center',
  },
});

