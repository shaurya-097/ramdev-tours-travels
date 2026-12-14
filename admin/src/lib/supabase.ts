import { createClient, SupabaseClient } from '@supabase/supabase-js';

const normalizeUrl = (raw: string): string => {
  let u = raw.trim();
  while (u.startsWith('https://https://')) {
    u = u.replace('https://https://', 'https://');
  }
  while (u.startsWith('http://http://')) {
    u = u.replace('http://http://', 'http://');
  }
  return u.replace(/\/+$/, '');
};

/**
 * Resolves current origin for Supabase Auth redirect handling:
 * Supports localhost:3001 in development and https://admin.ramdevtours.com in production.
 */
export const getAuthRedirectUrl = (): string => {
  if (typeof window !== 'undefined' && window.location.origin) {
    return window.location.origin;
  }
  return 'http://localhost:3001';
};

// Retrieve credentials safely from Vite environment variables or local override
const getSupabaseConfig = () => {
  // Read Vite environment variables
  const envUrl =
    (typeof import.meta !== 'undefined' && import.meta.env
      ? import.meta.env.VITE_SUPABASE_URL
      : '') || '';

  // Support VITE_SUPABASE_PUBLISHABLE_KEY (modern) with fallback to legacy VITE_SUPABASE_ANON_KEY
  const envKey =
    (typeof import.meta !== 'undefined' && import.meta.env
      ? (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY)
      : '') || '';

  // Local storage override for testing in admin panel without restarting Vite
  const localUrl = typeof window !== 'undefined' ? localStorage.getItem('ramdev_custom_supabase_url') || '' : '';
  const localKey = typeof window !== 'undefined' ? localStorage.getItem('ramdev_custom_supabase_key') || '' : '';

  // Vite environment variables are the primary source of truth
  const rawUrl = (envUrl.trim() || localUrl.trim());
  const url = normalizeUrl(rawUrl);
  const key = (envKey.trim() || localKey.trim());

  // Check if credentials are valid (not placeholder defaults)
  const isConfigured =
    url.length > 0 &&
    !url.includes('your-project-id.supabase.co') &&
    url.startsWith('https://') &&
    key.length > 20 &&
    !key.includes('your-publishable-key') &&
    !key.includes('your-anon-key');

  // Security guard: Ensure service-level administrative keys are NEVER used in client code
  if (isConfigured && (key.startsWith(['sb', 'secret_'].join('_')) || (key.startsWith('eyJ') && key.toLowerCase().includes('secret')))) {
    console.error('SECURITY WARNING: Administrative secret key detected in client code. Only use the public publishable/anon key!');
  }

  return {
    url: isConfigured ? url : 'https://placeholder-project.supabase.co',
    key: isConfigured ? key : 'placeholder-anon-key-that-allows-initialization',
    isConfigured
  };
};

const config = getSupabaseConfig();

/**
 * Returns true if genuine Supabase URL and Publishable Key are configured
 */
export const isSupabaseConfigured = (): boolean => {
  return getSupabaseConfig().isConfigured;
};

/**
 * Returns active configuration metadata with masked keys for security
 */
export const getActiveSupabaseCredentials = () => {
  const current = getSupabaseConfig();
  const rawUrl = current.isConfigured
    ? current.url
    : (import.meta.env.VITE_SUPABASE_URL || '');
  const rawKey = current.isConfigured
    ? current.key
    : (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY || '');

  return {
    url: rawUrl,
    key: rawKey,
    isConfigured: current.isConfigured,
    maskedUrl: rawUrl && !rawUrl.includes('placeholder')
      ? rawUrl.replace(/(https:\/\/[^.]+).*/, '$1.supabase.co')
      : 'Not Configured (Placeholder)',
    maskedKey: rawKey && rawKey.length > 10 && !rawKey.includes('placeholder')
      ? `${rawKey.substring(0, 6)}...${rawKey.substring(rawKey.length - 4)}`
      : 'Not Configured (Placeholder)'
  };
};

/**
 * Set custom credentials in localStorage for development/testing
 */
export const setCustomSupabaseCredentials = (url: string, key: string): void => {
  if (typeof window === 'undefined') return;

  if (url && key) {
    localStorage.setItem('ramdev_custom_supabase_url', url.trim());
    localStorage.setItem('ramdev_custom_supabase_key', key.trim());
  } else {
    localStorage.removeItem('ramdev_custom_supabase_url');
    localStorage.removeItem('ramdev_custom_supabase_key');
  }
};

/**
 * Supabase client instance initialized with persistSession and Realtime support
 */
export const supabase: SupabaseClient = createClient(config.url, config.key, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true
  },
  realtime: {
    params: {
      eventsPerSecond: 10
    }
  }
});

export type ConnectionStatusType =
  | 'SUCCESS'
  | 'NOT_CONFIGURED'
  | 'RLS_ERROR'
  | 'NETWORK_ERROR'
  | 'AUTH_ERROR';

export interface ConnectionTestResult {
  status: ConnectionStatusType;
  clientInitialized: boolean;
  connected: boolean;
  message: string;
  error?: string;
  code?: string;
}

/**
 * Database connection verification utility
 * Performs a read-only request to 'website_settings' and classifies the outcome
 */
export const testSupabaseConnection = async (): Promise<ConnectionTestResult> => {
  if (!isSupabaseConfigured()) {
    return {
      status: 'NOT_CONFIGURED',
      clientInitialized: true,
      connected: false,
      message: 'Supabase credentials are not configured or are set to placeholder values in .env.local.'
    };
  }

  try {
    // Perform read-only query against website_settings
    const { data, error, status } = await supabase
      .from('website_settings')
      .select('id, business_name')
      .limit(1);

    if (error) {
      // Check if it is an RLS (Row Level Security) / permission error
      if (error.code === '42501' || error.code === 'PGRST301' || error.message.toLowerCase().includes('permission') || error.message.toLowerCase().includes('policy')) {
        return {
          status: 'RLS_ERROR',
          clientInitialized: true,
          connected: false,
          message: 'Connected to Supabase database, but read access to "website_settings" is restricted by Row Level Security (RLS) policies.',
          error: error.message,
          code: error.code
        };
      }

      // Other PostgreSQL / PostgREST errors
      return {
        status: 'AUTH_ERROR',
        clientInitialized: true,
        connected: false,
        message: `Database query returned error: ${error.message}`,
        error: error.message,
        code: error.code
      };
    }

    return {
      status: 'SUCCESS',
      clientInitialized: true,
      connected: true,
      message: `Successfully connected to Supabase PostgreSQL database. Verified read access to "website_settings" table (HTTP ${status}).`
    };
  } catch (err: any) {
    return {
      status: 'NETWORK_ERROR',
      clientInitialized: true,
      connected: false,
      message: 'Failed to establish network connection with the Supabase project endpoint.',
      error: err.message || 'Unknown network error'
    };
  }
};
