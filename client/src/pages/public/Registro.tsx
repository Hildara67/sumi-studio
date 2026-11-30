import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

export function Registro() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  const enviar = async (evento: FormEvent) => {
    evento.preventDefault();
    setError('');
    if (password.length < 8) {
      setError('La contraseña debe tener al menos 8 caracteres');
      return;
    }
    setEnviando(true);
    try {
      await register(nombre, email, password);
      navigate('/app');
    } catch (fallo) {
      setError(fallo instanceof Error ? fallo.message : 'No se pudo crear la cuenta');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="mx-auto max-w-md">
      <h1 className="titulo">Crear cuenta</h1>
      <p className="mt-2 text-sm text-tinta/70">Guarda tus textos y tus ajustes de voz.</p>
      <form onSubmit={enviar} className="tarjeta-cerezo mt-6 space-y-4">
        <label className="block text-sm font-semibold">
          Nombre
          <input className="input mt-1" required minLength={2} maxLength={80} value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="Ana" />
        </label>
        <label className="block text-sm font-semibold">
          Correo
          <input className="input mt-1" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="tu@correo.com" />
        </label>
        <label className="block text-sm font-semibold">
          Contraseña
          <input className="input mt-1" type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Mínimo 8 caracteres" />
        </label>
        {error && <p className="rounded-lg bg-cerezo-50 px-3 py-2 text-sm text-cerezo-600">{error}</p>}
        <button className="btn-primary w-full" disabled={enviando}>
          {enviando ? 'Creando…' : 'Crear cuenta'}
        </button>
      </form>
      <p className="mt-4 text-sm text-tinta/70">
        ¿Ya tienes cuenta? <Link to="/login" className="enlace">Entrar</Link>
      </p>
    </div>
  );
}
