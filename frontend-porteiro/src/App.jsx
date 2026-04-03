import { Routes, Route, Navigate } from 'react-router-dom';
import { useEffect } from 'react';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Reservas from './pages/Reservas';
import Encomendas from './pages/Encomendas';
import Visitantes from './pages/Visitantes';
import Chamados from './pages/Chamados';
import Moradores from './pages/Moradores';
import Avisos from './pages/Avisos';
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
        <Route path="chamados" element={<Chamados />} />
        <Route path="moradores" element={<Moradores />} />
        <Route path="avisos" element={<Avisos />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
