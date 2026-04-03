import { useEffect, useState } from 'react';
import { usuarios } from '../api';
import toast from 'react-hot-toast';

export default function Moradores() {
  const [lista, setLista] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busca, setBusca] = useState('');
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ nome: '', email: '', telefone: '', bloco: '', apartamento: '', senha: 'Morador@123' });

  const carregar = () => {
    setLoading(true);
    usuarios.listar({ busca: busca || undefined })
      .then(({ data }) => setLista(data.filter((u) => u.tipo === 'morador')))
      .finally(() => setLoading(false));
  };

  useEffect(() => { carregar(); }, [busca]);

  const criar = () => {
    if (!form.nome || !form.email) { toast.error('Preencha nome e email'); return; }
    usuarios.criar(form).then(() => { toast.success('Morador cadastrado'); setModal(false); setForm({ nome: '', email: '', telefone: '', bloco: '', apartamento: '', senha: 'Morador@123' }); carregar(); }).catch((e) => toast.error(e.response?.data?.erro));
  };

  return (
    <div className="animate-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.75rem' }}>Moradores</h1>
        <button onClick={() => setModal(true)} style={{ padding: '10px 20px', background: 'var(--primary)', border: 'none', borderRadius: 8, color: 'white', fontWeight: 600 }}>
          Novo Morador
        </button>
      </div>
      <input
        type="text"
        value={busca}
        onChange={(e) => setBusca(e.target.value)}
        placeholder="Buscar por nome, bloco, apartamento..."
        style={{ width: 300, padding: '10px 14px', marginBottom: '1rem', borderRadius: 8, background: 'var(--bg-card)', border: '1px solid rgba(255,255,255,0.1)' }}
      />
      {loading ? <p>Carregando...</p> : (
        <div style={{ background: 'var(--bg-card)', borderRadius: 'var(--radius)', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.06)' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: 'rgba(0,0,0,0.2)' }}>
                <th style={{ padding: 14, textAlign: 'left' }}>Nome</th>
                <th style={{ padding: 14, textAlign: 'left' }}>Email</th>
                <th style={{ padding: 14, textAlign: 'left' }}>Telefone</th>
                <th style={{ padding: 14, textAlign: 'left' }}>Bloco / Apt</th>
              </tr>
            </thead>
            <tbody>
              {lista.map((u) => (
                <tr key={u.id} style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                  <td style={{ padding: 14 }}>{u.nome}</td>
                  <td style={{ padding: 14 }}>{u.email}</td>
                  <td style={{ padding: 14 }}>{u.telefone || '-'}</td>
                  <td style={{ padding: 14 }}>Bloco {u.bloco || '-'} Apt {u.apartamento || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {!lista.length && <p style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>Nenhum morador encontrado</p>}
        </div>
      )}
      {modal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
          <div style={{ background: 'var(--bg-card)', padding: 24, borderRadius: 16, width: 400 }}>
            <h3 style={{ marginBottom: 16 }}>Novo Morador</h3>
            <input type="text" value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} placeholder="Nome" style={{ width: '100%', padding: 10, marginBottom: 12, borderRadius: 8, background: 'var(--bg)' }} />
            <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="Email" style={{ width: '100%', padding: 10, marginBottom: 12, borderRadius: 8, background: 'var(--bg)' }} />
            <input type="tel" value={form.telefone} onChange={(e) => setForm({ ...form, telefone: e.target.value })} placeholder="Telefone" style={{ width: '100%', padding: 10, marginBottom: 12, borderRadius: 8, background: 'var(--bg)' }} />
            <div style={{ display: 'flex', gap: 12, marginBottom: 12 }}>
              <input type="text" value={form.bloco} onChange={(e) => setForm({ ...form, bloco: e.target.value })} placeholder="Bloco" style={{ flex: 1, padding: 10, borderRadius: 8, background: 'var(--bg)' }} />
              <input type="text" value={form.apartamento} onChange={(e) => setForm({ ...form, apartamento: e.target.value })} placeholder="Apartamento" style={{ marginLeft: 10, flex: 1, padding: 10, borderRadius: 8, background: 'var(--bg)' }} />
            </div>
            <input type="password" value={form.senha} onChange={(e) => setForm({ ...form, senha: e.target.value })} placeholder="Senha" style={{ width: '100%', padding: 10, marginBottom: 16, borderRadius: 8, background: 'var(--bg)' }} />
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <button onClick={() => setModal(false)} style={{ fontWeight: 'bold', padding: '10px 20px', border: '1px solid rgba(255,255,255,0.2)', borderRadius: 16, }}>Cancelar</button>
              <button onClick={criar} style={{ fontWeight: 'bold', color: 'white', backgroundColor: 'rgba(35, 55, 165, 0.99)', padding: '10px 20px', borderRadius: 16, }}>Cadastrar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
