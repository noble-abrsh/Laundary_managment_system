import apiService from './apiService';

export async function getCustomers() {
  return apiService.get('/customers');
}

export async function searchCustomers(term, mode = 'name') {
  return apiService.get('/customers/search', {
    params: {
      [mode === 'phone' ? 'phone' : 'name']: term,
    },
  });
}

export async function getCustomer(customerId) {
  return apiService.get(`/customers/${customerId}`);
}

export async function createCustomer(customer) {
  return apiService.post('/customers', customer);
}

export async function updateCustomer(customerId, updates) {
  return apiService.put(`/customers/${customerId}`, updates);
}

export async function deleteCustomer(customerId) {
  return apiService.delete(`/customers/${customerId}`);
}

export async function getCustomerOrders(customerId) {
  return apiService.get(`/orders/customer/${customerId}`);
}

