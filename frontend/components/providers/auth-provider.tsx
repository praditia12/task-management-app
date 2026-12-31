"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";

import { authService, type LoginCredentials } from "@/services/auth.service";
import type { User } from "@/types";
import {
  clearAccessToken,
  getAccessToken,
  saveAccessToken,
} from "@/lib/token-storage";

interface AuthContextValue {
  user: User | null;
  isLoading: boolean;
  login: (credentials: LoginCredentials) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(() => Boolean(getAccessToken()));

  useEffect(() => {
    let active = true;
    function handleUnauthorized() {
      clearAccessToken();
      setUser(null);
      setIsLoading(false);
      router.replace("/login");
    }

    window.addEventListener("task-management:unauthorized", handleUnauthorized);
    if (!getAccessToken()) {
      return () => {
        active = false;
        window.removeEventListener(
          "task-management:unauthorized",
          handleUnauthorized,
        );
      };
    }

    authService
      .me()
      .then((currentUser) => {
        if (active) {
          setUser(currentUser);
        }
      })
      .catch(() => {
        clearAccessToken();
        if (active) {
          setUser(null);
        }
      })
      .finally(() => {
        if (active) {
          setIsLoading(false);
        }
      });

    return () => {
      active = false;
      window.removeEventListener(
        "task-management:unauthorized",
        handleUnauthorized,
      );
    };
  }, [router]);

  const login = useCallback(async (credentials: LoginCredentials) => {
    const result = await authService.login(credentials);
    saveAccessToken(result.access_token);
    setUser(result.user);
  }, []);

  const logout = useCallback(() => {
    clearAccessToken();
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider.");
  }
  return context;
}
