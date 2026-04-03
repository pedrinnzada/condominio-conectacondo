import { useEffect, useState } from 'react';
import { Calendar, Package, Users, MessageSquare } from 'lucide-react';
import { dashboard } from '../api';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { formatarTipo } from '../constants/areas';

const cards = [
  { key: 'reservasPendentes', icon: Calendar, label: 'Reservas Pendentes', color: '#0066ff' },
  { key: 'encomendasPortaria', icon: Package, label: 'Encomendas na Portaria', color: '#ff9500' },
  { key: 'visitantesAguardando', icon: Users, label: 'Visitantes Hoje', color: '#34c759' },
  { key: 'chamadosAbertos', icon: MessageSquare, label: 'Chamados Abertos', color: '#ff3b30' },
];

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboard.porteiro()
      .then(({ data }) => setData(data))
      .catch(() => setData({ reservasPendentes: 0, encomendasPortaria: 0, visitantesAguardando: 0, chamadosAbertos: 0 }))
      .finally(() => setLoading(false));
  }, []);

  if (loading || !data) {
    return <div style={{ padding: '2rem' }}>Carregando...</div>;
  }

  return (
    <div className="animate-in">
      <h1 style={{ fontSize: '1.75rem', marginBottom: '0.5rem' }}>Dashboard</h1>
      <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>Visão geral do condomínio</p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
        {cards.map(({ key, icon: Icon, label, color }) => (
          <div
            key={key}
            style={{
              padding: '1.5rem',
              background: 'var(--bg-card)',
              borderRadius: 'var(--radius)',
              border: '1px solid rgba(255,255,255,0.06)',
              transition: 'transform 0.2s',
            }}
          >
            <Icon size={32} color={color} style={{ marginBottom: 12 }} />
            <div style={{ fontSize: '2rem', fontWeight: 700 }}>{data[key] ?? 0}</div>
            <div style={{ fontSize: 14, color: 'var(--text-muted)' }}>{label}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
        <div style={{
          background: 'var(--bg-card)',
          borderRadius: 'var(--radius)',
          border: '1px solid rgba(255,255,255,0.06)',
          padding: '1.5rem',
        }}>
          <h2 style={{ marginBottom: '1rem', fontSize: '1.1rem' }}>Últimas Encomendas</h2>
          {data.ultimasEncomendas?.length ? (
            <ul style={{ listStyle: 'none' }}>
              {data.ultimasEncomendas.map((e) => (
                <li key={e.id} style={{ padding: '0.5rem 0', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                  <strong>{e.morador_nome}</strong> - Bloco {e.bloco} Apt {e.apartamento} - {e.tipo}
                  <span style={{ color: 'var(--text-muted)', fontSize: 12 }}> • Código: {e.codigo_retirada}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p style={{ color: 'var(--text-muted)' }}>Nenhuma encomenda na portaria</p>
          )}
        </div>
        <div style={{
          background: 'var(--bg-card)',
          borderRadius: 'var(--radius)',
          border: '1px solid rgba(255,255,255,0.06)',
          padding: '1.5rem',
        }}>
          <h2 style={{ marginBottom: '1rem', fontSize: '1.1rem' }}>Reservas Pendentes</h2>
          {data.ultimasReservas?.length ? (
            <ul style={{ listStyle: 'none' }}>
              {data.ultimasReservas.map((r) => (
                <li key={r.id} style={{ padding: '0.5rem 0', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                  <strong>{r.morador_nome}</strong> - {formatarTipo(r.tipo_area)} - {r.data && format(new Date(r.data), "dd/MM/yyyy", { locale: ptBR })}
                </li>
              ))}
            </ul>
          ) : (
            <p style={{ color: 'var(--text-muted)' }}>Nenhuma reserva pendente</p>
          )}
        </div>
      </div>
    </div>
  );
}
