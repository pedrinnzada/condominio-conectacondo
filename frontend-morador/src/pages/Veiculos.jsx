import { useEffect, useState } from 'react';
import Button from '../components/Button';
import { veiculos } from '../api';
import toast from 'react-hot-toast';

export default function Veiculos() {
  const [lista, setLista] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ tipo: 'carro', placa: '', modelo: '', cor: '' });

  const carregar = () => {
    setLoading(true);
    veiculos.listar().then(({ data }) => setLista(data)).finally(() => setLoading(false));
  };

  useEffect(() => carregar(), []);

  const criar = () => {
    if (!form.placa) { toast.error('Informe a placa'); return; }
    veiculos.criar(form).then(() => { toast.success('Veículo cadastrado'); setModal(false); setForm({ tipo: 'carro', placa: '', modelo: '', cor: '' }); carregar(); }).catch((e) => toast.error(e.response?.data?.erro));
  };

  const remover = (id) => {
    if (!confirm('Remover veículo?')) return;
    veiculos.remover(id).then(() => { toast.success('Removido'); carregar(); }).catch((e) => toast.error(e.response?.data?.erro));
  };

  return (
    <div className="animate-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.75rem' }}>Veículos</h1>
        <Button variant="primary" onClick={() => setModal(true)}>
          Cadastrar Veículo
        </Button>
      </div>
      {loading ? <p>Carregando...</p> : (
        <div style={{ background: 'var(--bg-card)', borderRadius: 'var(--radius)', overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: 'rgba(0,0,0,0.2)' }}>
                <th style={{ padding: 14, textAlign: 'left' }}>Tipo</th>
                <th style={{ padding: 14, textAlign: 'left' }}>Placa</th>
                <th style={{ padding: 14, textAlign: 'left' }}>Modelo</th>
                <th style={{ padding: 14, textAlign: 'left' }}>Cor</th>
                <th style={{ padding: 14 }}>Ações</th>
              </tr>
            </thead>
            <tbody>
              {lista.map((v) => (
                <tr key={v.id} style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                  <td style={{ padding: 14 }}>{v.tipo}</td>
                  <td style={{ padding: 14, fontFamily: 'monospace' }}>{v.placa}</td>
                  <td style={{ padding: 14 }}>{v.modelo || '-'}</td>
                  <td style={{ padding: 14 }}>{v.cor || '-'}</td>
                  <td style={{ padding: 14 }}><Button variant="danger" onClick={() => remover(v.id)}>Remover</Button></td>
                </tr>
              ))}
            </tbody>
          </table>
          {!lista.length && <p style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>Nenhum veículo cadastrado</p>}
        </div>
      )}
      {modal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
          <div style={{ background: 'var(--bg-card)', padding: 24, borderRadius: 16, width: 400 }}>
            <h3 style={{ marginBottom: 16 }}>Cadastrar Veículo</h3>
            <select value={form.tipo} onChange={(e) => setForm({ ...form, tipo: e.target.value })} style={{ width: '100%', padding: 10, marginBottom: 12, borderRadius: 8, background: 'var(--bg)' }}>
              <option value="carro">Carro</option>
              <option value="moto">Moto</option>
            </select>
            <input type="text" value={form.placa} onChange={(e) => setForm({ ...form, placa: e.target.value.toUpperCase() })} placeholder="Placa" style={{ width: '100%', padding: 10, marginBottom: 12, borderRadius: 8, background: 'var(--bg)' }} />
            <input type="text" value={form.modelo} onChange={(e) => setForm({ ...form, modelo: e.target.value })} placeholder="Modelo" style={{ width: '100%', padding: 10, marginBottom: 12, borderRadius: 8, background: 'var(--bg)' }} />
            <input type="text" value={form.cor} onChange={(e) => setForm({ ...form, cor: e.target.value })} placeholder="Cor" style={{ width: '100%', padding: 10, marginBottom: 16, borderRadius: 8, background: 'var(--bg)' }} />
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
