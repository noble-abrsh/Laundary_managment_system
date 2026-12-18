import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { spacing } from '../../constants/theme';
import AppButton from '../common/AppButton';
import AppInput from '../common/AppInput';

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export default function OrderEditForm({
  order,
  onSubmit,
  submitting = false,
}) {
  const [description, setDescription] = useState('');
  const [quantity, setQuantity] = useState('');
  const [totalPrice, setTotalPrice] = useState('');
  const [orderDate, setOrderDate] = useState('');
  const [errors, setErrors] = useState({});

  useEffect(() => {
    setDescription(order?.description || '');
    setQuantity(String(order?.quantity || ''));
    setTotalPrice(String(order?.total_price || ''));
    setOrderDate(
      order?.order_date
        ? new Date(order.order_date).toISOString().slice(0, 10)
        : ''
    );
  }, [order]);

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
    const quantityNumber = Number(quantity);
    const priceNumber = Number(totalPrice);

    if (!description.trim() || description.trim().length > 1000) {
      nextErrors.description =
        'Description is required and must be 1000 characters or fewer.';
    }
    if (!Number.isSafeInteger(quantityNumber) || quantityNumber <= 0) {
      nextErrors.quantity = 'Quantity must be a positive whole number.';
    }
    if (
      totalPrice.trim() === '' ||
      !Number.isFinite(priceNumber) ||
      priceNumber < 0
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

  function handleSubmit() {
    if (!validate()) {
      return;
    }

    onSubmit({
      description: description.trim(),
      quantity: Number(quantity),
      total_price: Number(totalPrice),
      order_date: `${orderDate}T00:00:00.000Z`,
    });
  }

  return (
    <View>
      <AppInput
        containerStyle={styles.field}
        editable={!submitting}
        error={errors.description}
        label="Description"
        multiline
        onChangeText={(value) => {
          setDescription(value);
          setErrors((current) => ({ ...current, description: undefined }));
        }}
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
          setErrors((current) => ({ ...current, quantity: undefined }));
        }}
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
          setErrors((current) => ({ ...current, totalPrice: undefined }));
        }}
        required
        value={totalPrice}
      />
      <AppInput
        containerStyle={styles.field}
        editable={!submitting}
        error={errors.orderDate}
        label="Order date"
        onChangeText={(value) => {
          setOrderDate(value);
          setErrors((current) => ({ ...current, orderDate: undefined }));
        }}
        required
        value={orderDate}
      />
      <AppButton
        loading={submitting}
        onPress={handleSubmit}
        style={styles.submit}
        title="Save changes"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    marginBottom: spacing.lg,
  },
  submit: {
    marginTop: spacing.sm,
  },
});

