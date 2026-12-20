import React, { useEffect, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  AppButton,
  AppCard,
  ErrorMessage,
  LoadingIndicator,
  SearchBar,
} from '../common';
import {
  getCustomers,
  searchCustomers,
} from '../../services/customerService';
import { getApiErrorMessage } from '../../utils/apiErrors';
import { spacing, typography } from '../../constants/theme';
import { useTheme } from '../../context/ThemeContext';


export default function CustomerSelector({
  selectedCustomer,
  onSelect,
  error,
}) {
  const { colors } = useTheme();
  const styles = createStyles(colors);
  const [customers, setCustomers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchMode, setSearchMode] = useState('name');
  const [loading, setLoading] = useState(true);
  const [requestError, setRequestError] = useState(null);

  async function loadCustomers() {
    setLoading(true);
    setRequestError(null);

    try {
      const response = await getCustomers();
      setCustomers(response.data || []);
    } catch (requestError) {
      setRequestError(getApiErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCustomers();
  }, []);

  async function handleSearch(term, mode = searchMode) {
    const normalizedTerm = term.trim();
    setSearchTerm(term);

    if (!normalizedTerm) {
      await loadCustomers();
      return;
    }

    setLoading(true);
    setRequestError(null);

    try {
      const response = await searchCustomers(normalizedTerm, mode);
      setCustomers(response.data || []);
    } catch (requestError) {
      setRequestError(getApiErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }

  function handleModeChange(mode) {
    setSearchMode(mode);
    handleSearch(searchTerm, mode);
  }

  return (
    <View style={styles.container}>
      <Text style={styles.label}>
        Customer <Text style={styles.required}>*</Text>
      </Text>

      {selectedCustomer ? (
        <AppCard style={styles.selectedCard}>
          <View style={styles.selectedRow}>
            <View style={styles.selectedDetails}>
              <Text style={styles.selectedName}>
                {selectedCustomer.fullname}
              </Text>
              <Text style={styles.selectedMeta}>
                {selectedCustomer.phone}
              </Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Change selected customer"
              hitSlop={8}
              onPress={() => onSelect(null)}
            >
              <Text style={styles.changeText}>Change</Text>
            </Pressable>
          </View>
        </AppCard>
      ) : (
        <>
          <SearchBar
            onChangeText={(value) => handleSearch(value)}
            onClear={() => handleSearch('')}
            placeholder={
              searchMode === 'phone'
                ? 'Search customer by phone'
                : 'Search customer by name'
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

          {requestError ? (
            <ErrorMessage
              message={requestError}
              onRetry={loadCustomers}
              style={styles.error}
              title="Unable to load customers"
            />
          ) : null}

          {loading ? (
            <LoadingIndicator message="Loading customers..." />
          ) : customers.length > 0 ? (
            <View style={styles.results}>
             {customers.slice(0, 8).map((customer) => {
  const customerId = customer.id ?? customer.customer_id;

  return (
    <Pressable
      accessibilityRole="button"
      key={customerId}
      onPress={() => onSelect({
        ...customer,
        id: customerId,
        customer_id: customerId,
      })}
      style={styles.customerResult}
    >
      <Text style={styles.customerName}>{customer.fullname}</Text>
      <Text style={styles.customerMeta}>{customer.phone}</Text>
    </Pressable>
  );
})} 
            </View>
          ) : (
            <Text style={styles.empty}>No customers found.</Text>
          )}
        </>
      )}

      {error ? (
        <Text accessibilityLiveRegion="polite" style={styles.errorText}>
          {error}
        </Text>
      ) : null}
    </View>
  );
}

const createStyles = (colors) => StyleSheet.create({
  container: {
    marginBottom: spacing.lg,
  },
  label: {
    ...typography.label,
    color: colors.text,
    marginBottom: spacing.sm,
  },
  required: {
    color: colors.danger,
  },
  selectedCard: {
    marginBottom: spacing.sm,
  },
  selectedRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  selectedDetails: {
    flex: 1,
  },
  selectedName: {
    ...typography.label,
    color: colors.text,
  },
  selectedMeta: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  changeText: {
    ...typography.label,
    color: colors.primary,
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
    marginTop: spacing.md,
  },
  results: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    backgroundColor: colors.surface,
    marginTop: spacing.md,
    overflow: 'hidden',
  },
  customerResult: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  customerName: {
    ...typography.label,
    color: colors.text,
  },
  customerMeta: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  empty: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    paddingVertical: spacing.lg,
    textAlign: 'center',
  },
  errorText: {
    ...typography.caption,
    color: colors.danger,
    marginTop: spacing.sm,
  },
});

