import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, cargando } = useAuth();
  if (cargando) {
    return <p className="text-center text-lavanda-500">Cargando…</p>;
  }
  if (!user) return <Navigate to="/login" replace />;
  return <>{children}</>;
}
