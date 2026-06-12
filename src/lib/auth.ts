import { useMemo, useSyncExternalStore } from "react";
import { api, TOKEN_KEY, USER_KEY } from "./api";

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role?: string;
  is_active?: boolean;
}

type Listener = () => void;
const listeners = new Set<Listener>();
let cachedUserRaw: string | null = null;
let cachedUser: AdminUser | null = null;

function emit() {
  listeners.forEach((l) => l());
}

function read<T>(key: string): T | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(key);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export const authStore = {
  getToken(): string | null {
    if (typeof window === "undefined") return null;
    return localStorage.getItem(TOKEN_KEY);
  },
  getUser(): AdminUser | null {
    if (typeof window === "undefined") return null;
    const raw = localStorage.getItem(USER_KEY);
    if (!raw) {
      cachedUserRaw = null;
      cachedUser = null;
      return null;
    }
    if (raw === cachedUserRaw) {
      return cachedUser;
    }
    try {
      const parsed = JSON.parse(raw) as AdminUser;
      cachedUserRaw = raw;
      cachedUser = parsed;
      return parsed;
    } catch {
      cachedUserRaw = null;
      cachedUser = null;
      return null;
    }
  },
  isAuthenticated(): boolean {
    return !!this.getToken();
  },
  setSession(token: string, user: AdminUser) {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    cachedUserRaw = JSON.stringify(user);
    cachedUser = user;
    emit();
  },
  clear() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    cachedUserRaw = null;
    cachedUser = null;
    emit();
  },
  subscribe(l: Listener) {
    listeners.add(l);
    return () => listeners.delete(l);
  },
};

export function useAuth() {
  const user = useSyncExternalStore(
    (l) => authStore.subscribe(l),
    () => authStore.getUser(),
    () => null,
  );
  const token = useSyncExternalStore(
    (l) => authStore.subscribe(l),
    () => authStore.getToken(),
    () => null,
  );
  return useMemo(() => ({ user, token, isAuthenticated: !!token }), [user, token]);
}

export async function loginRequest(email: string, password: string) {
  const { data } = await api.post("/auth/login", { email, password });
  if (!data?.success) throw new Error(data?.message || "Login failed");
  authStore.setSession(data.token, data.user);
  return data.user as AdminUser;
}

export function logout() {
  authStore.clear();
  if (typeof window !== "undefined") window.location.href = "/login";
}
