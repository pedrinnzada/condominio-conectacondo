import { useEffect, useState } from 'react';
import { reservas } from '../api';
import Button from '../components/Button';
import { format, addMonths, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isBefore, startOfDay } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import toast from 'react-hot-toast';
import { TIPOS_NORMALIZADOS, formatarTipo, normalizarTipo } from '../constants/areas';
import { formatarStatusReserva } from '../constants/status';

export default function Reservas() {
  const [lista, setLista] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tipoArea, setTipoArea] = useState('churrasqueira');
  const [mesAtual, setMesAtual] = useState(new Date());
  const [modal, setModal] = useState(false);
  const [modalDia, setModalDia] = useState(null);
  const [form, setForm] = useState({ tipo_area: 'churrasqueira', data: '', hora_inicio: '10:00', hora_fim: '14:00' });

  const carregar = () => {
    setLoading(true);
    reservas.listar().then(({ data }) => setLista(data)).finally(() => setLoading(false));
  };

  useEffect(() => carregar(), []);

  const criar = () => {
    if (!form.data || !form.hora_inicio || !form.hora_fim) { toast.error('Preencha data e horários'); return; }
    reservas.criar({ ...form, tipo_area: normalizarTipo(form.tipo_area) }).then(() => { toast.success('Reserva solicitada! Aguarde aprovação.'); setModal(false); setForm({ tipo_area: 'churrasqueira', data: '', hora_inicio: '10:00', hora_fim: '14:00' }); carregar(); }).catch((e) => toast.error(e.response?.data?.erro));
  };

  const cancelar = (id) => {
    if (!confirm('Cancelar reserva?')) return;
    reservas.cancelar(id).then(() => { toast.success('Reserva cancelada'); carregar(); }).catch((e) => toast.error(e.response?.data?.erro));
  };

  const dias = eachDayOfInterval({ start: startOfMonth(mesAtual), end: endOfMonth(mesAtual) });
  const ocupados = lista.filter((r) => r.status !== 'cancelado' && r.status !== 'recusado' && r.tipo_area === tipoArea).map((r) => r.data);

  return (
    <div className="animate-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.75rem' }}>Reservas</h1>
        <Button variant="primary" onClick={() => setModal(true)}>
          Solicitar Reserva
        </Button>
      </div>
      <select value={tipoArea} onChange={(e) => setTipoArea(e.target.value)} style={{ marginBottom: '1rem', padding: '8px 12px', borderRadius: 8, background: 'var(--bg-card)' }}>
        {TIPOS_NORMALIZADOS.map((t) => <option key={t} value={t}>{formatarTipo(t)}</option>)}
      </select>
      <div style={{ display: 'flex', gap: 8, marginBottom: '1rem', alignItems: 'center' }}>
        <button onClick={() => setMesAtual((m) => addMonths(m, -1))} style={{ padding: '8px 14px', background: 'linear-gradient(135deg, var(--primary), #2563eb)', color: 'white', border: 'none', borderRadius: 8, fontSize: 18, fontWeight: 'bold', cursor: 'pointer', transition: 'all 0.2s', boxShadow: '0 2px 8px rgba(59, 130, 246, 0.3)' }} onMouseOver={(e) => { e.target.style.transform = 'scale(1.1)'; e.target.style.boxShadow = '0 4px 16px rgba(59, 130, 246, 0.5)'; }} onMouseOut={(e) => { e.target.style.transform = 'scale(1)'; e.target.style.boxShadow = '0 2px 8px rgba(59, 130, 246, 0.3)'; }}>←</button>
        <span style={{ flex: 1, textAlign: 'center', fontSize: '1.1rem', fontWeight: 600 }}>{format(mesAtual, 'MMMM yyyy', { locale: ptBR })}</span>
        <button onClick={() => setMesAtual((m) => addMonths(m, 1))} style={{ padding: '8px 14px', background: 'linear-gradient(135deg, var(--primary), #2563eb)', color: 'white', border: 'none', borderRadius: 8, fontSize: 18, fontWeight: 'bold', cursor: 'pointer', transition: 'all 0.2s', boxShadow: '0 2px 8px rgba(59, 130, 246, 0.3)' }} onMouseOver={(e) => { e.target.style.transform = 'scale(1.1)'; e.target.style.boxShadow = '0 4px 16px rgba(59, 130, 246, 0.5)'; }} onMouseOut={(e) => { e.target.style.transform = 'scale(1)'; e.target.style.boxShadow = '0 2px 8px rgba(59, 130, 246, 0.3)'; }}>→</button>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 4, marginBottom: '2rem' }}>
        {['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'].map((d) => <div key={d} style={{ textAlign: 'center', fontSize: 12, color: 'var(--text-muted)' }}>{d}</div>)}
        {dias.map((d) => {
          const dataStr = format(d, 'yyyy-MM-dd');
          const isOcupado = ocupados.includes(dataStr);
          const isPassado = isBefore(d, startOfDay(new Date()));
          return (
            <div
              key={dataStr}
              style={{
                padding: 8,
                textAlign: 'center',
                borderRadius: 8,
                background: isOcupado ? 'rgba(100,100,100,0.3)' : isPassado ? 'rgba(50,50,50,0.3)' : 'var(--bg-card)',
                opacity: isPassado ? 0.5 : 1,
              }}
            >
              {format(d, 'd')}
            </div>
          );
        })}
      </div>
      <p style={{ color: 'var(--text-muted)', fontSize: 12, marginBottom: '1rem' }}>Dias em cinza = ocupados</p>
      {loading ? <p>Carregando...</p> : (
<div className="table-container" style={{ background: 'var(--bg-card)', borderRadius: 'var(--radius)', overflow: 'auto', marginBottom: 24 }}>
          <table style={{ width: '100%', minWidth: '600px', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: 'rgba(0,0,0,0.2)' }}>
                <th style={{ padding: 14, textAlign: 'left' }}>Área</th>
                <th style={{ padding: 14, textAlign: 'left' }}>Data</th>
                <th style={{ padding: 14, textAlign: 'left' }}>Horário</th>
                <th style={{ padding: 14, textAlign: 'left' }}>Status</th>
                <th style={{ padding: 14 }}>Ações</th>
              </tr>
            </thead>
            <tbody>
              {lista.map((r) => (
                <tr key={r.id} style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                  <td style={{ padding: 14 }}>{formatarTipo(r.tipo_area)}</td>
                  <td style={{ padding: 14 }}>{r.data && format(new Date(r.data), 'dd/MM/yyyy', { locale: ptBR })}</td>
                  <td style={{ padding: 14 }}>{r.hora_inicio} - {r.hora_fim}</td>
                  <td style={{ padding: 14 }}><span style={{ padding: '4px 8px', borderRadius: 6, fontSize: 12, background: r.status === 'aprovado' ? 'rgba(52,199,89,0.2)' : r.status === 'recusado' ? 'rgba(255,59,48,0.2)' : 'rgba(255,149,0,0.2)' }}>{formatarStatusReserva(r.status)}</span></td>
                  <td style={{ padding: 14 }}>{r.status === 'pendente' && <Button variant="danger" onClick={() => cancelar(r.id)}>Cancelar</Button>}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {!lista.length && <p style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>Nenhuma reserva</p>}
        </div>
      )}
      {modal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
          <div style={{ background: 'var(--bg-card)', padding: 24, borderRadius: 16, width: 400 }}>
            <h3 style={{ marginBottom: 16 }}>Solicitar Reserva</h3>
            <select value={form.tipo_area} onChange={(e) => setForm({ ...form, tipo_area: e.target.value })} style={{ width: '100%', padding: 10, marginBottom: 12, borderRadius: 8, background: 'var(--bg)' }}>{TIPOS_NORMALIZADOS.map((t) => <option key={t} value={t}>{formatarTipo(t)}</option>)}</select>
            <input type="date" value={form.data} onChange={(e) => setForm({ ...form, data: e.target.value })} style={{ width: '100%', padding: 10, marginBottom: 12, borderRadius: 8, background: 'var(--bg)' }} />
            <input type="time" value={form.hora_inicio} onChange={(e) => setForm({ ...form, hora_inicio: e.target.value })} style={{ width: '100%', padding: 10, marginBottom: 12, borderRadius: 8, background: 'var(--bg)' }} />
            <input type="time" value={form.hora_fim} onChange={(e) => setForm({ ...form, hora_fim: e.target.value })} style={{ width: '100%', padding: 10, marginBottom: 16, borderRadius: 8, background: 'var(--bg)' }} />
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <Button variant="secondary" onClick={() => setModal(false)}>Cancelar</Button>
              <Button variant="primary" onClick={criar}>Solicitar</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
