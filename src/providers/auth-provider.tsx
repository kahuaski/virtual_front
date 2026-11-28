"use client";

import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { ReactNode } from "react";
import { configureHttpClient } from "@/lib/http/client";
import { authService } from "@/services/auth.service";
import type { AuthUser, Permission, SignInInput } from "@/types/api";

export type AuthStatus = "loading" | "authenticated" | "unauthenticated";

export interface AuthContextValue {
  status: AuthStatus;
  user: AuthUser | null;
  permissions: Permission[];
  signIn: (input: SignInInput) => Promise<void>;
  signOut: () => Promise<void>;
  refreshSession: () => Promise<void>;
  hasPermission: (permission: Permission) => boolean;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>("loading");
  const [user, setUser] = useState<AuthUser | null>(null);
  const accessTokenRef = useRef<string | null>(null);
  const refreshPromiseRef = useRef<Promise<string | null> | null>(null);
  const bootstrapPromiseRef = useRef<Promise<void> | null>(null);

  const clearSession = useCallback(() => {
    accessTokenRef.current = null;
    refreshPromiseRef.current = null;
    setUser(null);
    setStatus("unauthenticated");
  }, []);

  const refreshAccessToken = useCallback(async (): Promise<string | null> => {
    if (refreshPromiseRef.current) {
      return refreshPromiseRef.current;
    }

    const promise = (async () => {
      try {
        const tokens = await authService.refresh();
        accessTokenRef.current = tokens.accessToken;
        return tokens.accessToken;
      } catch {
        clearSession();
        return null;
      } finally {
        refreshPromiseRef.current = null;
      }
    })();

    refreshPromiseRef.current = promise;
    return promise;
  }, [clearSession]);

  const refreshSession = useCallback(async () => {
    try {
      const accessToken = await refreshAccessToken();

      if (!accessToken) {
        return;
      }

      const currentUser = await authService.me();
      setUser(currentUser);
      setStatus("authenticated");
    } catch {
      clearSession();
    }
  }, [clearSession, refreshAccessToken]);

  const signIn = useCallback(async (input: SignInInput) => {
    const tokens = await authService.signIn(input);
    accessTokenRef.current = tokens.accessToken;

    try {
      const currentUser = await authService.me();
      setUser(currentUser);
      setStatus("authenticated");
    } catch (error) {
      accessTokenRef.current = null;
      throw error;
    }
  }, []);

  const signOut = useCallback(async () => {
    try {
      await authService.revoke();
    } catch {
      accessTokenRef.current = null;
    }

    clearSession();
  }, [clearSession]);

  const permissions = useMemo(() => user?.permissions ?? [], [user]);

  const hasPermission = useCallback(
    (permission: Permission) => permissions.includes(permission),
    [permissions],
  );

  useEffect(() => {
    configureHttpClient({
      getAccessToken: () => accessTokenRef.current,
      refreshAccessToken,
    });

    if (!bootstrapPromiseRef.current) {
      bootstrapPromiseRef.current = refreshSession().finally(() => {
        bootstrapPromiseRef.current = null;
      });
    }
  }, [refreshAccessToken, refreshSession]);

  const value = useMemo<AuthContextValue>(
    () => ({
      status,
      user,
      permissions,
      signIn,
      signOut,
      refreshSession,
      hasPermission,
    }),
    [status, user, permissions, signIn, signOut, refreshSession, hasPermission],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
