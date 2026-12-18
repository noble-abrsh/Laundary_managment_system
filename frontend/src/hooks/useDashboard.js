import { useCallback, useMemo, useState } from 'react';
import { getDashboardData } from '../services/dashboardService';
import { getApiErrorMessage } from '../utils/apiErrors';
import { getLocalDateString } from '../utils/date';

export default function useDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const date = useMemo(() => getLocalDateString(), []);

  const load = useCallback(
    async (refresh = false) => {
      if (refresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError(null);

      try {
        const dashboardData = await getDashboardData(date);
        setData(dashboardData);
      } catch (requestError) {
        setError(getApiErrorMessage(requestError));
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [date]
  );

  const refresh = useCallback(() => load(true), [load]);

  const statistics = useMemo(() => {
    if (!data) {
      return null;
    }

    const customerRows = data.customers?.data || [];
    const orderRows = data.orders?.data || [];
    const summaryRows = data.dailySummary?.data || [];
    const summary =
      summaryRows.find((row) => row.period === date) || summaryRows[0] || null;

    return {
      totalCustomers:
        typeof data.customers?.count === 'number'
          ? data.customers.count
          : customerRows.length,
      totalOrders:
        typeof data.orders?.count === 'number'
          ? data.orders.count
          : orderRows.length,
      pendingOrders: orderRows.filter(
        (order) => order.status === 'pending'
      ).length,
      completedOrders: orderRows.filter(
        (order) => order.status === 'completed'
      ).length,
      canceledOrders: orderRows.filter(
        (order) => order.status === 'canceled'
      ).length,
      dailyRevenue:
        summary?.total_revenue === undefined
          ? null
          : Number(summary.total_revenue),
      recentOrders: orderRows.slice(0, 5),
    };
  }, [data, date]);

  return {
    data,
    statistics,
    loading,
    refreshing,
    error,
    date,
    load,
    refresh,
  };
}

