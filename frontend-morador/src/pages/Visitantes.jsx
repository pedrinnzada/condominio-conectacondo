import { useEffect, useState } from 'react';
import Button from '../components/Button';
import { visitantes } from '../api';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

export default function Visitantes() {
  const [lista, setLista] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ nome: '', documento: '', data_visita: new Date().toISOString().split('T')[0] });

  const carregar = () => {
    setLoading(true);
    visitantes.listar().then(({ data }) => setLista(data)).finally(() => setLoading(false));
  };

  useEffect(() => carregar(), []);

  const criar = () => {
    if (!form.nome || !form.data_visita) { toast.error('Preencha nome e data'); return; }
    visitantes.criar(form).then(() => { toast.success('Visitante cadastrado! Envie o código ao visitante.'); setModal(false); setForm({ nome: '', documento: '', data_visita: new Date().toISOString().split('T')[0] }); carregar(); }).catch((e) => toast.error(e.response?.data?.erro));
  };

  return (
    <div className="animate-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.75rem' }}>Visitantes</h1>
        <Button variant="primary" onClick={() => setModal(true)}>
          Cadastrar Visitante
        </Button>
      </div>
      {loading ? <p>Carregando...</p> : (
<div className="table-container" style={{ background: 'var(--bg-card)', borderRadius: 'var(--radius)', overflow: 'auto' }}>
          <table style={{ width: '100%', minWidth: '600px', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: 'rgba(0,0,0,0.2)' }}>
                <th style={{ padding: 14, textAlign: 'left' }}>Nome</th>
                <th style={{ padding: 14, textAlign: 'left' }}>Código de liberação</th>
                <th style={{ padding: 14, textAlign: 'left' }}>Data da visita</th>
                <th style={{ padding: 14, textAlign: 'left' }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {lista.map((v) => (
                <tr key={v.id} style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                  <td style={{ padding: 14 }}>{v.nome}</td>
                  <td style={{ padding: 14, fontFamily: 'monospace', fontSize: '1.1rem' }}>{v.codigo_liberacao}</td>
                  <td style={{ padding: 14 }}>{v.data_visita && format(new Date(v.data_visita), 'dd/MM/yyyy')}</td>
                  <td style={{ padding: 14 }}><span style={{ padding: '4px 8px', borderRadius: 6, fontSize: 12, background: v.status === 'saiu' ? 'rgba(100,100,100,0.3)' : 'rgba(52,199,89,0.2)' }}>{v.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
          {!lista.length && <p style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>Nenhum visitante cadastrado</p>}
        </div>
      )}
      {modal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
          <div style={{ background: 'var(--bg-card)', padding: 24, borderRadius: 16, width: 400 }}>
            <h3 style={{ marginBottom: 16 }}>Cadastrar Visitante</h3>
            <input type="text" value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} placeholder="Nome do visitante" style={{ width: '100%', padding: 10, marginBottom: 12, borderRadius: 8, background: 'var(--bg)' }} />
            <input type="text" value={form.documento} onChange={(e) => setForm({ ...form, documento: e.target.value })} placeholder="Documento (opcional)" style={{ width: '100%', padding: 10, marginBottom: 12, borderRadius: 8, background: 'var(--bg)' }} />
            <input type="date" value={form.data_visita} onChange={(e) => setForm({ ...form, data_visita: e.target.value })} style={{ width: '100%', padding: 10, marginBottom: 16, borderRadius: 8, background: 'var(--bg)' }} />
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <Button variant="secondary" onClick={() => setModal(false)}>Cancelar</Button>
              <Button variant="primary" onClick={criar}>Cadastrar</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
