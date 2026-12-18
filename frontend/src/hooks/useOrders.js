import { useCallback, useMemo, useState } from 'react';
import { getOrders } from '../services/orderService';
import { getApiErrorMessage } from '../utils/apiErrors';

export default function useOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [status, setStatus] = useState('');
  const [date, setDate] = useState('');

  const load = useCallback(async (refresh = false, selectedStatus = status) => {
    if (refresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError(null);
    setSuccessMessage(null);

    try {
      const response = await getOrders({
        status: selectedStatus || undefined,
      });
      setOrders(response.data || []);
      setSuccessMessage(response.message || 'Orders retrieved successfully.');
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
      setSuccessMessage(null);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [status]);

  const refresh = useCallback(() => load(true), [load]);

  const setStatusFilter = useCallback(
    (selectedStatus) => {
      setStatus(selectedStatus);
      load(false, selectedStatus);
    },
    [load]
  );

  const filteredOrders = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase();

    return orders.filter((order) => {
      const matchesSearch =
        !normalizedSearch ||
        String(order.order_id).includes(normalizedSearch) ||
        String(order.customer_name || '')
          .toLowerCase()
          .includes(normalizedSearch);

      const matchesStatus = !status || order.status === status;
      const matchesDate =
        !date ||
        (order.order_date &&
          new Date(order.order_date).toISOString().slice(0, 10) === date);

      return matchesSearch && matchesStatus && matchesDate;
    });
  }, [orders, searchTerm, status, date]);

  return {
    orders: filteredOrders,
    loading,
    refreshing,
    error,
    successMessage,
    searchTerm,
    status,
    date,
    setSearchTerm,
    setStatus: setStatusFilter,
    setDate,
    load,
    refresh,
  };
}

