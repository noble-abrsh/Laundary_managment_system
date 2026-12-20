import React from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppCard } from '../../components/common';
import { spacing, typography } from '../../constants/theme';
import { useTheme } from '../../context/ThemeContext';

export default function PaymentUnavailableScreen() {
  const { colors } = useTheme();
  const styles = createStyles(colors);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Payment management</Text>
        <Text style={styles.subtitle}>
          Payment operations are unavailable in the existing backend.
        </Text>

        <AppCard>
          <View style={styles.icon}>
            <Text style={styles.iconText}>!</Text>
          </View>
          <Text style={styles.cardTitle}>No payment API exists</Text>
          <Text style={styles.message}>
            The backend has no payment route, payment controller, payment
            table, or payment response model.
          </Text>
          <Text style={styles.message}>
            It only exposes an order total through orders.total_price. There is
            no backend data for amount paid, remaining balance, payment
            history, payment details, or paid-status classification.
          </Text>
          <Text style={styles.message}>
            This screen intentionally does not calculate or modify payment
            records because the backend cannot validate or persist those
            operations.
          </Text>
        </AppCard>
      </ScrollView>
    </SafeAreaView>
  );
}

const createStyles = (colors) => StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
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
  icon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.warningLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  iconText: {
    ...typography.h2,
    color: colors.warning,
  },
  cardTitle: {
    ...typography.h3,
    color: colors.text,
  },
  message: {
    ...typography.body,
    color: colors.textSecondary,
    marginTop: spacing.md,
  },
});

