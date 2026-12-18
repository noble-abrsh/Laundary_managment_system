import apiService from './apiService';

export async function getCustomers() {
  return apiService.get('/customers');
}

export async function getOrders() {
  return apiService.get('/orders');
}

export async function getDailySummary(date) {
  return apiService.get('/orders/summary/daily', {
    params: { date },
  });
}

export async function getDashboardData(date) {
  const [customers, orders, dailySummary] = await Promise.all([
    getCustomers(),
    getOrders(),
    getDailySummary(date),
  ]);

  return {
    customers,
    orders,
    dailySummary,
  };
}

