import { useEffect, useState } from 'react';
import { avisos } from '../api';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import { TIPOS_AVISOS, formatarTipoAviso } from '../constants/status';

export default function Avisos() {
  const [lista, setLista] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ titulo: '', descricao: '', tipo: 'geral' });

  const carregar = () => {
    setLoading(true);
    avisos.listar().then(({ data }) => setLista(data)).finally(() => setLoading(false));
  };

  useEffect(() => carregar(), []);

  const criar = () => {
    if (!form.titulo || !form.descricao) { toast.error('Preencha título e descrição'); return; }
    avisos.criar(form).then(() => { toast.success('Aviso publicado'); setModal(false); setForm({ titulo: '', descricao: '', tipo: 'geral' }); carregar(); }).catch((e) => toast.error(e.response?.data?.erro));
  };

  return (
    <div className="animate-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.75rem' }}>Avisos</h1>
        <button onClick={() => setModal(true)} style={{ padding: '10px 20px', background: 'var(--primary)', border: 'none', borderRadius: 8, color: 'white', fontWeight: 600 }}>
          Novo Aviso
        </button>
      </div>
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
      {modal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
          <div style={{ background: 'var(--bg-card)', padding: 24, borderRadius: 16, width: 500 }}>
            <h3 style={{ marginBottom: 16 }}>Novo Aviso</h3>
            <select value={form.tipo} onChange={(e) => setForm({ ...form, tipo: e.target.value })} style={{ width: '100%', padding: 10, marginBottom: 12, borderRadius: 8, background: 'var(--bg)' }}>
              {TIPOS_AVISOS.map((t) => <option key={t} value={t}>{formatarTipoAviso(t)}</option>)}
            </select>
            <input type="text" value={form.titulo} onChange={(e) => setForm({ ...form, titulo: e.target.value })} placeholder="Título" style={{ width: '100%', padding: 10, marginBottom: 12, borderRadius: 8, background: 'var(--bg)' }} />
            <textarea value={form.descricao} onChange={(e) => setForm({ ...form, descricao: e.target.value })} placeholder="Descrição" rows={5} style={{ width: '100%', padding: 10, marginBottom: 16, borderRadius: 8, background: 'var(--bg)' }} />
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <button onClick={() => setModal(false)} style={{fontWeight: 'bold', padding: '10px 20px',  border: '1px solid rgba(255,255,255,0.2)',  borderRadius: 16, }}>Cancelar</button>
              <button onClick={criar} style={{fontWeight: 'bold', color: 'white', backgroundColor: 'rgba(35, 55, 165, 0.99)',padding: '10px 20px',  borderRadius: 16, }}>Publicar</button>
            </div>
            </div>
        </div>
      )}
    </div>
  );
}
