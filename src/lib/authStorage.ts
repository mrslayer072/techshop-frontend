import { useMemo } from "react";
import { browserStorage } from "./browserStorage";

export interface StoredUser {
  id: string;
  email: string;
  name: string;
  role: "CUSTOMER" | "ADMIN";
  phone?: string | null;
}

export interface StoredAuth {
  user: StoredUser;
  accessToken: string;
  refreshToken: string;
}

const session = browserStorage("techshop_auth_v1");

function parseAuth(raw: string | null): StoredAuth | null {
  if (!raw) return null;
  try {
    const auth: StoredAuth = JSON.parse(raw);
    if (
      !auth?.user?.id ||
      typeof auth.user.name !== "string" ||
      typeof auth.user.email !== "string" ||
      !auth.accessToken ||
      !auth.refreshToken
    ) {
      return null;
    }
    return auth;
  } catch {
    return null;
  }
}

export function useSession() {
  const raw = session.useValue();
  const user = useMemo(() => parseAuth(raw ?? null)?.user ?? null, [raw]);
  return { user, hydrated: raw !== undefined };
}

export const storage = {
  get: () => parseAuth(session.read()),
  set: (auth: StoredAuth) => session.write(JSON.stringify(auth)),
  clear: () => session.write(null),
  patchUser(patch: Partial<StoredUser>) {
    const current = storage.get();
    if (current)
      storage.set({ ...current, user: { ...current.user, ...patch } });
  },
};
