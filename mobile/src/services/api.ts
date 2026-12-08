import { Platform } from 'react-native';

import { API_TIMEOUT_MS } from '../constants/api';

const configuredBaseUrl =
  process.env.EXPO_PUBLIC_API_BASE_URL?.trim();

export function getApiBaseUrl(): string {
  const baseUrl =
    configuredBaseUrl ||
    (Platform.OS === 'web'
      ? 'http://localhost:3000'
      : undefined);

  if (!baseUrl) {
    throw new Error(
      'FactTrace server is not configured. Ask the researcher to check the connection.',
    );
  }

  let parsedUrl: URL;

  try {
    parsedUrl = new URL(baseUrl);
  } catch {
    throw new Error(
      'FactTrace server address is invalid. Ask the researcher to check the connection.',
    );
  }

  if (
    parsedUrl.protocol !== 'http:' &&
    parsedUrl.protocol !== 'https:'
  ) {
    throw new Error(
      'FactTrace server address is invalid. Ask the researcher to check the connection.',
    );
  }

  return baseUrl.replace(/\/+$/, '');
}

function getErrorMessage(
  body: unknown,
  status: number,
): string {
  if (
    typeof body === 'object' &&
    body !== null &&
    'error' in body
  ) {
    const error = body.error;

    if (typeof error === 'string') {
      return error;
    }

    if (
      typeof error === 'object' &&
      error !== null &&
      'message' in error &&
      typeof error.message === 'string'
    ) {
      return error.message;
    }
  }

  console.warn('API request failed', status);
  return status >= 500 ? 'FactTrace is temporarily unavailable. Try again.' : 'FactTrace could not complete the request. Check your input and try again.';
}

export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const controller = new AbortController();

  const timeout = setTimeout(
    () => controller.abort(),
    API_TIMEOUT_MS,
  );

  const bodyIsFormData =
    typeof FormData !== 'undefined' &&
    options.body instanceof FormData;

  try {
    const response = await fetch(
      `${getApiBaseUrl()}${endpoint}`,
      {
        ...options,
        signal: controller.signal,
        headers: {
          ...(bodyIsFormData
            ? {}
            : { 'Content-Type': 'application/json' }),
          ...options.headers,
        },
      },
    );

    let responseBody: unknown;

    try {
      responseBody = await response.json();
    } catch {
      throw new Error(
        response.ok
          ? 'FactTrace could not read the response. Try again.'
          : getErrorMessage(null, response.status),
      );
    }

    if (!response.ok) {
      throw new Error(
        getErrorMessage(
          responseBody,
          response.status,
        ),
      );
    }

    return responseBody as T;
  } catch (error) {
    if (
      error instanceof Error &&
      error.name === 'AbortError'
    ) {
      throw new Error(
        'The request timed out. Please try again.',
      );
    }

    if (error instanceof TypeError || (error instanceof Error && /network request failed|failed to fetch|networkerror/i.test(error.message))) {
      console.warn('API connection failed', error);
      throw new Error("Can't reach the FactTrace server. Check the Wi-Fi and try again.");
    }
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}