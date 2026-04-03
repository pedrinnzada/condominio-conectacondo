import { useEffect, useState } from 'react';
import Button from '../components/Button';
import { usuarios } from '../api';
import toast from 'react-hot-toast';

export default function Perfil() {
  const [form, setForm] = useState({ nome: '', email: '', telefone: '', bloco: '', apartamento: '' });
  const [senha, setSenha] = useState({ atual: '', nova: '' });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    usuarios.buscar('me').then(({ data }) => setForm({
      nome: data.nome,
      email: data.email,
      telefone: data.telefone || '',
      bloco: data.bloco || '',
      apartamento: data.apartamento || '',
    })).finally(() => setLoading(false));
  }, []);

  const salvar = () => {
    usuarios.atualizar('me', form)
      .then(() => toast.success('Dados atualizados'))
      .catch((e) => toast.error(e.response?.data?.erro));
  };

  const alterarSenha = () => {
    if (!senha.nova || senha.nova.length < 6) { toast.error('Nova senha mínimo 6 caracteres'); return; }
    usuarios.atualizar('me', { senha: senha.nova })
      .then(() => { toast.success('Senha alterada'); setSenha({ atual: '', nova: '' }); })
      .catch((e) => toast.error(e.response?.data?.erro));
  };

  if (loading) return <div style={{ padding: '2rem' }}>Carregando...</div>;

  return (
    <div className="animate-in">
      <h1 style={{ fontSize: '1.75rem', marginBottom: '2rem' }}>Perfil</h1>
      <div style={{ maxWidth: 400 }}>
        <div style={{ marginBottom: 16 }}>
          <label style={{ display: 'block', marginBottom: 8 }}>Nome</label>
          <input type="text" value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} style={{ width: '100%', padding: 12, borderRadius: 8, background: 'var(--bg-card)', border: '1px solid rgba(255,255,255,0.1)' }} />
        </div>
        <div style={{ marginBottom: 16 }}>
          <label style={{ display: 'block', marginBottom: 8 }}>Email</label>
          <input type="email" value={form.email} disabled style={{ width: '100%', padding: 12, borderRadius: 8, background: 'var(--bg)', opacity: 0.7 }} />
        </div>
        <div style={{ marginBottom: 16 }}>
          <label style={{ display: 'block', marginBottom: 8 }}>Telefone</label>
          <input type="tel" value={form.telefone} onChange={(e) => setForm({ ...form, telefone: e.target.value })} style={{ width: '100%', padding: 12, borderRadius: 8, background: 'var(--bg-card)', border: '1px solid rgba(255,255,255,0.1)' }} />
        </div>
        <div style={{ display: 'flex', gap: 12, marginBottom: 24 }}>
          <div style={{ flex: 1 }}>
            <label style={{ display: 'block', marginBottom: 8 }}>Bloco</label>
            <input type="text" value={form.bloco} onChange={(e) => setForm({ ...form, bloco: e.target.value })} style={{ width: '100%', padding: 12, borderRadius: 8, background: 'var(--bg-card)', border: '1px solid rgba(255,255,255,0.1)' }} />
          </div>
          <div style={{ flex: 1 }}>
            <label style={{ display: 'block', marginBottom: 8 }}>Apartamento</label>
            <input type="text" value={form.apartamento} onChange={(e) => setForm({ ...form, apartamento: e.target.value })} style={{ width: '100%', padding: 12, borderRadius: 8, background: 'var(--bg-card)', border: '1px solid rgba(255,255,255,0.1)' }} />
          </div>
        </div>
        <Button variant="primary" onClick={salvar}>Salvar alterações</Button>

        <hr style={{ margin: '2rem 0', border: 'none', borderTop: '1px solid rgba(255,255,255,0.1)' }} />
        <h3 style={{ marginBottom: 16 }}>Alterar senha</h3>
        <input type="password" value={senha.nova} onChange={(e) => setSenha({ ...senha, nova: e.target.value })} placeholder="Nova senha" style={{ width: '100%', padding: 12, marginBottom: 12, borderRadius: 8, background: 'var(--bg-card)' }} />
        <button onClick={alterarSenha} style={{ padding: '12px 24px', background: 'var(--bg-card)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: 8, color: 'white' }}>Alterar senha</button>
      </div>
    </div>
  );
}
