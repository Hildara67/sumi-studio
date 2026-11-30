import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

export function Perfil() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div>
        <p className="etiqueta">Cuenta</p>
        <h1 className="titulo">Mi perfil</h1>
      </div>
      <section className="tarjeta space-y-4">
        <div>
          <p className="text-xs uppercase tracking-wide text-lavanda-500">Nombre</p>
          <p className="text-lg font-semibold">{user?.nombre}</p>
        </div>
        <div>
          <p className="text-xs uppercase tracking-wide text-lavanda-500">Correo</p>
          <p className="text-lg font-semibold">{user?.email}</p>
        </div>
        {user?.created_at && (
          <div>
            <p className="text-xs uppercase tracking-wide text-lavanda-500">Miembro desde</p>
            <p className="text-sm">{new Date(user.created_at).toLocaleDateString('es-ES')}</p>
          </div>
        )}
        <button
          className="btn !bg-cerezo-100 !text-cerezo-600"
          onClick={async () => {
            await logout();
            navigate('/');
          }}
        >
          Cerrar sesión
        </button>
      </section>

      <section className="tarjeta-lavanda">
        <h2 className="font-bold text-lavanda-600">Ajustes de voz</h2>
        <p className="mt-2 text-sm text-tinta/70">
          Velocidad, tono, volumen e idioma se guardan en tu cuenta. Puedes cambiarlos cuando quieras.
        </p>
        <Link to="/preferencias" className="btn-secundario mt-4">
          Abrir ajustes de voz
        </Link>
      </section>
    </div>
  );
}
