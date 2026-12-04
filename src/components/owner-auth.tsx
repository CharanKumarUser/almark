"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

export interface OwnerSessionUser {
  userId: string;
  email: string;
  fullName: string | null;
}

interface OwnerAuthContextValue {
  user: OwnerSessionUser | null;
  isLoading: boolean;
  refreshSession: () => Promise<void>;
  logout: () => Promise<void>;
}

const OwnerAuthContext = createContext<OwnerAuthContextValue | null>(null);

function normalizeOwnerUser(payload: unknown) {
  if (!payload || typeof payload !== "object") {
    return null;
  }

  const user = (payload as { user?: unknown }).user;

  if (!user || typeof user !== "object") {
    return null;
  }

  const value = user as {
    userId?: unknown;
    email?: unknown;
    fullName?: unknown;
  };

  if (typeof value.userId !== "string" || typeof value.email !== "string") {
    return null;
  }

  return {
    userId: value.userId,
    email: value.email,
    fullName: typeof value.fullName === "string" ? value.fullName : null,
  } satisfies OwnerSessionUser;
}

export function OwnerAuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<OwnerSessionUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadSession = async (showLoading: boolean) => {
    if (showLoading) {
      setIsLoading(true);
    }

    try {
      const response = await fetch("/api/auth/session", {
        method: "GET",
        cache: "no-store",
      });

      if (!response.ok) {
        setUser(null);
        return;
      }

      const payload = await response.json().catch(() => null);
      setUser(normalizeOwnerUser(payload));
    } catch {
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void loadSession(true);
  }, []);

  const refreshSession = async () => {
    await loadSession(true);
  };

  const logout = async () => {
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
      });
    } finally {
      setUser(null);
      setIsLoading(false);
    }
  };

  return (
    <OwnerAuthContext.Provider
      value={{
        user,
        isLoading,
        refreshSession,
        logout,
      }}
    >
      {children}
    </OwnerAuthContext.Provider>
  );
}

export function useOwnerAuth() {
  const context = useContext(OwnerAuthContext);

  if (!context) {
    throw new Error("useOwnerAuth must be used within OwnerAuthProvider");
  }

  return context;
}
