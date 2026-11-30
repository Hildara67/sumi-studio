import { Link, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { ProtectedRoute } from './components/ProtectedRoute';
import { AuthProvider } from './hooks/useAuth';
import { Home } from './pages/public/Home';
import { Metodos } from './pages/public/Metodos';
import { Recursos } from './pages/public/Recursos';
import { Proyecto } from './pages/public/Proyecto';
import { Ayuda } from './pages/public/Ayuda';
import { Contacto } from './pages/public/Contacto';
import { Login } from './pages/public/Login';
import { Registro } from './pages/public/Registro';
import { Dictado } from './pages/private/Dictado';
import { Memorizar } from './pages/private/Memorizar';
import { Practica } from './pages/private/Practica';
import { Documentos } from './pages/private/Documentos';
import { DocumentoEdit } from './pages/private/DocumentoEdit';
import { Preferencias } from './pages/private/Preferencias';
import { Perfil } from './pages/private/Perfil';

function NoEncontrado() {
  return (
    <div className="text-center">
      <h1 className="titulo">Página no encontrada</h1>
      <Link to="/" className="enlace mt-4 inline-block">Volver al inicio</Link>
    </div>
  );
}

export function App() {
  return (
    <AuthProvider>
      <Layout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/metodos" element={<Metodos />} />
          <Route path="/recursos" element={<Recursos />} />
          <Route path="/proyecto" element={<Proyecto />} />
          <Route path="/ayuda" element={<Ayuda />} />
          <Route path="/contacto" element={<Contacto />} />
          <Route path="/login" element={<Login />} />
          <Route path="/registro" element={<Registro />} />
          <Route path="/app" element={<ProtectedRoute><Dictado /></ProtectedRoute>} />
          <Route path="/memorizar" element={<ProtectedRoute><Memorizar /></ProtectedRoute>} />
          <Route path="/practica" element={<ProtectedRoute><Practica /></ProtectedRoute>} />
          <Route path="/documentos" element={<ProtectedRoute><Documentos /></ProtectedRoute>} />
          <Route path="/documentos/:id" element={<ProtectedRoute><DocumentoEdit /></ProtectedRoute>} />
          <Route path="/preferencias" element={<ProtectedRoute><Preferencias /></ProtectedRoute>} />
          <Route path="/perfil" element={<ProtectedRoute><Perfil /></ProtectedRoute>} />
          <Route path="*" element={<NoEncontrado />} />
        </Routes>
      </Layout>
    </AuthProvider>
  );
}
