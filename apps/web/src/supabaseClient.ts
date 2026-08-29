import { createClient } from '@supabase/supabase-js';

// Default to your live Supabase project URL
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://xuvgpwpiqrwmuwqzbwbo.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'dummy-anon-key-to-prevent-startup-crash';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    // Use a standard browser redirect flow so Google sees a valid redirect_uri
    // and the app can complete auth without a hash-based callback route.
    flowType: 'pkce',
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
  },
});

export async function fetchWithAuth(url: string, options: RequestInit = {}): Promise<Response> {
  const { data: { session } } = await supabase.auth.getSession();
  const token = session?.access_token || 'mock-token';

  const headers: Record<string, string> = {};
  
  // Copy options.headers safely
  if (options.headers) {
    const rawHeaders = options.headers as Record<string, string>;
    Object.keys(rawHeaders).forEach(key => {
      headers[key] = rawHeaders[key];
    });
  }

  // Set Authorization
  headers['Authorization'] = `Bearer ${token}`;

  // Default content type to application/json if not set
  if (!headers['Content-Type'] && !(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  return fetch(url, {
    ...options,
    headers
  });
}
