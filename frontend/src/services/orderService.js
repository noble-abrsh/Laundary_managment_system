import apiService from './apiService';

export async function createOrder(order) {
  return apiService.post('/orders', order);
}

export async function getOrders({ customerId, status } = {}) {
  const params = {};
  if (customerId) {
    params.customer_id = customerId;
  }
  if (status) {
    params.status = status;
  }

  return apiService.get('/orders', { params });
}

export async function getOrder(orderId) {
  return apiService.get(`/orders/${orderId}`);
}

export async function updateOrder(orderId, updates) {
  return apiService.put(`/orders/${orderId}`, updates);
}

export async function updateOrderStatus(orderId, status) {
  return apiService.patch(`/orders/${orderId}/status`, {
    status,
  });
}

export async function deleteOrder(orderId) {
  return apiService.delete(`/orders/${orderId}`);
}

export async function getCustomerOrders(customerId) {
  return apiService.get(`/orders/customer/${customerId}`);
}

