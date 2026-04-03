import { useEffect, useState } from 'react';
import { avisos } from '../api';
import { format } from 'date-fns';
import { formatarTipoAviso } from '../constants/status';

export default function Avisos() {
  const [lista, setLista] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    avisos.listar().then(({ data }) => setLista(data)).finally(() => setLoading(false));
  }, []);

  return (
    <div className="animate-in">
      <h1 style={{ fontSize: '1.75rem', marginBottom: '2rem' }}>Avisos</h1>
      {loading ? <p>Carregando...</p> : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {lista.map((a) => (
            <div key={a.id} style={{
              padding: '1.5rem',
              background: 'var(--bg-card)',
              borderRadius: 'var(--radius)',
              border: '1px solid rgba(255,255,255,0.06)',
              borderLeft: a.tipo === 'urgente' ? '4px solid var(--danger)' : a.tipo === 'manutencao' ? '4px solid var(--warning)' : '4px solid var(--primary)',
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <h3>{a.titulo}</h3>
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{a.data_publicacao && format(new Date(a.data_publicacao), 'dd/MM/yyyy')} • {formatarTipoAviso(a.tipo)}</span>
              </div>
              <p style={{ color: 'var(--text-muted)', whiteSpace: 'pre-wrap' }}>{a.descricao}</p>
            </div>
          ))}
          {!lista.length && <p style={{ textAlign: 'center', color: 'var(--text-muted)' }}>Nenhum aviso</p>}
        </div>
      )}
    </div>
  );
}
