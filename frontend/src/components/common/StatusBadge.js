import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing, typography } from '../../constants/theme';

const STATUS_STYLES = {
  pending: {
    backgroundColor: colors.warningLight,
    color: colors.warning,
  },
  completed: {
    backgroundColor: colors.successLight,
    color: colors.success,
  },
  canceled: {
    backgroundColor: colors.dangerLight,
    color: colors.danger,
  },
};

export default function StatusBadge({ status, style, textStyle }) {
  const normalizedStatus = String(status || '').trim().toLowerCase();
  const statusStyle = STATUS_STYLES[normalizedStatus] || {
    backgroundColor: colors.primaryLight,
    color: colors.primaryDark,
  };
  const label = normalizedStatus
    ? normalizedStatus.charAt(0).toUpperCase() + normalizedStatus.slice(1)
    : 'Unknown';

  return (
    <View
      accessibilityLabel={`Order status: ${label}`}
      style={[
        styles.badge,
        { backgroundColor: statusStyle.backgroundColor },
        style,
      ]}
    >
      <View
        style={[styles.dot, { backgroundColor: statusStyle.color }]}
      />
      <Text style={[styles.text, { color: statusStyle.color }, textStyle]}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    marginRight: spacing.sm,
  },
  text: {
    ...typography.caption,
    fontWeight: '700',
  },
});

