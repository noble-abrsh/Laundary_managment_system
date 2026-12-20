import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { spacing, typography } from '../../constants/theme';
import { useTheme } from '../../context/ThemeContext';
import AppCard from '../common/AppCard';
import StatusBadge from '../common/StatusBadge';

export default function OrderCard({ order, onPress }) {
  const { colors } = useTheme();
  const styles = createStyles(colors);
  const price = Number(order.total_price);


  return (
    <AppCard
      accessibilityLabel={`View order ${order.order_id}`}
      onPress={onPress}
      style={styles.card}
    >
      <View style={styles.header}>
        <View style={styles.identity}>
          <Text style={styles.orderId}>Order #{order.order_id}</Text>
          <Text style={styles.customer}>{order.customer_name}</Text>
        </View>
        <StatusBadge status={order.status} />
      </View>

      <Text numberOfLines={2} style={styles.description}>
        {order.description || 'No description'}
      </Text>

      <View style={styles.footer}>
        <Text style={styles.meta}>
          Qty: {order.quantity} ·{' '}
          {order.order_date
            ? new Date(order.order_date).toLocaleDateString()
            : 'No date'}
        </Text>
        <Text style={styles.price}>
          {Number.isFinite(price) ? price.toFixed(2) : '—'}
        </Text>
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
  identity: {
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
    alignItems: 'center',
    marginTop: spacing.md,
  },
  meta: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  price: {
    ...typography.label,
    color: colors.primaryDark,
  },
});

