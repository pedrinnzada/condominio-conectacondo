import { useEffect, useCallback } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Calendar, Package, Users, Bell, CreditCard, MessageSquare, Car, FileText, User, LogOut } from 'lucide-react';
import { useSocket } from '../hooks/useSocket';
import toast, { Toaster } from 'react-hot-toast';

const nav = [
  { to: '/', icon: LayoutDashboard, label: 'Início' },
  { to: '/mural', icon: MessageSquare, label: 'Mural' },
  { to: '/reservas', icon: Calendar, label: 'Reservas' },
  { to: '/encomendas', icon: Package, label: 'Encomendas' },
  { to: '/visitantes', icon: Users, label: 'Visitantes' },
  { to: '/avisos', icon: Bell, label: 'Avisos' },
  { to: '/financeiro', icon: CreditCard, label: 'Financeiro' },
  { to: '/chamados', icon: MessageSquare, label: 'Chamados' },
  { to: '/veiculos', icon: Car, label: 'Veículos' },
  { to: '/documentos', icon: FileText, label: 'Documentos' },
  { to: '/perfil', icon: User, label: 'Perfil' },
];

export default function Layout() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('usuario') || '{}');
  
  // Memoized notification callback to prevent re-renders
  const notificationCallbacks = useCallback({
    onNotification: (notif) => {
      try {
        toast(notif.mensagem, {
          duration: 5000,
          position: 'top-right',
          icon: '🔔',
          style: {
            borderRadius: '10px',
            background: '#1e293b',
            color: '#fff',
            border: '1px solid rgba(255,255,255,0.1)'
          }
        });
      } catch (error) {
        console.error('Erro ao mostrar toast de notificação:', error);
      }
    }
  }, []);

  // Safe socket initialization - won't crash if errors
  const hasValidUser = user?.id;
  if (hasValidUser) {
    useSocket(user.id, notificationCallbacks);
  }

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    navigate('/login');
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <aside style={{
        width: 240,
        background: 'var(--bg-card)',
        borderRight: '1px solid rgba(255,255,255,0.06)',
        padding: '1.5rem 0',
        display: 'flex',
        flexDirection: 'column',
      }}>
        <div style={{ padding: '0 1.5rem', marginBottom: '2rem' }}>
          <h1 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--primary)' }}>Morador</h1>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 2 }}>Área do Condomínio</p>
        </div>
        <nav style={{ flex: 1 }}>
          {nav.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              style={({ isActive }) => ({
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: '0.75rem 1.5rem',
                color: isActive ? 'var(--primary)' : 'var(--text-muted)',
                background: isActive ? 'rgba(0,102,255,0.1)' : 'transparent',
                borderLeft: isActive ? '3px solid var(--primary)' : '3px solid transparent',
                textDecoration: 'none',
                transition: 'all 0.2s',
              })}
            >
              <Icon size={20} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div style={{ padding: '0 1.5rem', marginTop: 'auto' }}>
          <button
            onClick={handleLogout}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              width: '100%',
              padding: '0.75rem',
              background: 'transparent',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: 8,
              color: 'var(--text-muted)',
              fontSize: 14,
            }}
          >
            <LogOut size={18} />
            Sair
          </button>
        </div>
      </aside>
      <main style={{ flex: 1, padding: '2rem', overflow: 'auto' }}>
        <Outlet />
      </main>
    </div>
  );
}
