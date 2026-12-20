import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { spacing, typography } from '../../constants/theme';
import { useTheme } from '../../context/ThemeContext';
import AppCard from '../common/AppCard';
import StatusBadge from '../common/StatusBadge';

export default function RecentOrderCard({ order, onPress }) {
  const { colors } = useTheme();
  const styles = createStyles(colors);
  const price = Number(order.total_price);
  const displayPrice = Number.isFinite(price) ? price.toFixed(2) : '—';

  return (
    <AppCard
      accessibilityLabel={`Order ${order.order_id}`}
      onPress={onPress}
      style={styles.card}
    >
      <View style={styles.header}>
        <View style={styles.details}>
          <Text style={styles.orderId}>Order #{order.order_id}</Text>
          <Text numberOfLines={1} style={styles.customer}>
            {order.customer_name || 'Customer'}
          </Text>
        </View>
        <StatusBadge status={order.status} />
      </View>

      <Text numberOfLines={2} style={styles.description}>
        {order.description || 'No description'}
      </Text>

      <View style={styles.footer}>
        <Text style={styles.quantity}>Qty: {order.quantity}</Text>
        <Text style={styles.price}>{displayPrice}</Text>
      </View>
    </AppCard>
  );
}

const createStyles = (colors) => StyleSheet.create({
  card: {
    marginBottom: spacing.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  details: {
    flex: 1,
    paddingRight: spacing.md,
  },
  orderId: {
    ...typography.label,
    color: colors.text,
  },
  customer: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  description: {
    ...typography.bodySmall,
    color: colors.text,
    marginTop: spacing.md,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.md,
  },
  quantity: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  price: {
    ...typography.label,
    color: colors.primaryDark,
  },
});

