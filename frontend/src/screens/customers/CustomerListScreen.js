import React, { useCallback, useEffect } from 'react';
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
  ErrorMessage,
  LoadingIndicator,
  SearchBar,
} from '../../components/common';
import { CustomerCard } from '../../components/customers';
import useCustomers from '../../hooks/useCustomers';
import { spacing, typography } from '../../constants/theme';
import { useTheme } from '../../context/ThemeContext';

export default function CustomerListScreen({
  navigation,
  onAddCustomer,
  onViewCustomer,
  route,
}) {
  const { colors } = useTheme();
  const styles = createStyles(colors);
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

  useEffect(() => {
    if (!route?.params?.dashboardClearFilters) {
      return;
    }

    setSearchTerm('');
    setSearchMode('name');
    navigation.setParams({ dashboardClearFilters: undefined });
  }, [
    navigation,
    route?.params?.dashboardClearFilters,
    setSearchMode,
    setSearchTerm,
  ]);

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
      <FlatList
        contentContainerStyle={styles.list}
        data={customers}
        keyExtractor={(customer) => String(customer.customer_id)}
        ListHeaderComponent={
          <View style={styles.listHeader}>
            <View style={styles.header}>
              <View>
                <Text style={styles.title}>Customers</Text>
                <Text style={styles.subtitle}>
                  {customers.length} customer
                  {customers.length === 1 ? '' : 's'}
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
          </View>
        }
        ListEmptyComponent={
          loading && !refreshing ? (
            <LoadingIndicator message="Loading customers..." />
          ) : (
            <Text style={styles.empty}>No customers found.</Text>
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
        renderItem={({ item: customer }) => (
          <CustomerCard
            customer={customer}
            onPress={() => onViewCustomer?.(customer.customer_id)}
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
  addButton: {
    minHeight: 42,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  searchArea: {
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

