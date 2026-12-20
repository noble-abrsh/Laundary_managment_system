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
  AppButton,
  AppInput,
  ErrorMessage,
  LoadingIndicator,
} from '../../components/common';
import { CustomerSelector } from '../../components/orders';
import { createOrder } from '../../services/orderService';
import { getApiErrorMessage } from '../../utils/apiErrors';
import { getLocalDateString } from '../../utils/date';
import { spacing, typography } from '../../constants/theme';
import { useTheme } from '../../context/ThemeContext';

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export default function CreateOrderScreen({
  navigation,
  onCreated,
}) {
  const { colors } = useTheme();
  const styles = createStyles(colors);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [description, setDescription] = useState('');
  const [quantity, setQuantity] = useState('');
  const [totalPrice, setTotalPrice] = useState('');
  const [orderDate, setOrderDate] = useState(getLocalDateString());
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const navigationTimer = useRef(null);

  useEffect(() => {
    return () => {
      if (navigationTimer.current) {
        clearTimeout(navigationTimer.current);
      }
    };
  }, []);

  function validateDate(value) {
    if (!DATE_PATTERN.test(value)) {
      return false;
    }

    const [year, month, day] = value.split('-').map(Number);
    const date = new Date(Date.UTC(year, month - 1, day));
    return (
      date.getUTCFullYear() === year &&
      date.getUTCMonth() === month - 1 &&
      date.getUTCDate() === day
    );
  }

  function validate() {
    const nextErrors = {};
    const parsedQuantity = Number(quantity);
    const parsedPrice = Number(totalPrice);

    if (!selectedCustomer) {
      nextErrors.customer = 'Select a customer.';
    }
    if (!description.trim() || description.trim().length > 1000) {
      nextErrors.description =
        'Description is required and must be 1000 characters or fewer.';
    }
    if (
      !Number.isSafeInteger(parsedQuantity) ||
      parsedQuantity <= 0
    ) {
      nextErrors.quantity = 'Quantity must be a positive whole number.';
    }
    if (
      totalPrice.trim() === '' ||
      !Number.isFinite(parsedPrice) ||
      parsedPrice < 0
    ) {
      nextErrors.totalPrice =
        'Total amount must be a number greater than or equal to zero.';
    }
    if (!validateDate(orderDate)) {
      nextErrors.orderDate = 'Order date must be a valid YYYY-MM-DD date.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit() {
    if (!validate()) {
      return;
    }

    setSubmitting(true);
    setError(null);
    setSuccess(null);

    const customerId =
  selectedCustomer.id ?? selectedCustomer.customer_id;

if (!Number.isInteger(Number(customerId)) || Number(customerId) <= 0) {
  setError('Invalid customer ID. Please select the customer again.');
  setSubmitting(false);
  return;
}

const payload = {
  customer_id: Number(customerId),
  description: description.trim(),
  quantity: Number(quantity),
  total_price: Number(totalPrice),
  order_date: `${orderDate}T00:00:00.000Z`,
};
    try {
      const response = await createOrder(payload);
      const createdOrder = response.data;

      setSuccess(response.message || 'Order created successfully.');
      onCreated?.(createdOrder);

      navigationTimer.current = setTimeout(() => {
        if (navigation?.navigate) {
          navigation.navigate('OrderDetails', {
            orderId: createdOrder.order_id,
            successMessage: response.message || 'Order created successfully.',
          });
        }
      }, 650);
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.content}
        >
          <Text style={styles.title}>Create laundry order</Text>
          <Text style={styles.subtitle}>
            Select a customer and enter the order information.
          </Text>

          {error ? (
            <ErrorMessage
              message={error}
              style={styles.message}
              title="Unable to create order"
            />
          ) : null}

          {success ? (
            <View accessibilityLiveRegion="polite" style={styles.success}>
              <Text style={styles.successText}>{success}</Text>
            </View>
          ) : null}

          <CustomerSelector
            error={errors.customer}
            onSelect={(customer) => {
              setSelectedCustomer(customer);
              setErrors((current) => ({
                ...current,
                customer: undefined,
              }));
            }}
            selectedCustomer={selectedCustomer}
          />

          <AppInput
            containerStyle={styles.field}
            editable={!submitting}
            error={errors.orderDate}
            label="Order date"
            onChangeText={(value) => {
              setOrderDate(value);
              setErrors((current) => ({
                ...current,
                orderDate: undefined,
              }));
            }}
            placeholder="YYYY-MM-DD"
            required
            value={orderDate}
          />

          <AppInput
            containerStyle={styles.field}
            editable={!submitting}
            error={errors.description}
            helperText="Describe the laundry service, clothing items, and any additional notes."
            label="Order description"
            multiline
            onChangeText={(value) => {
              setDescription(value);
              setErrors((current) => ({
                ...current,
                description: undefined,
              }));
            }}
            placeholder="Example: Wash and fold - 5 shirts"
            required
            value={description}
          />

          <AppInput
            containerStyle={styles.field}
            editable={!submitting}
            error={errors.quantity}
            keyboardType="number-pad"
            label="Quantity"
            onChangeText={(value) => {
              setQuantity(value);
              setErrors((current) => ({
                ...current,
                quantity: undefined,
              }));
            }}
            placeholder="Enter a positive whole number"
            required
            value={quantity}
          />

          <AppInput
            containerStyle={styles.field}
            editable={!submitting}
            error={errors.totalPrice}
            keyboardType="decimal-pad"
            label="Total amount"
            onChangeText={(value) => {
              setTotalPrice(value);
              setErrors((current) => ({
                ...current,
                totalPrice: undefined,
              }));
            }}
            placeholder="Enter total amount"
            required
            value={totalPrice}
          />

          {submitting ? (
            <LoadingIndicator message="Creating order..." />
          ) : null}

          <AppButton
            disabled={submitting}
            loading={submitting}
            onPress={handleSubmit}
            style={styles.submit}
            title="Create order"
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
  field: {
    marginBottom: spacing.lg,
  },
  submit: {
    marginTop: spacing.lg,
  },
});

