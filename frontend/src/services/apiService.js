import apiClient from './apiClient';

export class ApiError extends Error {
  constructor(message, status, data) {
    super(message);
    this.name = 'ApiError';
    this.isApiError = true;
    this.status = status;
    this.data = data;
  }
}

function normalizeError(error) {
  const responseData = error?.response?.data;
  const message =
    responseData?.message ||
    (error?.code === 'ECONNABORTED'
      ? 'The request timed out. Please try again.'
      : error?.message === 'Network Error'
        ? 'Unable to reach the backend. Check the server address and network connection.'
        : 'Unable to complete the request.');

  return new ApiError(message, error?.response?.status, responseData);
}

async function request(method, url, options = {}) {
  try {
    const response = await apiClient.request({
      method,
      url,
      ...options,
    });
    return response.data;
  } catch (error) {
    throw normalizeError(error);
  }
}

const apiService = {
  get(url, options) {
    return request('get', url, options);
  },
  post(url, data, options) {
    return request('post', url, { ...options, data });
  },
  put(url, data, options) {
    return request('put', url, { ...options, data });
  },
  patch(url, data, options) {
    return request('patch', url, { ...options, data });
  },
  delete(url, options) {
    return request('delete', url, options);
  },
};

export default apiService;
