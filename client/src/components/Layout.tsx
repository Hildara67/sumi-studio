import { useState, type ReactNode } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Logo } from './Logo';
import { Paisaje } from './Paisaje';
import { Petalos } from './Petalos';
import { AsistenteFlotante } from './AsistenteFlotante';
import { BotonesCompartir } from './BotonesCompartir';
import { useAuth } from '../hooks/useAuth';
import { enlacesMenu } from '../lib/navegacion';

export function Layout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [abierto, setAbierto] = useState(false);

  const cerrar = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className="relative min-h-screen">
      <Paisaje />
      <Petalos />

      <header className="barra-rosa sticky top-0 z-30 border-b border-cerezo-200/70">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-3">
          <Link to="/" className="group flex items-center gap-2" aria-label="Sumi Studio, ir al inicio">
            <span className="relative">
              <span className="absolute -inset-1 rounded-full bg-cerezo-100/70 blur-sm transition group-hover:bg-cerezo-200/80" aria-hidden="true" />
              <Logo className="relative h-11 w-11 shrink-0 drop-shadow-sm transition duration-300 group-hover:rotate-[-6deg] group-hover:scale-105" />
            </span>
            <span className="leading-none">
              <span className="block font-display text-xl tracking-tight text-lavanda-700">
                Sumi<span className="text-cerezo-500">Studio</span>
              </span>
              <span className="block text-[0.65rem] font-bold tracking-[0.2em] text-lavanda-400">tu espacio de estudio</span>
            </span>
          </Link>

          <button
            className="rounded-lg border border-cerezo-300 bg-white/60 px-3 py-1 text-sm text-lavanda-600 md:hidden"
            onClick={() => setAbierto((valor) => !valor)}
            aria-label="Abrir menú"
            aria-expanded={abierto}
          >
            ☰
          </button>

          <nav
            className={`${abierto ? 'flex' : 'hidden'} w-full flex-col gap-3 text-sm md:flex md:w-auto md:flex-row md:items-center`}
            aria-label="Navegación principal"
          >
            <div className="flex flex-wrap items-center gap-x-1 gap-y-1 md:gap-x-2">
              {enlacesMenu.map(({ ruta, texto, privado }) => {
                const esModulo = ['/app', '/memorizar', '/practica'].includes(ruta);
                return (
                  <NavLink
                    key={ruta}
                    to={ruta}
                    end={ruta === '/'}
                    onClick={() => setAbierto(false)}
                    title={privado && !user ? 'Requiere iniciar sesión' : undefined}
                    className={({ isActive }) =>
                      `enlace-barra ${esModulo ? 'ring-1 ring-cerezo-200/80 bg-cerezo-50/60' : ''} ${isActive ? 'enlace-barra-activo' : ''}`
                    }
                  >
                    {esModulo && <span aria-hidden="true" className="mr-1 text-[0.7rem] text-cerezo-400">✦</span>}
                    {texto}
                  </NavLink>
                );
              })}
            </div>

            <div className="flex items-center gap-2 md:ml-3">
              {user ? (
                <>
                  <Link to="/perfil" className="enlace-barra" onClick={() => setAbierto(false)}>
                    {user.nombre}
                  </Link>
                  <button onClick={cerrar} className="btn-secundario !px-3 !py-1.5">
                    Salir
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" className="enlace-barra" onClick={() => setAbierto(false)}>
                    Entrar
                  </Link>
                  <Link to="/registro" className="btn-primary !px-4 !py-1.5" onClick={() => setAbierto(false)}>
                    Regístrate
                  </Link>
                </>
              )}
            </div>
          </nav>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-6xl px-5 py-10">{children}</main>

      <footer className="relative z-10 overflow-hidden border-t border-cerezo-200/70 bg-white/60 py-8 text-sm text-lavanda-600 backdrop-blur">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cerezo-300 to-transparent" aria-hidden="true" />
        <div className="mx-auto max-w-6xl px-5 text-center">
          <p className="font-display text-lg text-lavanda-700">
            Sumi<span className="text-cerezo-500">Studio</span> <span aria-hidden="true">🌸</span>
          </p>
          <p className="mt-1 text-sm text-tinta/65">Un rinconcito cute para estudiar, escuchar y memorizar.</p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-x-3 gap-y-2">
            <Link to="/contacto" className="enlace text-sm">Contacto</Link>
            <span aria-hidden="true" className="text-cerezo-300">✿</span>
            <Link to="/proyecto" className="enlace text-sm">Sobre el proyecto</Link>
            <span aria-hidden="true" className="text-cerezo-300">✿</span>
            <BotonesCompartir compacto />
          </div>
          <p className="mt-4 text-xs text-lavanda-400">© 2026 Sumi Studio · Hecho con cariño para aprender mejor</p>
        </div>
      </footer>

      <AsistenteFlotante />
    </div>
  );
}
