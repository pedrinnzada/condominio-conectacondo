import { useEffect, useCallback, useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Calendar, Package, Users, Bell, CreditCard, MessageSquare, Car, FileText, User, LogOut, Menu, X, Sun, Moon } from 'lucide-react';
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
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [theme, setTheme] = useState('dark');
  const user = JSON.parse(localStorage.getItem('usuario') || '{}');

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') || (window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
    setTheme(savedTheme);
    document.documentElement.dataset.theme = savedTheme;
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
    document.documentElement.dataset.theme = newTheme;
    localStorage.setItem('theme', newTheme);
  };
  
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
    <div className="layout">
      <Toaster />
      <button className="sidebar-toggle" onClick={() => setSidebarOpen(!sidebarOpen)} aria-label="Menu">
        {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
      </button>
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>

        <div className="sidebar-brand">
          <span className="sidebar-logo">Morador</span>
          <span className="sidebar-sublogo">Área do Condomínio</span>
          <button className="theme-toggle" onClick={toggleTheme} title={`Mudar para tema ${theme === 'dark' ? 'claro' : 'escuro'}`} aria-label="Toggle theme">
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </div>
        <nav className="sidebar-nav">
          {nav.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              onClick={() => setSidebarOpen(false)}
            >
              <Icon size={20} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-footer">
          <button className="btn btn-ghost logout-btn" onClick={handleLogout}>
            <LogOut size={18} />
            Sair
          </button>
        </div>
      </aside>
      <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)} data-open={sidebarOpen} />
      <main className="main-content">
        <Outlet />
      </main>
      <style>{`
        .layout { display: flex; min-height: 100vh; }
        .theme-toggle {
          margin-left: auto;
          width: 36px;
          height: 36px;
          border-radius: 50%;
          background: transparent;
          color: var(--text-muted);
          border: none;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.3s ease;
        }
        .theme-toggle:hover {
          background: var(--bg-hover);
          color: var(--text);
          transform: rotate(180deg);
        }
        .sidebar-toggle {
          display: none;
          position: fixed;
          bottom: 20px;
          right: 20px;
          z-index: 100;
          width: 52px;
          height: 52px;
          border-radius: 50%;
          background: linear-gradient(135deg, var(--primary), #2563eb);
          color: white;
          box-shadow: 0 4px 20px var(--primary-glow);
          transition: all 0.2s;
        }
        .sidebar-toggle:hover { transform: scale(1.05); }
        .sidebar {
          width: 260px;
          background: var(--bg-card);
          border-right: 1px solid rgba(255,255,255,0.06);
          padding: 1.5rem 0;
          display: flex;
          flex-direction: column;
          flex-shrink: 0;
        }
        .sidebar-brand {
          padding: 0 1.5rem 2rem;
          border-bottom: 1px solid rgba(255,255,255,0.06);
        }
        .sidebar-logo {
          font-size: 1.25rem;
          font-weight: 700;
          background: linear-gradient(135deg, var(--primary), #60a5fa);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }
        .sidebar-sublogo { font-size: 0.7rem; color: var(--text-muted); display: block; margin-top: 2px; }
        .sidebar-nav { flex: 1; padding: 1rem 0; overflow-y: auto; }
        .nav-link {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 0.75rem 1.5rem;
          color: var(--text-muted);
          text-decoration: none;
          transition: all 0.2s;
          border-left: 3px solid transparent;
        }
        .nav-link:hover { color: var(--text); background: rgba(255,255,255,0.03); }
        .nav-link.active {
          color: var(--primary);
          background: rgba(59, 130, 246, 0.1);
          border-left-color: var(--primary);
        }
        .sidebar-footer { padding: 1rem 1.5rem; border-top: 1px solid rgba(255,255,255,0.06); }
        .logout-btn { width: 100%; justify-content: center; }
        .main-content { flex: 1; padding: 2rem; overflow: auto; }
        .sidebar-overlay {
          display: none;
          position: fixed;
          inset: 0;
          background: rgba(0,0,0,0.5);
          z-index: 98;
          opacity: 0;
          pointer-events: none;
          transition: opacity 0.2s;
        }
        .sidebar-overlay[data-open="true"] {
          display: block;
          opacity: 1;
          pointer-events: auto;
        }
        @media (max-width: 1024px) {
          .sidebar-toggle { display: flex; align-items: center; justify-content: center; }
          .sidebar {
            position: fixed;
            top: 0;
            left: 0;
            bottom: 0;
            z-index: 99;
            transform: translateX(-100%);
            transition: transform 0.3s;
          }
          .sidebar.open { transform: translateX(0); }
          .main-content { padding: 1.5rem; padding-bottom: 80px; }
          .table-container { -webkit-overflow-scrolling: touch; }
        }
        .table-container {
          overflow-x: auto;
          -webkit-overflow-scrolling: touch;
          scrollbar-width: thin;
          scrollbar-color: rgba(255,255,255,0.2) transparent;
        }
        .table-container::-webkit-scrollbar {
          height: 8px;
        }
        .table-container::-webkit-scrollbar-track {
          background: rgba(0,0,0,0.2);
          border-radius: 4px;
        }
        .table-container::-webkit-scrollbar-thumb {
          background: rgba(255,255,255,0.2);
          border-radius: 4px;
        }
      `}</style>
    </div>
  );
}
