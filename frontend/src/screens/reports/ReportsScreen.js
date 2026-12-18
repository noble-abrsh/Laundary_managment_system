import React, { useEffect, useMemo, useState } from 'react';
import {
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
} from '../../components/common';
import {
  ReportChart,
  ReportSummaryCard,
} from '../../components/reports';
import {
  getDailySummary,
  getMonthlySummary,
} from '../../services/reportService';
import { getApiErrorMessage } from '../../utils/apiErrors';
import { getLocalDateString } from '../../utils/date';
import {
  getLocalMonthString,
  isValidDateFilter,
  isValidMonthFilter,
} from '../../utils/reportDate';
import { colors, spacing, typography } from '../../constants/theme';

export default function ReportsScreen() {
  const [period, setPeriod] = useState('daily');
  const [date, setDate] = useState(getLocalDateString());
  const [month, setMonth] = useState(getLocalMonthString());
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filterError, setFilterError] = useState(null);

  const filterValue = period === 'daily' ? date : month;

  async function loadReport() {
    const validFilter =
      period === 'daily'
        ? isValidDateFilter(date)
        : isValidMonthFilter(month);

    if (!validFilter) {
      setFilterError(
        period === 'daily'
          ? 'Enter a valid date in YYYY-MM-DD format.'
          : 'Enter a valid month in YYYY-MM format.'
      );
      return;
    }

    setFilterError(null);
    setLoading(true);
    setError(null);

    try {
      const response =
        period === 'daily'
          ? await getDailySummary(date)
          : await getMonthlySummary(month);
      setRows(response.data || []);
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadReport();
  }, [period]);

  const summary = useMemo(() => {
    if (rows.length === 0) {
      return null;
    }

    const expectedPeriod = period === 'daily' ? date : month;
    return (
      rows.find((row) => row.period === expectedPeriod) || rows[0]
    );
  }, [rows, period, date, month]);

  function switchPeriod(nextPeriod) {
    if (nextPeriod !== period) {
      setPeriod(nextPeriod);
    }
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Reports & analytics</Text>
        <Text style={styles.subtitle}>
          Existing order summary reports from the backend.
        </Text>

        <View style={styles.periodRow}>
          <AppButton
            onPress={() => switchPeriod('daily')}
            style={styles.periodButton}
            title="Daily"
            variant={period === 'daily' ? 'primary' : 'outline'}
          />
          <AppButton
            onPress={() => switchPeriod('monthly')}
            style={styles.periodButton}
            title="Monthly"
            variant={period === 'monthly' ? 'primary' : 'outline'}
          />
        </View>

        <AppInput
          containerStyle={styles.filter}
          error={filterError}
          label={period === 'daily' ? 'Report date' : 'Report month'}
          onChangeText={period === 'daily' ? setDate : setMonth}
          placeholder={period === 'daily' ? 'YYYY-MM-DD' : 'YYYY-MM'}
          required
          value={filterValue}
        />
        <AppButton
          disabled={loading}
          onPress={loadReport}
          style={styles.applyButton}
          title="Apply filter"
        />

        {error ? (
          <ErrorMessage
            message={error}
            onRetry={loadReport}
            style={styles.message}
            title="Unable to load report"
          />
        ) : null}

        {loading ? (
          <LoadingIndicator message="Loading report..." />
        ) : summary ? (
          <>
            <Text style={styles.sectionTitle}>
              {period === 'daily' ? 'Daily summary' : 'Monthly summary'}
            </Text>
            <View style={styles.cardGrid}>
              <ReportSummaryCard
                label={period === 'daily' ? 'Daily orders' : 'Monthly orders'}
                tone="primary"
                value={summary.total_orders}
              />
              <ReportSummaryCard
                label={period === 'daily' ? 'Daily revenue' : 'Monthly revenue'}
                tone="primary"
                value={Number(summary.total_revenue).toFixed(2)}
              />
              <ReportSummaryCard
                label="Pending orders"
                tone="warning"
                value={summary.pending_orders}
              />
              <ReportSummaryCard
                label="Completed orders"
                tone="success"
                value={summary.completed_orders}
              />
              <ReportSummaryCard
                label="Canceled orders"
                tone="danger"
                value={summary.canceled_orders}
              />
              <ReportSummaryCard
                label="Total quantity"
                tone="primary"
                value={summary.total_quantity}
              />
            </View>

            <Text style={styles.sectionTitle}>Status chart</Text>
            <ReportChart
              canceled={summary.canceled_orders}
              completed={summary.completed_orders}
              pending={summary.pending_orders}
            />
          </>
        ) : (
          <Text style={styles.empty}>
            No summary data exists for this period.
          </Text>
        )}

        <Text style={styles.sectionTitle}>Unavailable reports</Text>
        <View style={styles.cardGrid}>
          <ReportSummaryCard
            detail="No weekly summary endpoint exists."
            label="Weekly orders"
            tone="neutral"
            unavailable
          />
          <ReportSummaryCard
            detail="No customer statistics endpoint exists."
            label="Customer statistics"
            tone="neutral"
            unavailable
          />
          <ReportSummaryCard
            detail="No payments table or endpoint exists."
            label="Outstanding payments"
            tone="neutral"
            unavailable
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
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
  periodRow: {
    flexDirection: 'row',
  },
  periodButton: {
    flex: 1,
    marginRight: spacing.sm,
  },
  filter: {
    marginTop: spacing.xl,
  },
  applyButton: {
    marginTop: spacing.md,
  },
  message: {
    marginTop: spacing.lg,
  },
  sectionTitle: {
    ...typography.h3,
    color: colors.text,
    marginTop: spacing.xl,
    marginBottom: spacing.md,
  },
  cardGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  empty: {
    ...typography.body,
    color: colors.textSecondary,
    paddingVertical: spacing.xl,
    textAlign: 'center',
  },
});

