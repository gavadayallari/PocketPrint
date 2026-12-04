const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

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
    throw new Error(message);
  }

  return response.json() as Promise<T>;
}
