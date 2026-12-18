import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing, typography } from '../../constants/theme';
import AppButton from '../common/AppButton';

export default function QuickAction({
  title,
  description,
  onPress,
  disabled = false,
  unavailable = false,
}) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.description}>
        {unavailable ? 'Unavailable: the backend has no payment endpoint.' : description}
      </Text>
      <AppButton
        disabled={disabled}
        onPress={onPress}
        style={styles.button}
        title={unavailable ? 'Unavailable' : title}
        variant={disabled ? 'outline' : 'primary'}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexBasis: '48%',
    flexGrow: 1,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  title: {
    ...typography.label,
    color: colors.text,
  },
  description: {
    ...typography.caption,
    color: colors.textSecondary,
    minHeight: 32,
    marginTop: spacing.xs,
  },
  button: {
    marginTop: spacing.md,
    minHeight: 40,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
});

