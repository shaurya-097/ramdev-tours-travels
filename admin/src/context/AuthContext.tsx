import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { User, AdminUserRecord } from '../models/types';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { StorageService } from '../services/storageService';

export interface AdminAuthResult {
  success: boolean;
  error?: string;
  user?: User;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isAdminAuthorized: boolean;
  isLoading: boolean;
  isSupabaseAuth: boolean;
  authError: string | null;
  login: (email: string, pass: string) => Promise<AdminAuthResult>;
  logout: () => Promise<void>;
  verifyAdminUser: (userId: string) => Promise<{ authorized: boolean; adminRecord?: AdminUserRecord; error?: string }>;
  clearAuthError: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isAdminAuthorized, setIsAdminAuthorized] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSupabaseAuth, setIsSupabaseAuth] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const clearAuthError = useCallback(() => {
    setAuthError(null);
  }, []);

  /**
   * Authorizes a Supabase Auth user by verifying their presence and active status
   * in public.admin_users (where admin_users.user_id = auth.users.id).
   */
  const verifyAdminUser = useCallback(
    async (userId: string): Promise<{ authorized: boolean; adminRecord?: AdminUserRecord; error?: string }> => {
      if (!isSupabaseConfigured()) {
        return { authorized: false, error: 'Supabase authentication is not configured.' };
      }

      try {
        const { data, error } = await supabase
          .from('admin_users')
          .select('user_id, full_name, role, is_active, created_at, updated_at')
          .eq('user_id', userId)
          .maybeSingle();

        if (error) {
          console.warn('Admin authorization verification query error:', error.message);
          const isFetchError = error.message?.toLowerCase().includes('fetch');
          const friendly = isFetchError
            ? "Database connection failed ('Failed to fetch'). The configured Supabase project host is unreachable. Please verify your VITE_SUPABASE_URL."
            : `Database authorization check failed: ${error.message}`;
          return {
            authorized: false,
            error: friendly
          };
        }

        if (!data) {
          return {
            authorized: false,
            error: 'Access Denied: Your account is authenticated, but is not registered in the RAMDEV Tours & Travels administrator directory (public.admin_users).'
          };
        }

        if (data.is_active !== true) {
          return {
            authorized: false,
            error: 'Access Denied: Your administrator account has been deactivated. Please contact the administrator.'
          };
        }

        return {
          authorized: true,
          adminRecord: data as AdminUserRecord
        };
      } catch (err: any) {
        const raw = err.message || 'Error verifying administrator credentials.';
        const isFetchError = raw.toLowerCase().includes('fetch');
        const friendly = isFetchError
          ? "Database connection failed ('Failed to fetch'). The configured Supabase project host is unreachable. Please verify your VITE_SUPABASE_URL."
          : raw;
        return {
          authorized: false,
          error: friendly
        };
      }
    },
    []
  );

  useEffect(() => {
    let isMounted = true;

    const initAuth = async () => {
      const configured = isSupabaseConfigured();
      if (isMounted) {
        setIsSupabaseAuth(configured);
        setIsLoading(true);
      }

      if (configured) {
        try {
          const { data: { session }, error: sessionErr } = await supabase.auth.getSession();

          if (sessionErr) {
            console.warn('Supabase getSession notice:', sessionErr.message);
          }

          if (session?.user && isMounted) {
            // Verify active admin_users record for this session's user ID
            const authCheck = await verifyAdminUser(session.user.id);

            if (authCheck.authorized && authCheck.adminRecord) {
              const verifiedUser: User = {
                id: session.user.id,
                name: authCheck.adminRecord.full_name || session.user.user_metadata?.name || session.user.email?.split('@')[0] || 'Admin',
                email: session.user.email || '',
                role: (authCheck.adminRecord.role as any) || 'admin',
                avatar: session.user.user_metadata?.avatar_url,
                isActive: true
              };

              if (isMounted) {
                setUser(verifiedUser);
                setIsAdminAuthorized(true);
                setAuthError(null);
                StorageService.setAuthUser(verifiedUser);
                setIsLoading(false);
              }
              return;
            } else {
              // Unauthorized user has a Supabase session: sign them out immediately
              console.warn('Unauthorized session detected during session restore. Signing out user.');
              await supabase.auth.signOut();
              if (isMounted) {
                setUser(null);
                setIsAdminAuthorized(false);
                setAuthError(authCheck.error || 'Access Denied: Account is not an authorized administrator.');
                StorageService.setAuthUser(null);
                setIsLoading(false);
              }
              return;
            }
          }
        } catch (e: any) {
          console.warn('Supabase auth session initialization notice:', e);
        }
      }

      if (!configured) {
        if (isMounted) {
          setUser(null);
          setIsAdminAuthorized(false);
          setIsLoading(false);
        }
        return;
      }

      if (isMounted) setIsLoading(false);
    };

    initAuth();

    // Subscribe to Supabase Auth state changes
    const { data: authListener } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (event === 'SIGNED_OUT' || !session?.user) {
          if (isMounted) {
            setUser(null);
            setIsAdminAuthorized(false);
            StorageService.setAuthUser(null);
          }
          return;
        }

        if (session?.user && (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED' || event === 'USER_UPDATED')) {
          const authCheck = await verifyAdminUser(session.user.id);
          if (authCheck.authorized && authCheck.adminRecord) {
            const verifiedUser: User = {
              id: session.user.id,
              name: authCheck.adminRecord.full_name || session.user.user_metadata?.name || session.user.email?.split('@')[0] || 'Admin',
              email: session.user.email || '',
              role: (authCheck.adminRecord.role as any) || 'admin',
              avatar: session.user.user_metadata?.avatar_url,
              isActive: true
            };
            if (isMounted) {
              setUser(verifiedUser);
              setIsAdminAuthorized(true);
              setAuthError(null);
              StorageService.setAuthUser(verifiedUser);
            }
          } else {
            // Unauthorized authenticated user
            await supabase.auth.signOut();
            if (isMounted) {
              setUser(null);
              setIsAdminAuthorized(false);
              setAuthError(authCheck.error || 'Access Denied: Account is not an authorized administrator.');
              StorageService.setAuthUser(null);
            }
          }
        }
      }
    );

    return () => {
      isMounted = false;
      authListener?.subscription?.unsubscribe();
    };
  }, [verifyAdminUser]);

  /**
   * Authenticate administrator credentials against Supabase Auth,
   * then verify authorization against public.admin_users (user_id = auth.users.id, is_active = true)
   */
  const login = async (
    email: string,
    pass: string
  ): Promise<AdminAuthResult> => {
    setAuthError(null);
    const cleanEmail = email.trim().toLowerCase();

    // 1. Primary: Real Supabase Authentication
    if (!isSupabaseConfigured()) {
      const errMsg = 'Authentication service is not configured.';
      setAuthError(errMsg);
      return { success: false, error: errMsg };
    }

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password: pass
      });

      if (error) {
        const isFetchError = error.message?.toLowerCase().includes('fetch');
        const friendly = isFetchError
          ? "Unable to connect to Supabase ('Failed to fetch'). The configured project URL is unreachable. If your Supabase project was recently recreated, please update VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in .env.local and restart the server."
          : error.message;
        setAuthError(friendly);
        return { success: false, error: friendly };
      }

      if (data?.user) {
        // Connect and verify in public.admin_users
        const authCheck = await verifyAdminUser(data.user.id);

        if (!authCheck.authorized || !authCheck.adminRecord) {
          // If valid Supabase Auth user is NOT present in admin_users or inactive, sign out immediately
          await supabase.auth.signOut();
          setUser(null);
          setIsAdminAuthorized(false);
          StorageService.setAuthUser(null);
          const errMsg = authCheck.error || 'Access Denied: Your account is authenticated in Supabase Auth, but is not registered or active in public.admin_users.';
          setAuthError(errMsg);
          return { success: false, error: errMsg };
        }

        // User is fully authenticated and authorized
        const authUser: User = {
          id: data.user.id,
          name: authCheck.adminRecord.full_name || data.user.user_metadata?.name || data.user.email?.split('@')[0] || 'Admin',
          email: data.user.email || cleanEmail,
          role: (authCheck.adminRecord.role as any) || 'admin',
          avatar: data.user.user_metadata?.avatar_url,
          isActive: true
        };

        setUser(authUser);
        setIsAdminAuthorized(true);
        setAuthError(null);
        StorageService.setAuthUser(authUser);
        return { success: true, user: authUser };
      }

      return { success: false, error: 'Failed to retrieve user session.' };
    } catch (err: any) {
      const msg = err.message || 'Supabase authentication failed';
      const isFetchError = msg.toLowerCase().includes('fetch');
      const friendly = isFetchError
        ? "Unable to connect to Supabase ('Failed to fetch'). The configured project URL is unreachable. If your Supabase project was recently recreated, please update VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in .env.local and restart the server."
        : msg;
      setAuthError(friendly);
      return { success: false, error: friendly };
    }
  };

  /**
   * Secure administrator logout: signs out of Supabase Auth and clears all local session state
   */
  const logout = async (): Promise<void> => {
    if (isSupabaseConfigured()) {
      try {
        await supabase.auth.signOut();
      } catch (e) {
        console.warn('Supabase signout notice:', e);
      }
    }
    StorageService.setAuthUser(null);
    setUser(null);
    setIsAdminAuthorized(false);
    setAuthError(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user && isAdminAuthorized,
        isAdminAuthorized,
        isLoading,
        isSupabaseAuth,
        authError,
        login,
        logout,
        verifyAdminUser,
        clearAuthError
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
