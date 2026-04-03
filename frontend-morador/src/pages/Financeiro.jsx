import { useEffect, useState } from 'react';
import { financeiro } from '../api';
import { format } from 'date-fns';
import { formatarStatusFinanceiro } from '../constants/status';

export default function Financeiro() {
  const [lista, setLista] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    financeiro.listar().then(({ data }) => setLista(data)).finally(() => setLoading(false));
  }, []);

  return (
    <div className="animate-in">
      <h1 style={{ fontSize: '1.75rem', marginBottom: '2rem' }}>Financeiro</h1>
      {loading ? <p>Carregando...</p> : (
<div className="table-container" style={{ background: 'var(--bg-card)', borderRadius: 'var(--radius)', overflow: 'auto' }}>
          <table style={{ width: '100%', minWidth: '600px', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: 'rgba(0,0,0,0.2)' }}>
                <th style={{ padding: 14, textAlign: 'left' }}>Descrição</th>
                <th style={{ padding: 14, textAlign: 'left' }}>Valor</th>
                <th style={{ padding: 14, textAlign: 'left' }}>Vencimento</th>
                <th style={{ padding: 14, textAlign: 'left' }}>Pagamento</th>
                <th style={{ padding: 14, textAlign: 'left' }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {lista.map((f) => (
                <tr key={f.id} style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                  <td style={{ padding: 14 }}>{f.descricao || 'Taxa condominial'}</td>
                  <td style={{ padding: 14 }}>R$ {Number(f.valor).toFixed(2).replace('.', ',')}</td>
                  <td style={{ padding: 14 }}>{f.data_vencimento && format(new Date(f.data_vencimento), 'dd/MM/yyyy')}</td>
                  <td style={{ padding: 14 }}>{f.data_pagamento ? format(new Date(f.data_pagamento), 'dd/MM/yyyy') : '-'}</td>
                  <td style={{ padding: 14 }}><span style={{ padding: '4px 8px', borderRadius: 6, fontSize: 12, background: f.status === 'pago' ? 'rgba(52,199,89,0.2)' : f.status === 'vencido' ? 'rgba(255,59,48,0.2)' : 'rgba(255,149,0,0.2)' }}>{formatarStatusFinanceiro(f.status)}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
          {!lista.length && <p style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>Nenhum registro financeiro</p>}
        </div>
      )}
    </div>
  );
}
