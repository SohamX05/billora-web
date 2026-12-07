import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { fetchSession, logout as apiLogout } from '../api';
import type { AuthSessionResponse, LoginResponse } from '../api/types';

type AuthContextValue = {
  session: AuthSessionResponse;
  loading: boolean;
  refreshSession: () => Promise<AuthSessionResponse>;
  setAuthenticatedUser: (user: LoginResponse) => void;
  signOut: () => Promise<void>;
};

const emptySession: AuthSessionResponse = {
  authenticated: false,
  user: null,
  trial: null,
  orders: [],
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<AuthSessionResponse>(emptySession);
  const [loading, setLoading] = useState(true);

  const refreshSession = useCallback(async () => {
    try {
      const next = await fetchSession();
      setSession(next);
      return next;
    } catch {
      setSession(emptySession);
      return emptySession;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshSession();
  }, [refreshSession]);

  const setAuthenticatedUser = useCallback((user: LoginResponse) => {
    setSession((prev) => ({
      ...prev,
      authenticated: true,
      user,
    }));
  }, []);

  const signOut = useCallback(async () => {
    try {
      await apiLogout();
    } finally {
      setSession(emptySession);
    }
  }, []);

  return (
    <AuthContext.Provider value={{ session, loading, refreshSession, setAuthenticatedUser, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
