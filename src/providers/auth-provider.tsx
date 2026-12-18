"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useQueryClient } from "@tanstack/react-query";
import { authApi } from "@/features/auth/auth.api";
import { ROLE_DASHBOARD_PATHS, type UserRole } from "@/constants";
import { clearStoredToken, getStoredToken, setStoredToken } from "@/lib/utils";
import type { AuthUser, LoginPayload, RegisterPayload } from "@/types";

interface AuthContextValue {
  user: AuthUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (
    payload: LoginPayload,
    options?: { branchPortal?: boolean },
  ) => Promise<AuthUser>;
  register: (payload: RegisterPayload) => Promise<AuthUser>;
  logout: () => void;
  refreshProfile: () => Promise<AuthUser | null>;
  getDashboardPath: (role?: UserRole) => string;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const queryClient = useQueryClient();

  const refreshProfile = useCallback(async (): Promise<AuthUser | null> => {
    const token = getStoredToken();
    if (!token) {
      setUser(null);
      setIsLoading(false);
      return null;
    }

    try {
      const response = await authApi.getProfile();
      setUser(response.data);
      return response.data;
    } catch {
      clearStoredToken();
      setUser(null);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    const initAuth = async () => {
      const token = getStoredToken();
      if (!token) {
        if (active) {
          setUser(null);
          setIsLoading(false);
        }
        return;
      }
      try {
        const response = await authApi.getProfile();
        if (active) setUser(response.data);
      } catch {
        clearStoredToken();
        if (active) setUser(null);
      } finally {
        if (active) setIsLoading(false);
      }
    };
    void initAuth();
    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(
    async (
      payload: LoginPayload,
      options?: { branchPortal?: boolean },
    ): Promise<AuthUser> => {
      const res = options?.branchPortal
        ? await authApi.loginBranch(payload)
        : await authApi.login(payload);

      setStoredToken(res.data.token);

      const profileRes = await authApi.getProfile();
      setUser(profileRes.data);
      queryClient.clear();
      return profileRes.data;
    },
    [queryClient],
  );

  const register = useCallback(
    async (payload: RegisterPayload): Promise<AuthUser> => {
      const res = await authApi.register(payload);
      return res.data;
    },
    [],
  );

  const logout = useCallback(() => {
    clearStoredToken();
    setUser(null);
    queryClient.clear();
  }, [queryClient]);

  const getDashboardPath = useCallback(
    (role?: UserRole) => {
      const effectiveRole = role ?? user?.role;
      if (!effectiveRole) return "/login";
      return ROLE_DASHBOARD_PATHS[effectiveRole] ?? "/customer/dashboard";
    },
    [user?.role],
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isLoading,
      isAuthenticated: Boolean(user),
      login,
      register,
      logout,
      refreshProfile,
      getDashboardPath,
    }),
    [
      user,
      isLoading,
      login,
      register,
      logout,
      refreshProfile,
      getDashboardPath,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}
