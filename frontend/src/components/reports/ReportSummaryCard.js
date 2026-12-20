import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { radius, spacing, typography } from '../../constants/theme';
import { useTheme } from '../../context/ThemeContext';
import AppCard from '../common/AppCard';

export default function ReportSummaryCard({
  label,
  value,
  unavailable = false,
  detail,
  tone = 'primary',
  onPress,
}) {
  const { colors } = useTheme();
  const styles = createStyles(colors);
  const toneStyles = {
    primary: {
      backgroundColor: colors.primaryLight,
      color: colors.primaryDark,
    },
    success: {
      backgroundColor: colors.successLight,
      color: colors.success,
    },
    warning: {
      backgroundColor: colors.warningLight,
      color: colors.warning,
    },
    danger: {
      backgroundColor: colors.dangerLight,
      color: colors.danger,
    },
    neutral: {
      backgroundColor: colors.background,
      color: colors.textSecondary,
    },
  };
  const selectedTone = toneStyles[tone] || toneStyles.primary;

  return (
    <AppCard
      accessibilityLabel={`${label}: ${unavailable ? 'Unavailable' : value}`}
      onPress={onPress}
      style={styles.card}
      contentStyle={styles.content}
    >
      <View
        style={[
          styles.marker,
          { backgroundColor: selectedTone.backgroundColor },
        ]}
      >
        <View
          style={[styles.dot, { backgroundColor: selectedTone.color }]}
        />
      </View>
      <Text style={styles.label}>{label}</Text>
      <Text
        style={[
          styles.value,
          unavailable && styles.unavailableValue,
          { color: unavailable ? colors.textSecondary : colors.text },
        ]}
      >
        {unavailable ? 'Unavailable' : value}
      </Text>
      {detail ? <Text style={styles.detail}>{detail}</Text> : null}
    </AppCard>
  );
}

const createStyles = (colors) => StyleSheet.create({
  card: {
    flexBasis: '48%',
    flexGrow: 1,
    marginBottom: spacing.md,
  },
  content: {
    padding: spacing.lg,
  },
  marker: {
    width: 36,
    height: 36,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  label: {
    ...typography.bodySmall,
    color: colors.textSecondary,
  },
  value: {
    ...typography.h2,
    marginTop: spacing.xs,
  },
  unavailableValue: {
    ...typography.h3,
  },
  detail: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
});

