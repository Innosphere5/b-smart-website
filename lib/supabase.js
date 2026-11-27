import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://rxnvxqrzgecynpxjobkh.supabase.co';
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_KEY || 'sb_publishable_XPwu7-Cx7wQHzSOAeuB2rA_JSvjvTCd';

const isServer = typeof window === 'undefined';

export const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
  },
  ...(isServer
    ? {
        global: {
          fetch: (url, options = {}) =>
            fetch(url, {
              ...options,
              cache: 'no-store',
            }),
        },
      }
    : {}),
});

export default supabase;
