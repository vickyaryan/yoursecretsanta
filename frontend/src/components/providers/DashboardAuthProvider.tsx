"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  apiClient,
  clearStoredTokens,
  getStoredTokens,
  setStoredTokens,
} from "@/lib/api-client";
import type { RoleName, UserProfile } from "@/lib/api-types";

interface DashboardAuthContextValue {
  user: UserProfile | null;
  role: RoleName | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  isAdmin: boolean;
  login: (email: string, password: string) => Promise<UserProfile>;
  register: (payload: {
    name: string;
    email: string;
    phone?: string;
    password: string;
  }) => Promise<UserProfile>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const DashboardAuthContext = createContext<DashboardAuthContextValue | null>(null);

const ADMIN_ROLES: RoleName[] = [
  "SUPER_ADMIN",
  "ADMIN",
  "PRODUCT_MANAGER",
  "ORDER_MANAGER",
];

export function DashboardProviders({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30_000,
            retry: 1,
            refetchOnWindowFocus: false,
          },
        },
      })
  );

  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refreshProfile = useCallback(async () => {
    const { accessToken } = getStoredTokens();
    if (!accessToken) {
      setUser(null);
      setIsLoading(false);
      return;
    }
    try {
      const res = await apiClient.get<UserProfile>("/users/me");
      setUser(res.data);
    } catch {
      clearStoredTokens();
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      void refreshProfile();
    }, 0);
    return () => clearTimeout(timer);
  }, [refreshProfile]);

  const login = useCallback(
    async (email: string, password: string) => {
      const res = await apiClient.post<{
        accessToken: string;
        refreshToken: string;
      }>("/auth/login", { email, password });
      setStoredTokens(res.data.accessToken, res.data.refreshToken);
      const profile = await apiClient.get<UserProfile>("/users/me");
      setUser(profile.data);
      return profile.data;
    },
    []
  );

  const register = useCallback(
    async (payload: {
      name: string;
      email: string;
      phone?: string;
      password: string;
    }) => {
      const res = await apiClient.post<{
        accessToken: string;
        refreshToken: string;
      }>("/auth/register", payload);
      setStoredTokens(res.data.accessToken, res.data.refreshToken);
      const profile = await apiClient.get<UserProfile>("/users/me");
      setUser(profile.data);
      return profile.data;
    },
    []
  );

  const logout = useCallback(async () => {
    const { refreshToken } = getStoredTokens();
    try {
      if (refreshToken) {
        await apiClient.post("/auth/logout", { refreshToken });
      }
    } catch {
      // Ignore logout network error
    } finally {
      clearStoredTokens();
      setUser(null);
      queryClient.clear();
    }
  }, [queryClient]);

  const role = user?.role?.name ?? null;
  const isAdmin = role !== null && ADMIN_ROLES.includes(role);

  return (
    <QueryClientProvider client={queryClient}>
      <DashboardAuthContext.Provider
        value={{
          user,
          role,
          isLoading,
          isAuthenticated: Boolean(user),
          isAdmin,
          login,
          register,
          logout,
          refreshProfile,
        }}
      >
        {children}
      </DashboardAuthContext.Provider>
    </QueryClientProvider>
  );
}

export function useDashboardAuth() {
  const ctx = useContext(DashboardAuthContext);
  if (!ctx) {
    throw new Error("useDashboardAuth must be used inside DashboardProviders");
  }
  return ctx;
}
