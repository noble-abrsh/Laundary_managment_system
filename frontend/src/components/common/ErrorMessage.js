import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { radius, spacing, typography } from '../../constants/theme';
import { useTheme } from '../../context/ThemeContext';
import AppButton from './AppButton';

export default function ErrorMessage({
  title = 'Something went wrong',
  message,
  onRetry,
  retryLabel = 'Try again',
  style,
}) {
  const { colors } = useTheme();
  const styles = createStyles(colors);

  return (
    <View
      accessibilityLiveRegion="assertive"
      style={[styles.container, style]}
    >
      <Text style={styles.title}>{title}</Text>
      {message ? <Text style={styles.message}>{message}</Text> : null}
      {onRetry ? (
        <AppButton
          onPress={onRetry}
          style={styles.button}
          title={retryLabel}
          variant="outline"
        />
      ) : null}
    </View>
  );
}

const createStyles = (colors) => StyleSheet.create({
  container: {
    backgroundColor: colors.dangerLight,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.danger,
    padding: spacing.lg,
  },
  title: {
    ...typography.h3,
    color: colors.danger,
  },
  message: {
    ...typography.bodySmall,
    color: colors.text,
    marginTop: spacing.sm,
  },
  button: {
    alignSelf: 'flex-start',
    marginTop: spacing.lg,
    minHeight: 40,
    paddingVertical: spacing.sm,
  },
});

