import { createContext, ReactNode, useContext, useEffect, useMemo, useState } from "react";
import { api, clearToken, storeToken } from "../../api/client";
import { supabase, hasSupabaseConfig } from "../../lib/supabaseClient";
import { User } from "../../types";

interface AuthContextValue {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (data: {
    fullName: string;
    email: string;
    password: string;
    contactNumber: string;
  }) => Promise<User>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;

    async function loadSession() {
      if (!hasSupabaseConfig()) {
        setLoading(false);
        return;
      }

      try {
        const { data } = await supabase.auth.getSession();
        const accessToken = data.session?.access_token ?? null;
        if (!accessToken) {
          if (alive) {
            clearToken();
            setToken(null);
            setUser(null);
          }
          return;
        }

        const response = await api.me();
        if (alive) {
          storeToken(accessToken);
          setToken(accessToken);
          setUser(response.user);
        }
      } catch {
        clearToken();
        if (alive) {
          setToken(null);
          setUser(null);
        }
      } finally {
        if (alive) setLoading(false);
      }
    }

    void loadSession();

    const { data: listener } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (!alive) return;
      const accessToken = session?.access_token ?? null;
      setToken(accessToken);
      if (accessToken) storeToken(accessToken);
      else clearToken();

      if (!accessToken) {
        setUser(null);
        return;
      }

      try {
        const response = await api.me();
        if (alive) setUser(response.user);
      } catch {
        if (alive) setUser(null);
      }
    });

    return () => {
      alive = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      token,
      loading,
      async login(email, password) {
        const response = await api.login(email, password);
        setToken(response.token);
        setUser(response.user);
        return response.user;
      },
      async register(data) {
        const response = await api.register(data);
        setToken(response.token);
        setUser(response.user);
        return response.user;
      },
      async logout() {
        try {
          await api.logout();
        } finally {
          clearToken();
          setToken(null);
          setUser(null);
        }
      }
    }),
    [user, token, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used inside AuthProvider.");
  return value;
}
