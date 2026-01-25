// dev helper: automatically set access token in localStorage for development
// Controlled by Vite env vars:
// VITE_DEV_AUTO_AUTH = 'true' to enable
// VITE_DEV_STAFF_TOKEN = use this token directly
// or VITE_DEV_STAFF_USERNAME and VITE_DEV_STAFF_PASSWORD to request token from /api/token/

(async function autoAuth() {
  try {
    const enabled = import.meta.env.VITE_DEV_AUTO_AUTH === 'true';
    if (!enabled) return;

    const token = import.meta.env.VITE_DEV_STAFF_TOKEN;
    const refresh = import.meta.env.VITE_DEV_REFRESH_TOKEN;
    const apiBase = import.meta.env.VITE_API_BASE || 'http://127.0.0.1:8000//api';

    if (token) {
      localStorage.setItem('accessToken', token.startsWith('Bearer ') ? token : `Bearer ${token}`);
      if (refresh) localStorage.setItem('refreshToken', refresh);
      console.info('[autoAuth] accessToken set from VITE_DEV_STAFF_TOKEN');
      return;
    }

    const username = import.meta.env.VITE_DEV_STAFF_USERNAME;
    const password = import.meta.env.VITE_DEV_STAFF_PASSWORD;
    if (username && password) {
      try {
        const resp = await fetch(`${apiBase.replace(/\/$/, '')}/token/`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username, password }),
        });
        if (!resp.ok) {
          console.warn('[autoAuth] token request failed', resp.status);
          return;
        }
        const data = await resp.json();
        if (data.access) {
          localStorage.setItem('accessToken', `Bearer ${data.access}`);
        }
        if (data.refresh) {
          localStorage.setItem('refreshToken', data.refresh);
        }
        console.info('[autoAuth] obtained tokens via credentials');
      } catch (err) {
        console.warn('[autoAuth] token request error', err);
      }
    }
  } catch (err) {
    // swallow errors in dev helper
    // eslint-disable-next-line no-console
    console.warn('[autoAuth] error', err);
  }
})();
