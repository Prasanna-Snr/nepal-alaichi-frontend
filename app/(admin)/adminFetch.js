export function adminFetch(url, options = {}) {
  const user  = typeof window !== 'undefined' ? localStorage.getItem('user') : null;
  const token = user ? JSON.parse(user).token : null;

  const isFormData = options.body instanceof FormData;

  return fetch(url, {
    ...options,
    headers: {
      // Don't set Content-Type for FormData — browser sets it with the correct boundary
      ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
}
