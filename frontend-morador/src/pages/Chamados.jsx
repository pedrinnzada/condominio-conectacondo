import { useEffect, useState } from 'react';
import Button from '../components/Button';
import { chamados } from '../api';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import { formatarStatusChamado } from '../constants/status';

export default function Chamados() {
  const [lista, setLista] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ titulo: '', descricao: '' });

  const carregar = () => {
    setLoading(true);
    chamados.listar().then(({ data }) => setLista(data)).finally(() => setLoading(false));
  };

  useEffect(() => carregar(), []);

  const criar = () => {
    if (!form.titulo || !form.descricao) { toast.error('Preencha título e descrição'); return; }
    chamados.criar(form).then(() => { toast.success('Chamado aberto!'); setModal(false); setForm({ titulo: '', descricao: '' }); carregar(); }).catch((e) => toast.error(e.response?.data?.erro));
  };

  return (
    <div className="animate-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.75rem' }}>Chamados</h1>
        <Button variant="primary" onClick={() => setModal(true)}>
          Abrir Chamado
        </Button>
      </div>
      {loading ? <p>Carregando...</p> : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {lista.map((c) => (
            <div key={c.id} style={{
              padding: '1.5rem',
              background: 'var(--bg-card)',
              borderRadius: 'var(--radius)',
              border: '1px solid rgba(255,255,255,0.06)',
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <h3>#{c.id} - {c.titulo}</h3>
                <span style={{ padding: '4px 8px', borderRadius: 6, fontSize: 12, background: c.status === 'resolvido' ? 'rgba(52,199,89,0.2)' : 'rgba(255,149,0,0.2)' }}>{formatarStatusChamado(c.status)}</span>
              </div>
              <p style={{ color: 'var(--text-muted)', marginBottom: 8 }}>{c.descricao}</p>
              {c.resposta && <p style={{ padding: 12, background: 'rgba(0,102,255,0.1)', borderRadius: 8 }}><strong>Resposta:</strong> {c.resposta}</p>}
              <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{c.criado_em && format(new Date(c.criado_em), 'dd/MM/yyyy HH:mm')}</span>
            </div>
          ))}
          {!lista.length && <p style={{ textAlign: 'center', color: 'var(--text-muted)' }}>Nenhum chamado</p>}
        </div>
      )}
      {modal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
          <div style={{ background: 'var(--bg-card)', padding: 24, borderRadius: 16, width: 500 }}>
            <h3 style={{ marginBottom: 16 }}>Abrir Chamado</h3>
            <input type="text" value={form.titulo} onChange={(e) => setForm({ ...form, titulo: e.target.value })} placeholder="Título" style={{ width: '100%', padding: 10, marginBottom: 12, borderRadius: 8, background: 'var(--bg)' }} />
            <textarea value={form.descricao} onChange={(e) => setForm({ ...form, descricao: e.target.value })} placeholder="Descrição" rows={4} style={{ width: '100%', padding: 10, marginBottom: 16, borderRadius: 8, background: 'var(--bg)' }} />
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <Button variant="secondary" onClick={() => setModal(false)}>Cancelar</Button>
              <Button variant="primary" onClick={criar}>Enviar</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
