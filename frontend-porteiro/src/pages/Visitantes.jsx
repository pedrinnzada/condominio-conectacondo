import { useEffect, useState } from 'react';
import { visitantes, usuarios } from '../api';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import { formatarStatusVisitante } from '../constants/status';

export default function Visitantes() {
  const [lista, setLista] = useState([]);
  const [usuariosList, setUsuariosList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ id_morador: '', nome: '', documento: '', data_visita: new Date().toISOString().split('T')[0] });
  const [codigoInput, setCodigoInput] = useState('');
  const [visitanteValidado, setVisitanteValidado] = useState(null);

  const carregar = () => {
    setLoading(true);
    Promise.all([
      visitantes.listar({ data: new Date().toISOString().split('T')[0] }),
      usuarios.listar({ tipo: 'morador' }).catch(() => ({ data: [] })),
    ])
      .then(([v, u]) => { setLista(v.data); setUsuariosList(u.data); })
      .finally(() => setLoading(false));
  };

  useEffect(() => carregar(), []);

  const validarCodigo = () => {
    if (!codigoInput.trim()) return;
    visitantes.validarCodigo(codigoInput.trim())
      .then(({ data }) => setVisitanteValidado(data))
      .catch(() => { toast.error('Código inválido'); setVisitanteValidado(null); });
  };

  const registrarEntrada = (id) => {
    visitantes.entrada(id).then(() => { toast.success('Entrada registrada'); setVisitanteValidado(null); carregar(); }).catch((e) => toast.error(e.response?.data?.erro));
  };

  const registrarSaida = (id) => {
    visitantes.saida(id).then(() => { toast.success('Saída registrada'); carregar(); }).catch((e) => toast.error(e.response?.data?.erro));
  };

  const criar = () => {
    if (!form.id_morador || !form.nome) { toast.error('Preencha morador e nome'); return; }
    visitantes.criar(form).then(() => { toast.success('Visitante cadastrado'); setModal(false); setForm({ id_morador: '', nome: '', documento: '', data_visita: new Date().toISOString().split('T')[0] }); carregar(); }).catch((e) => toast.error(e.response?.data?.erro));
  };

  return (
    <div className="animate-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.75rem' }}>Visitantes</h1>
        <button onClick={() => setModal(true)} style={{ padding: '10px 20px', background: 'var(--primary)', border: 'none', borderRadius: 8, color: 'white', fontWeight: 600 }}>
          Cadastrar Visitante
        </button>
      </div>

      <div style={{ marginBottom: '2rem', padding: '1.5rem', background: 'var(--bg-card)', borderRadius: 'var(--radius)', border: '1px solid rgba(255,255,255,0.06)' }}>
        <h3 style={{ marginBottom: 12 }}>Validar código / QR</h3>
        <div style={{ display: 'flex', gap: 8 }}>
          <input
            type="text"
            value={codigoInput}
            onChange={(e) => setCodigoInput(e.target.value.toUpperCase())}
            onKeyDown={(e) => e.key === 'Enter' && validarCodigo()}
            placeholder="Digite o código ou escaneie QR"
            style={{ flex: 1, padding: 12, borderRadius: 8, background: 'var(--bg)', border: '1px solid rgba(255,255,255,0.1)' }}
          />
          <button onClick={validarCodigo} style={{ padding: '12px 24px', background: 'var(--primary)', border: 'none', borderRadius: 8, color: 'white' }}>Validar</button>
        </div>
        {visitanteValidado && (
          <div style={{ marginTop: 16, padding: 16, background: 'rgba(52,199,89,0.1)', borderRadius: 8, border: '1px solid var(--success)' }}>
            <p><strong>{visitanteValidado.nome}</strong> - Convidado por {visitanteValidado.morador_nome} (Bloco {visitanteValidado.bloco} Apt {visitanteValidado.apartamento})</p>
            <button onClick={() => registrarEntrada(visitanteValidado.id)} style={{ marginTop: 12, padding: '8px 16px', background: 'var(--success)', border: 'none', borderRadius: 6 }}>Registrar Entrada</button>
          </div>
        )}
      </div>

      {loading ? <p>Carregando...</p> : (
        <div style={{ background: 'var(--bg-card)', borderRadius: 'var(--radius)', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.06)' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: 'rgba(0,0,0,0.2)' }}>
                <th style={{ padding: 14, textAlign: 'left' }}>Visitante</th>
                <th style={{ padding: 14, textAlign: 'left' }}>Morador</th>
                <th style={{ padding: 14, textAlign: 'left' }}>Código</th>
                <th style={{ padding: 14, textAlign: 'left' }}>Status</th>
                <th style={{ padding: 14 }}>Ações</th>
              </tr>
            </thead>
            <tbody>
              {lista.map((v) => (
                <tr key={v.id} style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                  <td style={{ padding: 14 }}>{v.nome}<br /><small style={{ color: 'var(--text-muted)' }}>{v.documento}</small></td>
                  <td style={{ padding: 14 }}>{v.morador_nome} - Bloco {v.bloco} Apt {v.apartamento}</td>
                  <td style={{ padding: 14, fontFamily: 'monospace' }}>{v.codigo_liberacao}</td>
                  <td style={{ padding: 14 }}><span style={{ padding: '4px 8px', borderRadius: 6, fontSize: 12, background: v.status === 'saiu' ? 'rgba(100,100,100,0.3)' : v.status === 'entrou' ? 'rgba(52,199,89,0.2)' : 'rgba(255,149,0,0.2)' }}>{formatarStatusVisitante(v.status)}</span></td>
                  <td style={{ padding: 14 }}>
                    {v.status === 'liberado' && <button onClick={() => registrarEntrada(v.id)} style={{ marginRight: 8, padding: '6px 12px', background: 'var(--success)', border: 'none', borderRadius: 6 }}>Entrada</button>}
                    {v.status === 'entrou' && <button onClick={() => registrarSaida(v.id)} style={{ padding: '6px 12px', background: 'var(--primary)', border: 'none', borderRadius: 6 }}>Saída</button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!lista.length && <p style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>Nenhum visitante para hoje</p>}
        </div>
      )}

      {modal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
          <div style={{ background: 'var(--bg-card)', padding: 24, borderRadius: 16, width: 400 }}>
            <h3 style={{ marginBottom: 16 }}>Cadastrar Visitante</h3>
            <select value={form.id_morador} onChange={(e) => setForm({ ...form, id_morador: e.target.value })} style={{ width: '100%', padding: 10, marginBottom: 12, borderRadius: 8, background: 'var(--bg)' }}>
              <option value="">Selecione o morador</option>
              {usuariosList.map((u) => <option key={u.id} value={u.id}>{u.nome} - Bloco {u.bloco} Apt {u.apartamento}</option>)}
            </select>
            <input type="text" value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} placeholder="Nome do visitante" style={{ width: '100%', padding: 10, marginBottom: 12, borderRadius: 8, background: 'var(--bg)' }} />
            <input type="text" value={form.documento} onChange={(e) => setForm({ ...form, documento: e.target.value })} placeholder="Documento (opcional)" style={{ width: '100%', padding: 10, marginBottom: 12, borderRadius: 8, background: 'var(--bg)' }} />
            <input type="date" value={form.data_visita} onChange={(e) => setForm({ ...form, data_visita: e.target.value })} style={{ width: '100%', padding: 10, marginBottom: 16, borderRadius: 8, background: 'var(--bg)' }} />
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <button onClick={() => setModal(false)} style={{fontWeight: 'bold', padding: '10px 20px',  border: '1px solid rgba(255,255,255,0.2)',  borderRadius: 16, }}>Cancelar</button>
              <button onClick={criar} style={{fontWeight: 'bold', color: 'white', backgroundColor: 'rgba(35, 55, 165, 0.99)',padding: '10px 20px',  borderRadius: 16, }}>Cadastrar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
