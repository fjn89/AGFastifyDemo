const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';

export async function apiRequest(path, options = {}) {
  const hasBody = options.body !== undefined;

  let response;

  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      headers: {
        ...(hasBody
          ? {
              'Content-Type': 'application/json',
            }
          : {}),
        ...(options.token
          ? {
              Authorization: `Bearer ${options.token}`,
            }
          : {}),
        ...options.headers,
      },
      method: options.method ?? 'GET',
      body: hasBody ? JSON.stringify(options.body) : undefined,
    });
  } catch {
    throw new Error(
      'Could not reach the API. Check that the backend is running and CORS/API URL settings are correct.',
    );
  }

  if (response.status === 204) {
    return null;
  }

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    const error = new Error(payload?.message || 'Request failed');
    error.status = response.status;
    error.payload = payload;
    throw error;
  }

  return payload;
}
