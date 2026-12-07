import { createClient } from '@supabase/supabase-js';

// The browser never knows the Supabase URL or key.
// Every request goes through /api/sb (a Netlify Function) which adds the key server-side.
export const API = location.origin + '/api/sb';

// The admin session lives in sessionStorage: it disappears when the tab/browser is closed,
// so a stolen or shared phone does not stay signed in. Nothing is persisted across sessions.
const safeSession = (() => { try { sessionStorage.setItem('__t', '1'); sessionStorage.removeItem('__t'); return sessionStorage; } catch { return undefined; } })();

// Clean up the old persistent session that earlier versions kept in localStorage.
try { localStorage.removeItem('sangwon-auth'); } catch {}

export const sb = createClient(API, 'proxy', {
  auth: {
    storageKey: 'sangwon-auth',
    storage: safeSession,            // undefined → supabase-js falls back to memory only
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: false        // never accept tokens from the URL (hash routing is used for pages)
  }
});
