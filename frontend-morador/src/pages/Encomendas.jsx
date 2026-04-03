import { useEffect, useState } from 'react';
import { encomendas } from '../api';
import { format } from 'date-fns';
import { formatarStatusEncomenda } from '../constants/status';

export default function Encomendas() {
  const [lista, setLista] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    encomendas.listar().then(({ data }) => setLista(data)).finally(() => setLoading(false));
  }, []);

  return (
    <div className="animate-in">
      <h1 style={{ fontSize: '1.75rem', marginBottom: '2rem' }}>Encomendas</h1>
      {loading ? <p>Carregando...</p> : (
<div className="table-container" style={{ background: 'var(--bg-card)', borderRadius: 'var(--radius)', overflow: 'auto' }}>
          <table style={{ width: '100%', minWidth: '600px', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: 'rgba(0,0,0,0.2)' }}>
                <th style={{ padding: 14, textAlign: 'left' }}>Tipo</th>
                <th style={{ padding: 14, textAlign: 'left' }}>Código Retirada</th>
                <th style={{ padding: 14, textAlign: 'left' }}>Status</th>
                <th style={{ padding: 14, textAlign: 'left' }}>Recebimento</th>
                <th style={{ padding: 14, textAlign: 'left' }}>Retirada</th>
              </tr>
            </thead>
            <tbody>
              {lista.map((e) => (
                <tr key={e.id} style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                  <td style={{ padding: 14 }}>{e.tipo}</td>
                  <td style={{ padding: 14, fontFamily: 'monospace' }}>{e.codigo_retirada}</td>
                  <td style={{ padding: 14 }}><span style={{ padding: '4px 8px', borderRadius: 6, fontSize: 12, background: e.status === 'retirado' ? 'rgba(52,199,89,0.2)' : 'rgba(255,149,0,0.2)' }}>{formatarStatusEncomenda(e.status)}</span></td>
                  <td style={{ padding: 14 }}>{e.data_recebimento && format(new Date(e.data_recebimento), 'dd/MM/yyyy HH:mm')}</td>
                  <td style={{ padding: 14 }}>{e.data_retirada ? format(new Date(e.data_retirada), 'dd/MM/yyyy') : '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {!lista.length && <p style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>Nenhuma encomenda</p>}
        </div>
      )}
    </div>
  );
}
