import React, { useCallback, useState } from 'react';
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
import { OrderEditForm } from '../../components/orders';
import {
  getCustomerOrders,
  getOrder,
  deleteOrder,
  updateOrder,
  updateOrderStatus,
} from '../../services/orderService';
import { getApiErrorMessage } from '../../utils/apiErrors';
import { spacing, typography } from '../../constants/theme';
import { useTheme } from '../../context/ThemeContext';

export default function OrderDetailsScreen({ route, onDeleted }) {
  const { colors } = useTheme();
  const styles = createStyles(colors);
  const orderId = route?.params?.orderId;
  const successMessage = route?.params?.successMessage;
  const [order, setOrder] = useState(null);
  const [customerOrders, setCustomerOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteDialogVisible, setDeleteDialogVisible] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [editing, setEditing] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await getOrder(orderId);
      setOrder(response.data);
      const historyResponse = await getCustomerOrders(response.data.customer_id);
      setCustomerOrders(historyResponse.data || []);
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }, [orderId]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  async function handleSave(updates) {
    setSubmitting(true);
    setError(null);
    setSuccess(null);

    try {
      const response = await updateOrder(orderId, updates);
      const refreshedResponse = await getOrder(orderId);
      setOrder(refreshedResponse.data);
      setEditing(false);
      setSuccess(response.message || 'Order updated successfully.');
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleStatusChange(status) {
    setSubmitting(true);
    setError(null);
    setSuccess(null);

    try {
      const response = await updateOrderStatus(orderId, status);
      const refreshedResponse = await getOrder(orderId);
      setOrder(refreshedResponse.data);
      setSuccess(response.message || 'Order status updated successfully.');
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
    } finally {
      setSubmitting(false);
    }

  }

  async function handleDelete() {
    setDeleting(true);
    setError(null);

    try {
      await deleteOrder(orderId);
      setDeleteDialogVisible(false);
      onDeleted?.();
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
      setDeleteDialogVisible(false);
    } finally {
      setDeleting(false);
    }
  }

  if (loading) {
    return <LoadingIndicator fullScreen message="Loading order..." />;
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content}>
        {successMessage ? (
          <View accessibilityLiveRegion="polite" style={styles.success}>
            <Text style={styles.successText}>{successMessage}</Text>
          </View>
        ) : null}

        {success ? (
          <View accessibilityLiveRegion="polite" style={styles.success}>
            <Text style={styles.successText}>{success}</Text>
          </View>
        ) : null}

        {error ? (
          <ErrorMessage
            message={error}
            onRetry={load}
            style={styles.error}
            title="Unable to load order"
          />
        ) : null}

        {order ? (
          <AppCard>
            <View style={styles.header}>
              <Text style={styles.title}>Order #{order.order_id}</Text>
              <StatusBadge status={order.status} />
            </View>

            <View style={styles.actionRow}>
              <AppButton
                disabled={submitting}
                onPress={() => setEditing((current) => !current)}
                style={styles.actionButton}
                title={editing ? 'Cancel edit' : 'Edit order'}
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

            <DetailRow label="Customer" value={order.customer_name} />
            <DetailRow label="Phone" value={order.customer_phone || '—'} />
            <DetailRow label="Address" value={order.customer_address || '—'} />
            <DetailRow label="Description" value={order.description || '—'} />
            <DetailRow label="Quantity" value={String(order.quantity)} />
            <DetailRow
              label="Total amount"
              value={Number(order.total_price).toFixed(2)}
            />
            <DetailRow
              label="Order date"
              value={
                order.order_date
                  ? new Date(order.order_date).toLocaleDateString()
                  : '—'
              }
            />

            <Text style={styles.sectionTitle}>Order status</Text>
            <View style={styles.statusRow}>
              {['pending', 'completed', 'canceled'].map((status) => (
                <AppButton
                  disabled={submitting || order.status === status}
                  key={status}
                  onPress={() => handleStatusChange(status)}
                  style={styles.statusButton}
                  title={status.charAt(0).toUpperCase() + status.slice(1)}
                  variant={order.status === status ? 'primary' : 'outline'}
                />
              ))}
            </View>

            {editing ? (
              <>
                <Text style={styles.sectionTitle}>Edit order</Text>
                <OrderEditForm
                  onSubmit={handleSave}
                  order={order}
                  submitting={submitting}
                />
              </>
            ) : null}

            <Text style={styles.sectionTitle}>Payment information</Text>
            <View style={styles.unavailable}>
              <Text style={styles.unavailableText}>
                Payment information is unavailable because the backend has no
                payments table or endpoint.
              </Text>
            </View>

            <Text style={styles.sectionTitle}>Customer order history</Text>
            {customerOrders.length > 0 ? (
              customerOrders.map((historyOrder) => (
                <View key={historyOrder.order_id} style={styles.historyRow}>
                  <Text style={styles.historyId}>
                    Order #{historyOrder.order_id}
                  </Text>
                  <StatusBadge status={historyOrder.status} />
                </View>
              ))
            ) : (
              <Text style={styles.empty}>No customer order history found.</Text>
            )}
          </AppCard>
        ) : null}
      </ScrollView>

      <ConfirmDialog
        cancelText="Keep order"
        confirmText="Delete"
        destructive
        loading={deleting}
        message="Delete this order?"
        onCancel={() => setDeleteDialogVisible(false)}
        onConfirm={handleDelete}
        title="Delete order?"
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
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  label: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  value: {
    ...typography.body,
    color: colors.text,
    marginTop: spacing.xs,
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
  error: {
    marginBottom: spacing.lg,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  title: {
    ...typography.h2,
    color: colors.text,
  },
  actionRow: {
    flexDirection: 'row',
    marginBottom: spacing.lg,
  },
  actionButton: {
    flex: 1,
  },
  deleteButton: {
    flex: 1,
    marginLeft: spacing.sm,
  },
  sectionTitle: {
    ...typography.h3,
    color: colors.text,
    marginTop: spacing.xl,
    marginBottom: spacing.md,
  },
  statusRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  statusButton: {
    flexGrow: 1,
    minHeight: 40,
    marginRight: spacing.sm,
    marginBottom: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  unavailable: {
    backgroundColor: colors.background,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
  },
  unavailableText: {
    ...typography.bodySmall,
    color: colors.textSecondary,
  },
  historyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  historyId: {
    ...typography.label,
    color: colors.text,
  },
  empty: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    paddingVertical: spacing.lg,
  },
});

