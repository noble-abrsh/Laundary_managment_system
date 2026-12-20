import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { radius, spacing, typography } from '../../constants/theme';
import { useTheme } from '../../context/ThemeContext';
import AppCard from '../common/AppCard';

export default function ReportChart({
  pending = 0,
  completed = 0,
  canceled = 0,
}) {
  const { colors } = useTheme();
  const styles = createStyles(colors);
  const rows = [
    { label: 'Pending', value: pending, color: colors.warning },
    { label: 'Completed', value: completed, color: colors.success },
    { label: 'Canceled', value: canceled, color: colors.danger },
  ];
  const maxValue = Math.max(...rows.map((row) => Number(row.value) || 0), 1);

  return (
    <AppCard>
      <Text style={styles.title}>Order status distribution</Text>
      <Text style={styles.subtitle}>From the selected summary period</Text>

      {rows.map((row) => {
        const value = Number(row.value) || 0;
        const width = `${(value / maxValue) * 100}%`;

        return (
          <View key={row.label} style={styles.row}>
            <View style={styles.labelRow}>
              <Text style={styles.label}>{row.label}</Text>
              <Text style={styles.value}>{value}</Text>
            </View>
            <View style={styles.track}>
              <View
                style={[
                  styles.bar,
                  { backgroundColor: row.color, width },
                ]}
              />
            </View>
          </View>
        );
      })}
    </AppCard>
  );
}

const createStyles = (colors) => StyleSheet.create({
  title: {
    ...typography.h3,
    color: colors.text,
  },
  subtitle: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    marginTop: spacing.xs,
    marginBottom: spacing.lg,
  },
  row: {
    marginTop: spacing.md,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  label: {
    ...typography.bodySmall,
    color: colors.text,
  },
  value: {
    ...typography.label,
    color: colors.text,
  },
  track: {
    height: 10,
    borderRadius: radius.pill,
    backgroundColor: colors.background,
    overflow: 'hidden',
  },
  bar: {
    height: '100%',
    borderRadius: radius.pill,
  },
});

