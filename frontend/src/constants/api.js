export const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL;

if (!API_BASE_URL) {
  throw new Error(
    'EXPO_PUBLIC_API_URL is required. Configure it in your Expo environment.'
  );
}

export const API_TIMEOUT_MS = 10000;

