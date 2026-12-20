import React, { useEffect, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  AppCard,
  ErrorMessage,
  LoadingIndicator,
} from '../../components/common';
import { OrderStatusManager } from '../../components/orders';
import {
  getOrder,
  updateOrderStatus,
} from '../../services/orderService';
import { getApiErrorMessage } from '../../utils/apiErrors';
import { spacing, typography } from '../../constants/theme';
import { useTheme } from '../../context/ThemeContext';

export default function OrderStatusScreen({ route }) {
  const { colors } = useTheme();
  const styles = createStyles(colors);
  const orderId = route?.params?.orderId;
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  async function loadOrder() {
    setLoading(true);
    setError(null);

    try {
      const response = await getOrder(orderId);
      setOrder(response.data);
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadOrder();
  }, [orderId]);

  async function handleStatusUpdate(status) {
    setUpdating(true);
    setError(null);
    setSuccess(null);

    try {
      const response = await updateOrderStatus(orderId, status);
      setOrder(response.data);
      setSuccess(response.message || 'Order status updated successfully.');

      const refreshedResponse = await getOrder(orderId);
      setOrder(refreshedResponse.data);
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
    } finally {
      setUpdating(false);
    }
  }

  if (loading) {
    return <LoadingIndicator fullScreen message="Loading order status..." />;
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Order status</Text>
        <Text style={styles.subtitle}>
          Update the status of order #{orderId}.
        </Text>

        {error ? (
          <ErrorMessage
            message={error}
            onRetry={loadOrder}
            style={styles.message}
            title="Unable to update status"
          />
        ) : null}

        {success ? (
          <View accessibilityLiveRegion="polite" style={styles.success}>
            <Text style={styles.successText}>{success}</Text>
          </View>
        ) : null}

        {order ? (
          <AppCard>
            <OrderStatusManager
              currentStatus={order.status}
              loading={updating}
              onUpdate={handleStatusUpdate}
            />
          </AppCard>
        ) : null}

        <AppCard style={styles.historyCard}>
          <Text style={styles.historyTitle}>Status history</Text>
          <Text style={styles.historyText}>
            Status history is unavailable because the backend stores only the
            current status and has no status-history endpoint.
          </Text>
        </AppCard>
      </ScrollView>
    </SafeAreaView>
  );
}

const createStyles = (colors) => StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.xl,
  },
  title: {
    ...typography.h1,
    color: colors.text,
  },
  subtitle: {
    ...typography.body,
    color: colors.textSecondary,
    marginTop: spacing.sm,
    marginBottom: spacing.xl,
  },
  message: {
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
  historyCard: {
    marginTop: spacing.xl,
  },
  historyTitle: {
    ...typography.h3,
    color: colors.text,
  },
  historyText: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    marginTop: spacing.sm,
  },
});

