import { useEffect, useState } from 'react';
import { chamados } from '../api';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import { formatarStatusChamado } from '../constants/status';

export default function Chamados() {
  const [lista, setLista] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filtro, setFiltro] = useState('');
  const [modalResp, setModalResp] = useState(null);
  const [resposta, setResposta] = useState('');

  const carregar = () => {
    setLoading(true);
    chamados.listar({ status: filtro || undefined })
      .then(({ data }) => setLista(data))
      .finally(() => setLoading(false));
  };

  useEffect(() => carregar(), [filtro]);

  const responder = () => {
    if (!modalResp || !resposta.trim()) return;
    chamados.responder(modalResp.id, resposta)
      .then(() => { toast.success('Chamado respondido'); setModalResp(null); setResposta(''); carregar(); })
      .catch((e) => toast.error(e.response?.data?.erro));
  };

  return (
    <div className="animate-in">
      <h1 style={{ fontSize: '1.75rem', marginBottom: '2rem' }}>Chamados</h1>
      <select
        value={filtro}
        onChange={(e) => setFiltro(e.target.value)}
        style={{ marginBottom: '1rem', padding: '8px 12px', borderRadius: 8, background: 'var(--bg-card)', color: 'var(--text)', border: '1px solid rgba(255,255,255,0.1)' }}
      >
        <option value="">Todos</option>
        <option value="aberto">Abertos</option>
        <option value="em_andamento">Em andamento</option>
        <option value="resolvido">Resolvidos</option>
      </select>
      {loading ? <p>Carregando...</p> : (
        <div style={{ background: 'var(--bg-card)', borderRadius: 'var(--radius)', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.06)' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: 'rgba(0,0,0,0.2)' }}>
                <th style={{ padding: 14, textAlign: 'left' }}>Morador</th>
                <th style={{ padding: 14, textAlign: 'left' }}>Título</th>
                <th style={{ padding: 14, textAlign: 'left' }}>Status</th>
                <th style={{ padding: 14, textAlign: 'left' }}>Data</th>
                <th style={{ padding: 14 }}>Ações</th>
              </tr>
            </thead>
            <tbody>
              {lista.map((c) => (
                <tr key={c.id} style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                  <td style={{ padding: 14 }}>{c.morador_nome}<br /><small style={{ color: 'var(--text-muted)' }}>Bloco {c.bloco} Apt {c.apartamento}</small></td>
                  <td style={{ padding: 14 }}>{c.titulo}</td>
                  <td style={{ padding: 14 }}><span style={{ padding: '4px 8px', borderRadius: 6, fontSize: 12, background: c.status === 'resolvido' ? 'rgba(52,199,89,0.2)' : 'rgba(255,149,0,0.2)' }}>{formatarStatusChamado(c.status)}</span></td>
                  <td style={{ padding: 14 }}>{c.criado_em && format(new Date(c.criado_em), 'dd/MM/yyyy HH:mm')}</td>
                  <td style={{ padding: 14 }}>
                    <button onClick={() => setModalResp(c)} style={{ padding: '6px 12px', background: 'var(--primary)', border: 'none', borderRadius: 6 }}>Responder</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!lista.length && <p style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>Nenhum chamado</p>}
        </div>
      )}
      {modalResp && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
          <div style={{ background: 'var(--bg-card)', padding: 24, borderRadius: 16, width: 500, maxHeight: '80vh', overflow: 'auto' }}>
            <h3>{modalResp.titulo}</h3>
            <p style={{ margin: '12px 0', color: 'var(--text-muted)' }}>{modalResp.descricao}</p>
            {modalResp.resposta && <p style={{ padding: 12, background: 'rgba(0,102,255,0.1)', borderRadius: 8, marginBottom: 16 }}><strong>Resposta:</strong> {modalResp.resposta}</p>}
            <textarea value={resposta} onChange={(e) => setResposta(e.target.value)} placeholder="Sua resposta..." rows={4} style={{ width: '100%', padding: 12, marginBottom: 16, borderRadius: 8, background: 'var(--bg)', border: '1px solid rgba(255,255,255,0.1)' }} />
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <button onClick={() => setModalResp(null)}>Cancelar</button>
              <button onClick={responder} disabled={!resposta.trim()} style={{ background: 'var(--primary)' }}>Enviar Resposta</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
