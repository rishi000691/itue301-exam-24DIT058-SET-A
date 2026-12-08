const API_URL = import.meta.env.VITE_API_URL;

// One place for fetch: adds the token, parses JSON, throws on non-2xx.
export async function api(path, { method = 'GET', body, token, signal } = {}) {
  const headers = {};
  if (body) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
    signal,
  });
  const json = await res.json().catch(() => ({}));

  if (!res.ok) {
    const error = new Error(json.message || `Request failed (${res.status})`);
    error.status = res.status; // callers check this for 401
    throw error;
  }
  return json;
}
