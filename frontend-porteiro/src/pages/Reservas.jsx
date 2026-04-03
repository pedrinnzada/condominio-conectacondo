import { useEffect, useState } from 'react';
import { reservas, usuarios } from '../api';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import toast from 'react-hot-toast';
import { TIPOS_NORMALIZADOS, formatarTipo, normalizarTipo } from '../constants/areas';
import { formatarStatusReserva } from '../constants/status';

export default function Reservas() {
  const [lista, setLista] = useState([]);
  const [usuariosList, setUsuariosList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filtro, setFiltro] = useState('pendente');
  const [modalBloquear, setModalBloquear] = useState(false);
  const [bloquearData, setBloquearData] = useState({ tipo_area: 'churrasqueira', data_inicio: '', data_fim: '', motivo: '' });

  const carregar = () => {
    setLoading(true);
    Promise.all([
      reservas.listar({ status: filtro || undefined }),
      usuarios.listar({ tipo: 'morador' }).catch(() => ({ data: [] })),
    ])
      .then(([r, u]) => {
        setLista(r.data);
        setUsuariosList(u.data);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => carregar(), [filtro]);

  const aprovar = (id) => {
    reservas.aprovar(id).then(() => { toast.success('Aprovado'); carregar(); }).catch((e) => toast.error(e.response?.data?.erro));
  };
  const recusar = (id) => {
    reservas.recusar(id).then(() => { toast.success('Recusado'); carregar(); }).catch((e) => toast.error(e.response?.data?.erro));
  };

  const enviarBloquear = () => {
    reservas.bloquearData({ ...bloquearData, tipo_area: normalizarTipo(bloquearData.tipo_area), data_fim: bloquearData.data_fim || bloquearData.data_inicio })
      .then(() => { toast.success('Data bloqueada'); setModalBloquear(false); setBloquearData({ tipo_area: 'churrasqueira', data_inicio: '', data_fim: '', motivo: '' }); });
  };

  return (
    <div className="animate-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.75rem' }}>Reservas</h1>
        <button
          onClick={() => setModalBloquear(true)}
          style={{
            padding: '10px 20px',
            background: 'var(--primary)',
            border: 'none',
            borderRadius: 8,
            color: 'white',
            fontWeight: 600,
          }}
        >
          Bloquear Data
        </button>
      </div>
      <select
        value={filtro}
        onChange={(e) => setFiltro(e.target.value)}
        style={{ marginBottom: '1rem', padding: '8px 12px', borderRadius: 8, background: 'var(--bg-card)', color: 'var(--text)', border: '1px solid rgba(255,255,255,0.1)' }}
      >
        <option value="">Todas</option>
        <option value="pendente">Pendentes</option>
        <option value="aprovado">Aprovadas</option>
        <option value="recusado">Recusadas</option>
      </select>
      {loading ? <p>Carregando...</p> : (
        <div style={{ background: 'var(--bg-card)', borderRadius: 'var(--radius)', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.06)' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: 'rgba(0,0,0,0.2)' }}>
                <th style={{ padding: 14, textAlign: 'left' }}>Morador</th>
                <th style={{ padding: 14, textAlign: 'left' }}>Área</th>
                <th style={{ padding: 14, textAlign: 'left' }}>Data</th>
                <th style={{ padding: 14, textAlign: 'left' }}>Horário</th>
                <th style={{ padding: 14, textAlign: 'left' }}>Status</th>
                {filtro === 'pendente' && <th style={{ padding: 14 }}>Ações</th>}
              </tr>
            </thead>
            <tbody>
              {lista.map((r) => (
                <tr key={r.id} style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                  <td style={{ padding: 14 }}>{r.morador_nome}<br /><small style={{ color: 'var(--text-muted)' }}>Bloco {r.bloco} Apt {r.apartamento}</small></td>
                  <td style={{ padding: 14 }}>{formatarTipo(r.tipo_area)}</td>
                  <td style={{ padding: 14 }}>{r.data && format(new Date(r.data), "dd/MM/yyyy", { locale: ptBR })}</td>
                  <td style={{ padding: 14 }}>{r.hora_inicio} - {r.hora_fim}</td>
                  <td style={{ padding: 14 }}><span style={{
                    padding: '4px 8px',
                    borderRadius: 6,
                    fontSize: 12,
                    background: r.status === 'aprovado' ? 'rgba(52,199,89,0.2)' : r.status === 'recusado' ? 'rgba(255,59,48,0.2)' : 'rgba(255,149,0,0.2)',
                  }}>{formatarStatusReserva(r.status)}</span></td>
                  {filtro === 'pendente' && r.status === 'pendente' && (
                    <td style={{ padding: 14 }}>
                      <button onClick={() => aprovar(r.id)} style={{ marginRight: 8, padding: '6px 12px', background: 'var(--success)', border: 'none', borderRadius: 6, color: 'white' }}>Aprovar</button>
                      <button onClick={() => recusar(r.id)} style={{ padding: '6px 12px', background: 'var(--danger)', border: 'none', borderRadius: 6, color: 'white' }}>Recusar</button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
          {!lista.length && <p style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>Nenhuma reserva encontrada</p>}
        </div>
      )}
      {modalBloquear && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
          <div style={{ background: 'var(--bg-card)', padding: 24, borderRadius: 16, width: 400 }}>
            <h3 style={{ marginBottom: 16 }}>Bloquear Data</h3>
            <select value={bloquearData.tipo_area} onChange={(e) => setBloquearData({ ...bloquearData, tipo_area: e.target.value })} style={{ width: '100%', padding: 10, marginBottom: 12, borderRadius: 8, background: 'var(--bg)' }}>
              {TIPOS_NORMALIZADOS.map((t) => <option key={t} value={t}>{formatarTipo(t)}</option>)}
            </select>
            <input type="date" value={bloquearData.data_inicio} onChange={(e) => setBloquearData({ ...bloquearData, data_inicio: e.target.value })} style={{ width: '100%', padding: 10, marginBottom: 12, borderRadius: 8, background: 'var(--bg)' }} />
            <input type="date" value={bloquearData.data_fim} onChange={(e) => setBloquearData({ ...bloquearData, data_fim: e.target.value })} placeholder="Data fim" style={{ width: '100%', padding: 10, marginBottom: 12, borderRadius: 8, background: 'var(--bg)' }} />
            <input type="text" value={bloquearData.motivo} onChange={(e) => setBloquearData({ ...bloquearData, motivo: e.target.value })} placeholder="Motivo" style={{ width: '100%', padding: 10, marginBottom: 16, borderRadius: 8, background: 'var(--bg)' }} />
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <button onClick={() => setModalBloquear(false)} style={{fontWeight: 'bold', padding: '10px 20px',  border: '1px solid rgba(255,255,255,0.2)',  borderRadius: 16, }}>Cancelar</button>
              <button onClick={enviarBloquear} disabled={!bloquearData.data_inicio} style={{backgroundColor: 'rgba(35, 55, 165, 0.99)', color: 'white', fontWeight: 'bold', borderRadius: 16, padding: '10px 20px'}}>Bloquear</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
