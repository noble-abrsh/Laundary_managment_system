import React, { useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import {
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ErrorMessage,
  LoadingIndicator,
} from '../../components/common';
import {
  QuickAction,
  RecentOrderCard,
  StatusChart,
  SummaryCard,
} from '../../components/dashboard';
import useDashboard from '../../hooks/useDashboard';
import { spacing, typography } from '../../constants/theme';
import { useTheme } from '../../context/ThemeContext';

export default function DashboardScreen({
  onAddCustomer,
  onCreateOrder,
  onViewOrders,
  onViewCustomers,
  onViewOrdersByStatus,
  onViewRevenue,
  onViewOrder,
}) {
  const { colors } = useTheme();
  const styles = createStyles(colors);
  const { statistics, loading, refreshing, error, date, load, refresh } =
    useDashboard();

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  if (loading && !statistics) {
    return <LoadingIndicator fullScreen message="Loading dashboard..." />;
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            colors={[colors.primary]}
            onRefresh={refresh}
            refreshing={refreshing}
            tintColor={colors.primary}
          />
        }
      >
        <View style={styles.header}>
          <Text style={styles.eyebrow}>Laundry Management</Text>
          <Text style={styles.title}>Dashboard</Text>
          <Text style={styles.date}>Today: {date}</Text>
        </View>

        {error ? (
          <ErrorMessage
            message={error}
            onRetry={refresh}
            style={styles.error}
            title="Dashboard unavailable"
          />
        ) : null}

        {statistics ? (
          <>
            <Text style={styles.sectionTitle}>Overview</Text>
            <View style={styles.cardGrid}>
              <SummaryCard
                label="Total customers"
                onPress={onViewCustomers}
                tone="primary"
                value={statistics.totalCustomers}
              />
              <SummaryCard
                label="Total orders"
                onPress={onViewOrders}
                tone="primary"
                value={statistics.totalOrders}
              />
              <SummaryCard
                label="Pending orders"
                onPress={() => onViewOrdersByStatus?.('pending')}
                tone="warning"
                value={statistics.pendingOrders}
              />
              <SummaryCard
                label="Completed orders"
                onPress={() => onViewOrdersByStatus?.('completed')}
                tone="success"
                value={statistics.completedOrders}
              />
              <SummaryCard
                label="Canceled orders"
                onPress={() => onViewOrdersByStatus?.('canceled')}
                tone="danger"
                value={statistics.canceledOrders}
              />
              <SummaryCard
                detail="The API has no processing status."
                label="Processing orders"
                tone="neutral"
                unavailable
              />
              <SummaryCard
                detail="The API has no payments table or endpoint."
                label="Total payments"
                tone="neutral"
                unavailable
              />
              <SummaryCard
                detail="Order revenue for today"
                label="Daily revenue"
                onPress={() => onViewRevenue?.(date)}
                tone="primary"
                value={
                  statistics.dailyRevenue === null
                    ? 'No data'
                    : statistics.dailyRevenue.toFixed(2)
                }
              />
            </View>

            <Text style={styles.sectionTitle}>Quick actions</Text>
            <View style={styles.actionGrid}>
              <QuickAction
                description="Create a customer record."
                onPress={onAddCustomer}
                title="Add customer"
              />
              <QuickAction
                description="Create a laundry order."
                onPress={onCreateOrder}
                title="Create order"
              />
              <QuickAction
                description="Open the order list."
                onPress={onViewOrders}
                title="View orders"
              />
              <QuickAction
                description="Payment recording is not supported."
                disabled
                unavailable
                title="Record payment"
              />
            </View>

            <Text style={styles.sectionTitle}>Status chart</Text>
            <StatusChart
              canceled={statistics.canceledOrders}
              completed={statistics.completedOrders}
              pending={statistics.pendingOrders}
            />

            <Text style={styles.sectionTitle}>Recent orders</Text>
            {statistics.recentOrders.length > 0 ? (
              statistics.recentOrders.map((order) => (
                <RecentOrderCard
                  key={order.order_id}
                  onPress={() => onViewOrder?.(order.order_id)}
                  order={order}
                />
              ))
            ) : (
              <Text style={styles.emptyText}>No orders found.</Text>
            )}
          </>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const createStyles = (colors) => StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    padding: spacing.xl,
    paddingBottom: spacing.xxl,
  },
  header: {
    marginBottom: spacing.xl,
  },
  eyebrow: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  title: {
    ...typography.h1,
    color: colors.text,
    marginTop: spacing.sm,
  },
  date: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    marginTop: spacing.sm,
  },
  error: {
    marginBottom: spacing.xl,
  },
  sectionTitle: {
    ...typography.h3,
    color: colors.text,
    marginBottom: spacing.md,
    marginTop: spacing.lg,
  },
  cardGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  actionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  emptyText: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
    paddingVertical: spacing.xl,
  },
});
