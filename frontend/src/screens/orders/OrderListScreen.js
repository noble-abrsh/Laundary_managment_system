import React, { useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import {
  RefreshControl,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  AppButton,
  AppInput,
  ErrorMessage,
  LoadingIndicator,
  SearchBar,
} from '../../components/common';
import { OrderCard } from '../../components/orders';
import useOrders from '../../hooks/useOrders';
import { colors, spacing, typography } from '../../constants/theme';

const STATUSES = ['pending', 'completed', 'canceled'];

export default function OrderListScreen({
  onCreateOrder,
  onViewOrder,
}) {
  const {
    orders,
    loading,
    refreshing,
    error,
    successMessage,
    searchTerm,
    status,
    date,
    setSearchTerm,
    setStatus,
    setDate,
    load,
    refresh,
  } = useOrders();

  
console.log('ORDERS FROM API:', JSON.stringify(orders, null, 2));
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  return (
    <SafeAreaView style={styles.safeArea}>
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

        <AppInput
          containerStyle={styles.dateInput}
          label="Order date"
          onChangeText={setDate}
          placeholder="YYYY-MM-DD"
          value={date}
        />
      </View>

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

      {loading && !refreshing ? (
        <LoadingIndicator message="Loading orders..." />
      ) : (
        <ScrollView
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl
              colors={[colors.primary]}
              onRefresh={refresh}
              refreshing={refreshing}
              tintColor={colors.primary}
            />
          }
        >
          {orders.length > 0 ? (
            orders.map((order) => (
              <OrderCard
            key={order.id}
               onPress={() => onViewOrder?.(order.id)}
                order={order}
              />
            ))
          ) : (
            <Text style={styles.empty}>
              No orders match the current filters.
            </Text>
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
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
    paddingHorizontal: spacing.xl,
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
    marginHorizontal: spacing.xl,
    marginTop: spacing.lg,
  },
  success: {
    backgroundColor: colors.successLight,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.success,
    marginHorizontal: spacing.xl,
    marginTop: spacing.lg,
    padding: spacing.lg,
  },
  successText: {
    ...typography.bodySmall,
    color: colors.success,
  },
  list: {
    padding: spacing.xl,
  },
  empty: {
    ...typography.body,
    color: colors.textSecondary,
    paddingVertical: spacing.xxl,
    textAlign: 'center',
  },
});
