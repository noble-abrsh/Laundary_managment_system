import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { spacing, typography } from '../../constants/theme';
import { useTheme } from '../../context/ThemeContext';
import AppCard from '../common/AppCard';

export default function CustomerCard({ customer, onPress }) {
  const { colors } = useTheme();
  const styles = createStyles(colors);

  return (
    <AppCard
      accessibilityLabel={`View ${customer.fullname}`}
      onPress={onPress}
      style={styles.card}
    >
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {customer.fullname?.charAt(0)?.toUpperCase() || '?'}
          </Text>
        </View>
        <View style={styles.details}>
          <Text style={styles.name}>{customer.fullname}</Text>
          <Text style={styles.secondary}>{customer.phone}</Text>
        </View>
        <Text style={styles.chevron}>›</Text>
      </View>

      {customer.address ? (
        <Text numberOfLines={1} style={styles.address}>
          {customer.address}
        </Text>
      ) : null}
      {customer.email ? (
        <Text numberOfLines={1} style={styles.email}>
          {customer.email}
        </Text>
      ) : null}
    </AppCard>
  );
}

const createStyles = (colors) => StyleSheet.create({
  card: {
    marginBottom: spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    ...typography.h3,
    color: colors.primaryDark,
  },
  details: {
    flex: 1,
    marginHorizontal: spacing.md,
  },
  name: {
    ...typography.label,
    color: colors.text,
  },
  secondary: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  chevron: {
    ...typography.h2,
    color: colors.primary,
  },
  address: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    marginTop: spacing.md,
  },
  email: {
    ...typography.bodySmall,
    color: colors.primaryDark,
    marginTop: spacing.xs,
  },
});

