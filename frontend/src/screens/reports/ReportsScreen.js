import React, { useEffect, useMemo, useState } from 'react';
import {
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
import { spacing, typography } from '../../constants/theme';
import { useTheme } from '../../context/ThemeContext';

export default function ReportsScreen({ navigation, route }) {
  const { colors } = useTheme();
  const styles = createStyles(colors);
  const [period, setPeriod] = useState('daily');
  const [date, setDate] = useState(getLocalDateString());
  const [month, setMonth] = useState(getLocalMonthString());
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filterError, setFilterError] = useState(null);

  const filterValue = period === 'daily' ? date : month;

  async function loadReport(
    requestedPeriod = period,
    requestedFilter = requestedPeriod === 'daily' ? date : month
  ) {
    const validFilter =
      requestedPeriod === 'daily'
        ? isValidDateFilter(requestedFilter)
        : isValidMonthFilter(requestedFilter);

    if (!validFilter) {
      setFilterError(
        requestedPeriod === 'daily'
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
        requestedPeriod === 'daily'
          ? await getDailySummary(requestedFilter)
          : await getMonthlySummary(requestedFilter);
      setRows(response.data || []);
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (typeof route?.params?.dashboardRevenueDate === 'string') {
      return;
    }

    loadReport();
  }, [period]);

  useEffect(() => {
    const dashboardRevenueDate = route?.params?.dashboardRevenueDate;
    if (typeof dashboardRevenueDate !== 'string') {
      return;
    }

    setPeriod('daily');
    setDate(dashboardRevenueDate);
    setFilterError(null);
    loadReport('daily', dashboardRevenueDate);
    navigation.setParams({ dashboardRevenueDate: undefined });
  }, [route?.params?.dashboardRevenueDate, navigation]);

  const summary = useMemo(() => {
    if (rows.length === 0) {
      return null;
    }

    const expectedPeriod = period === 'daily' ? date : month;
    return (
      rows.find((row) => row.period === expectedPeriod) || rows[0]
    );
  }, [rows, period, date, month]);

  const canOpenSummary =
    !loading && !error && summary?.period === filterValue;

  function openOrdersForMetric(metric, status = '') {
    if (!canOpenSummary) {
      return;
    }

    const summaryValues = {
      orders: summary.total_orders,
      revenue: Number(summary.total_revenue).toFixed(2),
      pending: summary.pending_orders,
      completed: summary.completed_orders,
      canceled: summary.canceled_orders,
      quantity: summary.total_quantity,
    };

    navigation.navigate('Orders', {
      screen: 'OrderList',
      params: {
        reportFilter: {
          metric,
          period,
          status,
          value: summary.period,
          summaryValue: summaryValues[metric],
        },
      },
    });
  }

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
                onPress={
                  canOpenSummary
                    ? () => openOrdersForMetric('orders')
                    : undefined
                }
                tone="primary"
                value={summary.total_orders}
              />
              <ReportSummaryCard
                label={period === 'daily' ? 'Daily revenue' : 'Monthly revenue'}
                onPress={
                  canOpenSummary
                    ? () => openOrdersForMetric('revenue')
                    : undefined
                }
                tone="primary"
                value={Number(summary.total_revenue).toFixed(2)}
              />
              <ReportSummaryCard
                label="Pending orders"
                onPress={
                  canOpenSummary
                    ? () => openOrdersForMetric('pending', 'pending')
                    : undefined
                }
                tone="warning"
                value={summary.pending_orders}
              />
              <ReportSummaryCard
                label="Completed orders"
                onPress={
                  canOpenSummary
                    ? () => openOrdersForMetric('completed', 'completed')
                    : undefined
                }
                tone="success"
                value={summary.completed_orders}
              />
              <ReportSummaryCard
                label="Canceled orders"
                onPress={
                  canOpenSummary
                    ? () => openOrdersForMetric('canceled', 'canceled')
                    : undefined
                }
                tone="danger"
                value={summary.canceled_orders}
              />
              <ReportSummaryCard
                label="Total quantity"
                onPress={
                  canOpenSummary
                    ? () => openOrdersForMetric('quantity')
                    : undefined
                }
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

