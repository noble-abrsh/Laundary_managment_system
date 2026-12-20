import React, { useEffect, useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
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
import { CustomerForm } from '../../components/customers';
import {
  createCustomer,
  getCustomer,
  updateCustomer,
} from '../../services/customerService';
import { getApiErrorMessage } from '../../utils/apiErrors';
import { spacing, typography } from '../../constants/theme';
import { useTheme } from '../../context/ThemeContext';

export default function CustomerFormScreen({
  customerId,
  onSaved,
}) {
  const { colors } = useTheme();
  const styles = createStyles(colors);
  const isEdit = Boolean(customerId);
  const [customer, setCustomer] = useState(null);
  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const navigationTimer = useRef(null);

  useEffect(() => {
    if (!isEdit) {
      return;
    }

    let active = true;
    setLoading(true);
    setError(null);

    getCustomer(customerId)
      .then((response) => {
        if (active) {
          setCustomer(response.data);
        }
      })
      .catch((requestError) => {
        if (active) {
          setError(getApiErrorMessage(requestError));
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [customerId, isEdit]);

  useEffect(() => {
    return () => {
      if (navigationTimer.current) {
        clearTimeout(navigationTimer.current);
      }
    };
  }, []);

  async function handleSubmit(payload) {
    setSubmitting(true);
    setError(null);
    setSuccess(null);

    try {
      const response = isEdit
        ? await updateCustomer(customerId, payload)
        : await createCustomer(payload);

      setCustomer(response.data);
      setSuccess(response.message || 'Customer saved successfully.');
      navigationTimer.current = setTimeout(() => {
        onSaved?.(response.data);
      }, 650);
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return <LoadingIndicator fullScreen message="Loading customer..." />;
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView contentContainerStyle={styles.content}>
          <Text style={styles.title}>
            {isEdit ? 'Edit customer' : 'Register customer'}
          </Text>
          <Text style={styles.subtitle}>
            {isEdit
              ? 'Update the existing customer information.'
              : 'Add a new customer to the laundry system.'}
          </Text>

          {error ? (
            <ErrorMessage
              message={error}
              style={styles.message}
              title="Unable to save customer"
            />
          ) : null}

          {success ? (
            <View accessibilityLiveRegion="polite" style={styles.success}>
              <Text style={styles.successText}>{success}</Text>
            </View>
          ) : null}

          <CustomerForm
            initialValues={customer}
            onSubmit={handleSubmit}
            submitLabel={isEdit ? 'Save changes' : 'Register customer'}
            submitting={submitting}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const createStyles = (colors) => StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  flex: {
    flex: 1,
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
});

