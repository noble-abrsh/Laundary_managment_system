import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { colors, spacing } from '../../constants/theme';
import AppButton from '../common/AppButton';
import AppInput from '../common/AppInput';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function CustomerForm({
  initialValues,
  onSubmit,
  submitting = false,
  submitLabel = 'Save customer',
}) {
  const [values, setValues] = useState({
    fullname: '',
    phone: '',
    address: '',
    email: '',
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    setValues({
      fullname: initialValues?.fullname || '',
      phone: initialValues?.phone || '',
      address: initialValues?.address || '',
      email: initialValues?.email || '',
    });
  }, [initialValues]);

  function updateField(field, value) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  function validate() {
    const nextErrors = {};
    const fullname = values.fullname.trim();
    const phone = values.phone.trim();
    const address = values.address.trim();
    const email = values.email.trim();

    if (!fullname || fullname.length > 100) {
      nextErrors.fullname =
        'Full name is required and must be 100 characters or fewer.';
    }
    if (!phone || phone.length > 20) {
      nextErrors.phone =
        'Phone is required and must be 20 characters or fewer.';
    }
    if (address.length > 255) {
      nextErrors.address = 'Address must be 255 characters or fewer.';
    }
    if (email && (!EMAIL_PATTERN.test(email) || email.length > 150)) {
      nextErrors.email = 'Enter a valid email address (150 characters or fewer).';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  function handleSubmit() {
    if (!validate()) {
      return;
    }

    const payload = {
      fullname: values.fullname.trim(),
      phone: values.phone.trim(),
      address: values.address.trim() || null,
      email: values.email.trim() || null,
    };

    onSubmit(payload);
  }

  return (
    <View>
      <AppInput
        autoCapitalize="words"
        containerStyle={styles.field}
        editable={!submitting}
        error={errors.fullname}
        label="Full name"
        onChangeText={(value) => updateField('fullname', value)}
        placeholder="Enter full name"
        required
        value={values.fullname}
      />
      <AppInput
        autoCapitalize="none"
        containerStyle={styles.field}
        editable={!submitting}
        error={errors.phone}
        keyboardType="phone-pad"
        label="Phone"
        onChangeText={(value) => updateField('phone', value)}
        placeholder="Enter phone number"
        required
        value={values.phone}
      />
      <AppInput
        containerStyle={styles.field}
        editable={!submitting}
        error={errors.address}
        label="Address"
        multiline
        onChangeText={(value) => updateField('address', value)}
        placeholder="Enter address"
        value={values.address}
      />
      <AppInput
        autoCapitalize="none"
        autoCorrect={false}
        containerStyle={styles.field}
        editable={!submitting}
        error={errors.email}
        keyboardType="email-address"
        label="Email"
        onChangeText={(value) => updateField('email', value)}
        placeholder="Enter email address"
        value={values.email}
      />

      <AppButton
        loading={submitting}
        onPress={handleSubmit}
        style={styles.submit}
        title={submitLabel}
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

