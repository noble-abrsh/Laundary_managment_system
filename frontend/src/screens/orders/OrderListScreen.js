import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import {
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  AppButton,
  AppInput,
  ErrorMessage,
  LoadingIndicator,
  SearchBar,
} from '../../components/common';
import { OrderCard } from '../../components/orders';
import useOrders from '../../hooks/useOrders';
import { spacing, typography } from '../../constants/theme';
import { useTheme } from '../../context/ThemeContext';

const STATUSES = ['pending', 'completed', 'canceled'];
const REPORT_METRIC_LABELS = {
  orders: 'Orders',
  revenue: 'Revenue',
  pending: 'Pending orders',
  completed: 'Completed orders',
  canceled: 'Canceled orders',
  quantity: 'Total quantity',
};

function isReportFilter(value) {
  return (
    value &&
    (value.period === 'daily' || value.period === 'monthly') &&
    typeof value.value === 'string' &&
    typeof value.metric === 'string'
  );
}

export default function OrderListScreen({
  navigation,
  onCreateOrder,
  onViewOrder,
  route,
}) {
  const { colors } = useTheme();
  const styles = createStyles(colors);
  const {
    orders,
    loading,
    refreshing,
    error,
    successMessage,
    searchTerm,
    status,
    date,
    month,
    setSearchTerm,
    setStatus,
    setDate,
    setMonth,
    load,
    refresh,
  } = useOrders();
  const [reportContext, setReportContext] = useState(null);
  const skipNextFocusLoad = useRef(false);

  useEffect(() => {
    const dashboardFilter = route?.params?.dashboardFilter;
    if (typeof dashboardFilter !== 'string') {
      return;
    }

    const nextStatus =
      dashboardFilter === 'all' || !STATUSES.includes(dashboardFilter)
        ? ''
        : dashboardFilter;

    setSearchTerm('');
    setDate('');
    setMonth('');
    setStatus(nextStatus);
    setReportContext(null);
    skipNextFocusLoad.current = true;
    navigation.setParams({ dashboardFilter: undefined });
  }, [
    navigation,
    route?.params?.dashboardFilter,
    setMonth,
    setDate,
    setSearchTerm,
    setStatus,
  ]);

  useEffect(() => {
    const reportFilter = route?.params?.reportFilter;
    if (!isReportFilter(reportFilter)) {
      return;
    }

    const nextStatus = STATUSES.includes(reportFilter.status)
      ? reportFilter.status
      : '';
    setSearchTerm('');
    setDate(reportFilter.period === 'daily' ? reportFilter.value : '');
    setMonth(reportFilter.period === 'monthly' ? reportFilter.value : '');
    setStatus(nextStatus);
    setReportContext(reportFilter);
    skipNextFocusLoad.current = true;
    navigation.setParams({ reportFilter: undefined });
  }, [
    navigation,
    route?.params?.reportFilter,
    setDate,
    setMonth,
    setSearchTerm,
    setStatus,
  ]);

  useFocusEffect(
    useCallback(() => {
      if (
        typeof route?.params?.dashboardFilter === 'string' ||
        isReportFilter(route?.params?.reportFilter)
      ) {
        return;
      }

      if (skipNextFocusLoad.current) {
        skipNextFocusLoad.current = false;
        return;
      }

      load();
    }, [load, route?.params?.dashboardFilter, route?.params?.reportFilter])
  );

  function clearReportFilter() {
    setSearchTerm('');
    setDate('');
    setMonth('');
    setStatus('');
    setReportContext(null);
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <FlatList
        contentContainerStyle={styles.list}
        data={orders}
        keyExtractor={(order) => String(order.id ?? order.order_id)}
        ListHeaderComponent={
          <View style={styles.listHeader}>
            <View style={styles.header}>
              <View>
                <Text style={styles.title}>Orders</Text>
                <Text style={styles.subtitle}>
                  {orders.length} result{orders.length === 1 ? '' : 's'}
                </Text>
              </View>
              <AppButton
                onPress={onCreateOrder}
                style={styles.createButton}
                title="Create"
              />
            </View>

            <View style={styles.filters}>
              <SearchBar
                onChangeText={setSearchTerm}
                onClear={() => setSearchTerm('')}
                placeholder="Search order ID or customer"
                value={searchTerm}
              />

              <Text style={styles.filterLabel}>Status</Text>
              <View style={styles.statusRow}>
                <AppButton
                  onPress={() => setStatus('')}
                  style={styles.statusButton}
                  title="All"
                  variant={!status ? 'primary' : 'outline'}
                />
                {STATUSES.map((item) => (
                  <AppButton
                    key={item}
                    onPress={() => setStatus(item)}
                    style={styles.statusButton}
                    title={item.charAt(0).toUpperCase() + item.slice(1)}
                    variant={status === item ? 'primary' : 'outline'}
                  />
                ))}
              </View>

              {reportContext?.period === 'monthly' || month ? (
                <AppInput
                  containerStyle={styles.dateInput}
                  label="Order month"
                  onChangeText={setMonth}
                  placeholder="YYYY-MM"
                  value={month}
                />
              ) : (
                <AppInput
                  containerStyle={styles.dateInput}
                  label="Order date"
                  onChangeText={setDate}
                  placeholder="YYYY-MM-DD"
                  value={date}
                />
              )}
            </View>

            {reportContext ? (
              <View style={styles.reportContext}>
                <Text style={styles.reportContextTitle}>
                  {REPORT_METRIC_LABELS[reportContext.metric] || 'Report detail'}:{' '}
                  {reportContext.summaryValue}
                </Text>
                <Text style={styles.reportContextText}>
                  {reportContext.period === 'daily' ? 'Date' : 'Month'}:{' '}
                  {reportContext.value}. Order cards below show the matching
                  records and their amounts or quantities.
                </Text>
                <AppButton
                  onPress={clearReportFilter}
                  style={styles.clearReportButton}
                  title="Clear report filter"
                  variant="outline"
                />
              </View>
            ) : null}

            {error ? (
              <ErrorMessage
                message={error}
                onRetry={refresh}
                style={styles.error}
                title="Unable to load orders"
              />
            ) : null}

            {!error && successMessage && !loading ? (
              <View accessibilityLiveRegion="polite" style={styles.success}>
                <Text style={styles.successText}>{successMessage}</Text>
              </View>
            ) : null}
          </View>
        }
        ListEmptyComponent={
          loading && !refreshing ? (
            <LoadingIndicator message="Loading orders..." />
          ) : (
            <Text style={styles.empty}>
              No orders match the current filters.
            </Text>
          )
        }
        refreshControl={
          <RefreshControl
            colors={[colors.primary]}
            onRefresh={refresh}
            refreshing={refreshing}
            tintColor={colors.primary}
          />
        }
        renderItem={({ item: order }) => (
          <OrderCard
            onPress={() => onViewOrder?.(order.order_id)}
            order={order}
          />
        )}
      />
    </SafeAreaView>
  );
}

const createStyles = (colors) => StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: spacing.xl,
  },
  title: {
    ...typography.h1,
    color: colors.text,
  },
  subtitle: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  createButton: {
    minHeight: 42,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  filters: {
    paddingTop: spacing.lg,
  },
  filterLabel: {
    ...typography.label,
    color: colors.text,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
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
  dateInput: {
    marginTop: spacing.sm,
  },
  error: {
    marginTop: spacing.lg,
  },
  success: {
    backgroundColor: colors.successLight,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.success,
    marginTop: spacing.lg,
    padding: spacing.lg,
  },
  reportContext: {
    backgroundColor: colors.primaryLight,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    marginTop: spacing.lg,
    padding: spacing.lg,
  },
  reportContextTitle: {
    ...typography.body,
    color: colors.text,
  },
  reportContextText: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  clearReportButton: {
    marginTop: spacing.md,
  },
  successText: {
    ...typography.bodySmall,
    color: colors.success,
  },
  listHeader: {
    paddingBottom: spacing.xl,
  },
  list: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xl,
  },
  empty: {
    ...typography.body,
    color: colors.textSecondary,
    paddingVertical: spacing.xxl,
    textAlign: 'center',
  },
});
