export function getApiErrorMessage(error) {
  if (error?.message && error?.isApiError) {
    return error.message;
  }

  if (error?.response?.data?.message) {
    return error.response.data.message;
  }

  if (error?.message === 'Network Error') {
    return 'Unable to reach the backend. Check the server address and network connection.';
  }

  return 'Unable to load dashboard data.';
}

