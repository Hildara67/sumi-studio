import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

export function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  const enviar = async (evento: FormEvent) => {
    evento.preventDefault();
    setError('');
    setEnviando(true);
    try {
      await login(email, password);
      navigate('/app');
    } catch (fallo) {
      setError(fallo instanceof Error ? fallo.message : 'No se pudo iniciar sesión');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="mx-auto max-w-md">
      <h1 className="titulo">Entrar</h1>
      <p className="mt-2 text-sm text-tinta/70">Continúa practicando con tus textos guardados.</p>
      <form onSubmit={enviar} className="tarjeta-lavanda mt-6 space-y-4">
        <label className="block text-sm font-semibold">
          Correo
          <input className="input mt-1" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="tu@correo.com" />
        </label>
        <label className="block text-sm font-semibold">
          Contraseña
          <input className="input mt-1" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />
        </label>
        {error && <p className="rounded-lg bg-cerezo-50 px-3 py-2 text-sm text-cerezo-600">{error}</p>}
        <button className="btn-primary w-full" disabled={enviando}>
          {enviando ? 'Entrando…' : 'Entrar'}
        </button>
      </form>
      <p className="mt-4 text-sm text-tinta/70">
        ¿No tienes cuenta? <Link to="/registro" className="enlace">Regístrate</Link>
      </p>
      <p className="mt-4 rounded-xl bg-lavanda-50 px-4 py-3 text-xs text-lavanda-600">
        Cuenta de demostración: <strong>demo@sumi-studio.local</strong> / <strong>demo1234</strong>
      </p>
    </div>
  );
}
