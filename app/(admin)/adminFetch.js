// Wrapper around fetch that automatically adds the JWT Authorization header
// for admin API requests. Safe to call on client side only.
export function adminFetch(url, options = {}) {
  const user = typeof window !== 'undefined' ? localStorage.getItem('user') : null;
  const token = user ? JSON.parse(user).token : null;

  return fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
}
