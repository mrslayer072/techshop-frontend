"use client";

import { createContext, useContext, useEffect, type ReactNode } from "react";
import { apiClient } from "@/lib/apiClient";
import {
  storage,
  useSession,
  type StoredAuth,
  type StoredUser,
} from "@/lib/authStorage";

interface Registration {
  name: string;
  email: string;
  password: string;
  phone?: string;
}

async function login(email: string, password: string) {
  storage.set(
    await apiClient.post<StoredAuth>("/auth/login", { email, password }),
  );
}

async function register(input: Registration) {
  storage.set(await apiClient.post<StoredAuth>("/auth/register", input));
}

async function logout() {
  const auth = storage.get();
  storage.clear();
  if (auth) {
    // Local logout succeeds even when the API is offline.
    await apiClient
      .post("/auth/logout", { refreshToken: auth.refreshToken })
      .catch(() => {});
  }
}

const actions = { login, register, logout, patchUser: storage.patchUser };
type AuthContextValue = ReturnType<typeof useSession> & typeof actions;
const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const session = useSession();
  const userId = session.user?.id;

  useEffect(() => {
    if (!userId) return;
    const controller = new AbortController();
    apiClient
      .get<StoredUser>("/auth/me", { signal: controller.signal })
      .then((fresh) => {
        if (!controller.signal.aborted && storage.get()?.user.id === fresh.id) {
          storage.patchUser(fresh);
        }
      })
      // apiClient clears expired sessions. Keep cached details on network errors.
      .catch(() => {});
    return () => controller.abort();
  }, [userId]);

  return (
    <AuthContext.Provider value={{ ...session, ...actions }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
