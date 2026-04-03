import { useEffect, useState } from 'react';
import { dashboard } from '../api';
import { format } from 'date-fns';
import { Link } from 'react-router-dom';
import { useSocket } from '../hooks/useSocket';
import toast from 'react-hot-toast';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const usuario = JSON.parse(localStorage.getItem('usuario') || '{}');

  useSocket(usuario.id, {
    onEncomendaNova: () => { toast.success('Você recebeu uma encomenda!'); carregar(); },
    onReservaAtualizada: () => { toast.success('Sua reserva foi atualizada!'); carregar(); },
  });

  const carregar = () => {
    dashboard.morador()
      .then(({ data: d }) => setData(d))
      .catch(() => setData({ encomendasPendentes: 0, boletosPendentes: 0, avisosRecentes: [] }))
      .finally(() => setLoading(false));
  };

  useEffect(() => { carregar(); }, []);

  if (loading || !data) return <div style={{ padding: '2rem' }}>Carregando...</div>;

  return (
    <div className="animate-in">
      <h1 style={{ fontSize: '1.75rem', marginBottom: '0.5rem' }}>Olá!</h1>
      <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>Bem-vindo ao app do condomínio</p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
        <Link to="/encomendas" style={{ textDecoration: 'none' }}>
          <div style={{
            padding: '1.5rem',
            background: 'var(--bg-card)',
            borderRadius: 'var(--radius)',
            border: '1px solid rgba(255,255,255,0.06)',
          }}>
            <div style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--warning)' }}>{data.encomendasPendentes ?? 0}</div>
            <div style={{ fontSize: 14, color: 'var(--text-muted)' }}>Encomendas na portaria</div>
          </div>
        </Link>
        <Link to="/financeiro" style={{ textDecoration: 'none' }}>
          <div style={{
            padding: '1.5rem',
            background: 'var(--bg-card)',
            borderRadius: 'var(--radius)',
            border: '1px solid rgba(255,255,255,0.06)',
          }}>
            <div style={{ fontSize: '2rem', fontWeight: 700, color: data.boletosPendentes > 0 ? 'var(--danger)' : 'var(--success)' }}>{data.boletosPendentes ?? 0}</div>
            <div style={{ fontSize: 14, color: 'var(--text-muted)' }}>Boletos pendentes</div>
          </div>
        </Link>
      </div>

      <div style={{
        background: 'var(--bg-card)',
        borderRadius: 'var(--radius)',
        border: '1px solid rgba(255,255,255,0.06)',
        padding: '1.5rem',
      }}>
        <h2 style={{ marginBottom: '1rem', fontSize: '1.1rem' }}>Avisos Recentes</h2>
        {data.avisosRecentes?.length ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {data.avisosRecentes.map((a) => (
              <div key={a.id} style={{ padding: 12, background: 'var(--bg)', borderRadius: 8, borderLeft: '4px solid var(--primary)' }}>
                <strong>{a.titulo}</strong>
                <p style={{ marginTop: 4, color: 'var(--text-muted)', fontSize: 14 }}>{a.descricao?.substring(0, 120)}...</p>
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{a.data_publicacao && format(new Date(a.data_publicacao), 'dd/MM/yyyy')}</span>
              </div>
            ))}
          </div>
        ) : (
          <p style={{ color: 'var(--text-muted)' }}>Nenhum aviso recente</p>
        )}
      </div>
    </div>
  );
}
