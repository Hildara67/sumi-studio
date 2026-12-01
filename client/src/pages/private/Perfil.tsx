import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

export function Perfil() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div className="panel-cute text-center">
        <p className="etiqueta mx-auto">Cuenta</p>
        <h1 className="titulo mt-3">Mi perfil</h1>
        <p className="mt-2 text-sm text-tinta/65">Tu espacio personal en Sumi Studio 🌸</p>
      </div>
      <section className="tarjeta space-y-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-lavanda-500">Nombre</p>
          <p className="text-lg font-bold text-lavanda-700">{user?.nombre}</p>
        </div>
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-lavanda-500">Correo</p>
          <p className="text-lg font-semibold text-tinta/80">{user?.email}</p>
        </div>
        {user?.created_at && (
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-lavanda-500">Miembro desde</p>
            <p className="text-sm text-tinta/75">{new Date(user.created_at).toLocaleDateString('es-ES')}</p>
          </div>
        )}
        <button
          className="btn !bg-cerezo-100 !text-cerezo-600 hover:!bg-cerezo-200"
          onClick={async () => {
            await logout();
            navigate('/');
          }}
        >
          Cerrar sesión
        </button>
      </section>

      <section className="tarjeta-lavanda">
        <h2 className="font-display text-xl text-lavanda-700">Ajustes de voz</h2>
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
