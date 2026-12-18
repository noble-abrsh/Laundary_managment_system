import { useCallback, useState } from 'react';
import {
  getCustomers,
  searchCustomers,
} from '../services/customerService';
import { getApiErrorMessage } from '../utils/apiErrors';

export default function useCustomers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchMode, setSearchMode] = useState('name');

  const load = useCallback(async (refresh = false) => {
    if (refresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError(null);
    setSuccessMessage(null);

    try {
      const response = await getCustomers();
      setCustomers(response.data || []);
      setSuccessMessage(response.message || 'Customers retrieved successfully.');
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
      setSuccessMessage(null);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  const search = useCallback(async (term, mode = searchMode) => {
    const normalizedTerm = term.trim();
    if (!normalizedTerm) {
      await load();
      return;
    }

    setLoading(true);
    setError(null);
    setSuccessMessage(null);

    try {
      const response = await searchCustomers(normalizedTerm, mode);
      setCustomers(response.data || []);
      setSuccessMessage(response.message || 'Customers retrieved successfully.');
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
      setSuccessMessage(null);
    } finally {
      setLoading(false);
    }
  }, [load, searchMode]);

  const refresh = useCallback(() => load(true), [load]);

  return {
    customers,
    loading,
    refreshing,
    error,
    successMessage,
    searchTerm,
    searchMode,
    setSearchTerm,
    setSearchMode,
    search,
    load,
    refresh,
  };
}

