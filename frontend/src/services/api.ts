function resolveApiBaseUrl(): string {
  const raw = (import.meta.env.VITE_API_BASE_URL || '').trim().replace(/\/+$/, '');
  if (!raw) {
    return '/api';
  }
  if (raw.startsWith('/')) {
    return raw;
  }
  const withProtocol =
    raw.startsWith('http://') || raw.startsWith('https://') ? raw : `https://${raw}`;
  return withProtocol.endsWith('/api') ? withProtocol : `${withProtocol}/api`;
}

export const API_BASE_URL = resolveApiBaseUrl();

export async function apiFetch<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers ?? {}),
    },
    ...options,
  });

  if (!response.ok) {
    let message = `Request failed with status ${response.status}`;
    if (response.status === 405 && API_BASE_URL === '/api' && import.meta.env.PROD) {
      message =
        'API request hit static hosting (HTTP 405). Set VITE_API_BASE_URL to your live Render backend URL and redeploy.';
    } else {
      try {
        const errorBody = (await response.json()) as {
          message?: string;
          details?: { field?: string; message?: string }[];
        };
        if (errorBody?.details && errorBody.details.length > 0 && errorBody.details[0]?.message) {
          message = errorBody.details[0].message;
        } else if (errorBody?.message) {
          message = errorBody.message;
        }
      } catch {
        // Preserve fallback message if response body is not JSON
      }
    }
    throw new Error(message);
  }

  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    throw new Error(
      `API returned non-JSON response (${contentType || 'unknown'}). Set VITE_API_BASE_URL in Vercel to https://<your-render-service>.onrender.com/api and redeploy.`
    );
  }

  return response.json() as Promise<T>;
}
