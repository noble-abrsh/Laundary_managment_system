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
  ErrorMessage,
  LoadingIndicator,
  SearchBar,
} from '../../components/common';
import { CustomerCard } from '../../components/customers';
import useCustomers from '../../hooks/useCustomers';
import { colors, spacing, typography } from '../../constants/theme';

export default function CustomerListScreen({
  onAddCustomer,
  onViewCustomer,
}) {
  const {
    customers,
    loading,
    refreshing,
    error,
    successMessage,
    searchTerm,
    searchMode,
    setSearchTerm,
    setSearchMode,
    search,
    load,
    refresh,
  } = useCustomers();
console.log('CUSTOMER LIST:', JSON.stringify(customers, null, 2));
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  function handleSearch(value) {
    setSearchTerm(value);
    search(value, searchMode);
  }

  function handleModeChange(mode) {
    setSearchMode(mode);
    search(searchTerm, mode);
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Customers</Text>
          <Text style={styles.subtitle}>
            {customers.length} customer{customers.length === 1 ? '' : 's'}
          </Text>
        </View>
        <AppButton
          onPress={onAddCustomer}
          style={styles.addButton}
          title="Add"
        />
      </View>

      <View style={styles.searchArea}>
        <SearchBar
          onChangeText={handleSearch}
          onClear={() => {
            setSearchTerm('');
            search('', searchMode);
          }}
          placeholder={
            searchMode === 'phone'
              ? 'Search by phone'
              : 'Search by name'
          }
          value={searchTerm}
        />
        <View style={styles.modeRow}>
          <AppButton
            onPress={() => handleModeChange('name')}
            style={styles.modeButton}
            title="Name"
            variant={searchMode === 'name' ? 'primary' : 'outline'}
          />
          <AppButton
            onPress={() => handleModeChange('phone')}
            style={styles.modeButton}
            title="Phone"
            variant={searchMode === 'phone' ? 'primary' : 'outline'}
          />
        </View>
      </View>

      {error ? (
        <ErrorMessage
          message={error}
          onRetry={refresh}
          style={styles.error}
          title="Unable to load customers"
        />
      ) : null}

      {!error && successMessage && !loading ? (
        <View accessibilityLiveRegion="polite" style={styles.success}>
          <Text style={styles.successText}>{successMessage}</Text>
        </View>
      ) : null}

      {loading && !refreshing ? (
        <LoadingIndicator message="Loading customers..." />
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
          {customers.length > 0 ? (
            customers.map((customer) => (
              <CustomerCard
                customer={customer}
                key={customer.customer_id}
                onPress={() => onViewCustomer?.(customer.customer_id)}
              />
            ))
          ) : (
            <Text style={styles.empty}>No customers found.</Text>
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
  addButton: {
    minHeight: 42,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  searchArea: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
  },
  modeRow: {
    flexDirection: 'row',
    marginTop: spacing.md,
  },
  modeButton: {
    flex: 1,
    minHeight: 40,
    marginRight: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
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

