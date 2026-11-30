import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { api } from '../lib/api';
import type { Usuario } from '../types';

interface AuthContextValue {
  user: Usuario | null;
  cargando: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (nombre: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<Usuario | null>(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    api
      .me()
      .then(({ user: actual }) => setUser(actual))
      .catch(() => setUser(null))
      .finally(() => setCargando(false));
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      cargando,
      login: async (email, password) => {
        const { user: actual } = await api.login(email, password);
        setUser(actual);
      },
      register: async (nombre, email, password) => {
        const { user: actual } = await api.register(nombre, email, password);
        setUser(actual);
      },
      logout: async () => {
        await api.logout();
        setUser(null);
      },
    }),
    [user, cargando],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return context;
}
