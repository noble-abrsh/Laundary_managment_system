import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  AppButton,
  AppCard,
  ConfirmDialog,
  ErrorMessage,
  LoadingIndicator,
  StatusBadge,
} from '../../components/common';
import {
  getCustomer,
  getCustomerOrders,
  deleteCustomer,
} from '../../services/customerService';
import { getApiErrorMessage } from '../../utils/apiErrors';
import { spacing, typography } from '../../constants/theme';
import { useTheme } from '../../context/ThemeContext';

export default function CustomerDetailsScreen({
  customerId,
  onEdit,
  onDeleted,
  onViewOrder,
}) {
  const { colors } = useTheme();
  const styles = createStyles(colors);
  const [customer, setCustomer] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [deleteDialogVisible, setDeleteDialogVisible] = useState(false);
  const [error, setError] = useState(null);
  const [deleteError, setDeleteError] = useState(null);
  const [success, setSuccess] = useState(null);
  const navigationTimer = useRef(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const [customerResponse, ordersResponse] = await Promise.all([
        getCustomer(customerId),
        getCustomerOrders(customerId),
      ]);
      setCustomer(customerResponse.data);
      setOrders(ordersResponse.data || []);
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }, [customerId]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  useEffect(() => {
    return () => {
      if (navigationTimer.current) {
        clearTimeout(navigationTimer.current);
      }
    };
  }, []);

  async function handleDelete() {
    setDeleting(true);
    setError(null);
    setDeleteError(null);
    setSuccess(null);

    try {
      const response = await deleteCustomer(customerId);
      setDeleteDialogVisible(false);
      setSuccess(response.message || 'Customer deleted successfully.');
      navigationTimer.current = setTimeout(() => {
        onDeleted?.();
      }, 650);
    } catch (requestError) {
      setDeleteError(getApiErrorMessage(requestError));
      setDeleteDialogVisible(false);
    } finally {
      setDeleting(false);
    }
  }

  if (loading) {
    return <LoadingIndicator fullScreen message="Loading customer..." />;
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content}>
        {error ? (
          <ErrorMessage
            message={error}
            onRetry={load}
            style={styles.error}
            title="Unable to load customer"
          />
        ) : null}

        {deleteError ? (
          <ErrorMessage
            message={deleteError}
            style={styles.error}
            title="Unable to delete customer"
          />
        ) : null}

        {success ? (
          <View accessibilityLiveRegion="polite" style={styles.success}>
            <Text style={styles.successText}>{success}</Text>
          </View>
        ) : null}

        {customer ? (
          <>
            <View style={styles.titleRow}>
              <View style={styles.titleContent}>
                <Text style={styles.title}>{customer.fullname}</Text>
                <Text style={styles.id}>Customer #{customer.customer_id}</Text>
              </View>
              <AppButton
                onPress={() => onEdit?.(customer.customer_id)}
                style={styles.editButton}
                title="Edit"
                variant="outline"
              />
              <AppButton
                disabled={deleting}
                onPress={() => setDeleteDialogVisible(true)}
                style={styles.deleteButton}
                title="Delete"
                variant="danger"
              />
            </View>

            <AppCard style={styles.card}>
              <DetailRow label="Phone" value={customer.phone} />
              <DetailRow label="Address" value={customer.address || '—'} />
              <DetailRow label="Email" value={customer.email || '—'} />
              <DetailRow
                label="Registered"
                value={
                  customer.created_at
                    ? new Date(customer.created_at).toLocaleDateString()
                    : '—'
                }
              />
            </AppCard>

            <Text style={styles.sectionTitle}>Order history</Text>
            {orders.length > 0 ? (
              orders.map((order) => (
                <AppCard
                  key={order.order_id}
                  onPress={() => onViewOrder?.(order.order_id)}
                  style={styles.orderCard}
                >
                  <View style={styles.orderHeader}>
                    <Text style={styles.orderId}>Order #{order.order_id}</Text>
                    <StatusBadge status={order.status} />
                  </View>
                  <Text numberOfLines={2} style={styles.description}>
                    {order.description || 'No description'}
                  </Text>
                  <Text style={styles.orderMeta}>
                    Quantity: {order.quantity} · Total:{' '}
                    {Number(order.total_price).toFixed(2)}
                  </Text>
                </AppCard>
              ))
            ) : (
              <Text style={styles.empty}>No orders found for this customer.</Text>
            )}
          </>
        ) : null}
      </ScrollView>

      <ConfirmDialog
        cancelText="Keep customer"
        confirmText="Delete"
        destructive
        loading={deleting}
        message="Delete this customer? Customers with existing orders cannot be deleted."
        onCancel={() => setDeleteDialogVisible(false)}
        onConfirm={handleDelete}
        title="Delete customer?"
        visible={deleteDialogVisible}
      />
    </SafeAreaView>
  );
}

function DetailRow({ label, value }) {
  const { colors } = useTheme();
  const detailStyles = createDetailStyles(colors);

  return (
    <View style={detailStyles.row}>
      <Text style={detailStyles.label}>{label}</Text>
      <Text style={detailStyles.value}>{value}</Text>
    </View>
  );
}

const createDetailStyles = (colors) => StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  label: {
    ...typography.bodySmall,
    color: colors.textSecondary,
  },
  value: {
    ...typography.bodySmall,
    color: colors.text,
    flex: 1,
    marginLeft: spacing.lg,
    textAlign: 'right',
  },
});

const createStyles = (colors) => StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.xl,
  },
  error: {
    marginBottom: spacing.lg,
  },
  success: {
    backgroundColor: colors.successLight,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.success,
    padding: spacing.lg,
    marginBottom: spacing.lg,
  },
  successText: {
    ...typography.bodySmall,
    color: colors.success,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  titleContent: {
    flex: 1,
  },
  title: {
    ...typography.h1,
    color: colors.text,
  },
  id: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  editButton: {
    minHeight: 42,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  deleteButton: {
    minHeight: 42,
    marginLeft: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  card: {
    marginBottom: spacing.xl,
  },
  sectionTitle: {
    ...typography.h3,
    color: colors.text,
    marginBottom: spacing.md,
  },
  orderCard: {
    marginBottom: spacing.md,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  orderId: {
    ...typography.label,
    color: colors.text,
  },
  description: {
    ...typography.bodySmall,
    color: colors.text,
    marginTop: spacing.md,
  },
  orderMeta: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: spacing.md,
  },
  empty: {
    ...typography.body,
    color: colors.textSecondary,
    paddingVertical: spacing.xl,
    textAlign: 'center',
  },
});

