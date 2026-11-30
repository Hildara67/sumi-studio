import { useState, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export function Layout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [abierto, setAbierto] = useState(false);

  const cerrar = async () => {
    await logout();
    navigate('/');
  };

  const enlacesPublicos = [
    ['/', 'Inicio'],
    ['/metodos', 'Métodos'],
    ['/recursos', 'Aprende más'],
    ['/proyecto', 'Proyecto'],
    ['/ayuda', 'Ayuda'],
  ];

  const enlacesPrivados = [
    ['/app', 'Dictado'],
    ['/memorizar', 'Memorizar'],
    ['/practica', 'Práctica'],
    ['/documentos', 'Mis textos'],
    ['/preferencias', 'Preferencias'],
  ];

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-30 border-b border-lavanda-100 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-3">
          <Link to="/" className="text-xl font-extrabold tracking-tight text-lavanda-600">
            Sumi<span className="text-cerezo-400">Studio</span>
          </Link>
          <button
            className="rounded-lg border border-lavanda-200 px-3 py-1 text-sm text-lavanda-600 md:hidden"
            onClick={() => setAbierto((valor) => !valor)}
            aria-label="Abrir menú"
          >
            ☰
          </button>
          <nav
            className={`${abierto ? 'flex' : 'hidden'} w-full flex-wrap items-center gap-x-4 gap-y-2 text-sm md:flex md:w-auto`}
          >
            {enlacesPublicos.map(([ruta, texto]) => (
              <Link key={ruta} to={ruta} className="font-medium text-tinta hover:text-cerezo-500" onClick={() => setAbierto(false)}>
                {texto}
              </Link>
            ))}
            {user && enlacesPrivados.map(([ruta, texto]) => (
              <Link key={ruta} to={ruta} className="font-semibold text-lavanda-600 hover:text-cerezo-500" onClick={() => setAbierto(false)}>
                {texto}
              </Link>
            ))}
            {user ? (
              <>
                <Link to="/perfil" className="font-medium text-tinta hover:text-cerezo-500" onClick={() => setAbierto(false)}>
                  {user.nombre}
                </Link>
                <button onClick={cerrar} className="btn-secundario !px-3 !py-1.5">
                  Salir
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="font-semibold text-lavanda-600 hover:text-cerezo-500" onClick={() => setAbierto(false)}>
                  Entrar
                </Link>
                <Link to="/registro" className="btn-primary !px-4 !py-1.5" onClick={() => setAbierto(false)}>
                  Regístrate
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-10">{children}</main>

      <footer className="border-t border-lavanda-100 bg-white py-6 text-center text-sm text-lavanda-500">
        © 2026 Sumi Studio · Aprende a memorizar escuchando
      </footer>
    </div>
  );
}
