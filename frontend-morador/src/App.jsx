import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Reservas from './pages/Reservas';
import Encomendas from './pages/Encomendas';
import Visitantes from './pages/Visitantes';
import Avisos from './pages/Avisos';
import Financeiro from './pages/Financeiro';
import Chamados from './pages/Chamados';
import Veiculos from './pages/Veiculos';
import Documentos from './pages/Documentos';
import Perfil from './pages/Perfil';
import Mural from './pages/Mural';

function ProtectedRoute({ children }) {

  const token = localStorage.getItem('token');
  if (!token) return <Navigate to="/login" replace />;
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
        <Route index element={<Dashboard />} />
        <Route path="mural" element={<Mural />} />
        <Route path="reservas" element={<Reservas />} />

        <Route path="encomendas" element={<Encomendas />} />
        <Route path="visitantes" element={<Visitantes />} />
        <Route path="avisos" element={<Avisos />} />
        <Route path="financeiro" element={<Financeiro />} />
        <Route path="chamados" element={<Chamados />} />
        <Route path="veiculos" element={<Veiculos />} />
        <Route path="documentos" element={<Documentos />} />
        <Route path="perfil" element={<Perfil />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
