import apiService from './apiService';

export async function getDailySummary(date) {
  return apiService.get('/orders/summary/daily', {
    params: date ? { date } : undefined,
  });
}

export async function getMonthlySummary(month) {
  return apiService.get('/orders/summary/monthly', {
    params: month ? { month } : undefined,
  });
}

