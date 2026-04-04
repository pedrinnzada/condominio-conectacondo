import { useEffect, useState } from 'react';
import { encomendas, usuarios } from '../api';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import { formatarStatusEncomenda } from '../constants/status';

export default function Encomendas() {
  const [lista, setLista] = useState([]);
  const [usuariosList, setUsuariosList] = useState([]);
  const [blocoFiltro, setBlocoFiltro] = useState('');
  const [aptFiltro, setAptFiltro] = useState('');
  const [selectedMorador, setSelectedMorador] = useState(null);
  


  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [modalRetirar, setModalRetirar] = useState(null);
  const [form, setForm] = useState({ id_morador: '', tipo: 'pacote', descricao: '' });
  const [codigoRetirada, setCodigoRetirada] = useState('');



  const carregar = () => {
    setLoading(true);
    Promise.all([
      encomendas.listar(),
      usuarios.listar({ tipo: 'morador' }).catch(() => ({ data: [] })),
    ]).catch((error) => {
      console.error('Erro ao carregar encomendas:', error);
      toast.error('Erro ao carregar dados');
    })

      .then(([e, u]) => { 
        setLista(e.data || []); 
        setUsuariosList(u.data || []); 
      })

      .finally(() => setLoading(false));

  };

  useEffect(() => carregar(), []);

  const filteredUsuarios = usuariosList.filter(u => 
    u.bloco?.toString().toUpperCase().includes(blocoFiltro) && 
    u.apartamento?.toString().toUpperCase().includes(aptFiltro)
  );

  const criar = () => {
    if (!form.id_morador) { toast.error('Selecione o morador'); return; }
    encomendas.criar(form).then(() => { 
      toast.success('Encomenda registrada'); 
      setModal(false); 
      setForm({ id_morador: '', tipo: 'pacote', descricao: '' }); 
      setSelectedMorador(null);
      setBlocoFiltro('');
      setAptFiltro('');
      carregar(); 
    }).catch((e) => toast.error(e.response?.data?.erro));
  };

  const retirar = () => {
    encomendas.retirar(modalRetirar.id, codigoRetirada).then(() => { toast.success('Retirada registrada'); setModalRetirar(null); setCodigoRetirada(''); carregar(); }).catch((e) => toast.error(e.response?.data?.erro));
  };

  const [error, setError] = useState(null);

  const naPortaria = lista.filter((e) => e.status === 'na_portaria');


  return (
    <div className="animate-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.75rem' }}>Encomendas</h1>
        <button onClick={() => setModal(true)} style={{ padding: '10px 20px', background: 'var(--primary)', border: 'none', borderRadius: 8, color: 'white', fontWeight: 600 }}>
          Registrar Encomenda
        </button>
      </div>
      {error ? (
        <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--danger)' }}>
          <p>Erro ao carregar encomendas: {error.message || error}</p>
          <button onClick={carregar} style={{ marginTop: 12, padding: '8px 16px', background: 'var(--primary)', color: 'white', border: 'none', borderRadius: 6 }}>Tentar novamente</button>
        </div>
      ) : loading ? <p>Carregando...</p> : (

        <div style={{ background: 'var(--bg-card)', borderRadius: 'var(--radius)', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.06)' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: 'rgba(0,0,0,0.2)' }}>
                <th style={{ padding: 14, textAlign: 'left' }}>Morador</th>
                <th style={{ padding: 14, textAlign: 'left' }}>Tipo</th>
                <th style={{ padding: 14, textAlign: 'left' }}>Código</th>
                <th style={{ padding: 14, textAlign: 'left' }}>Status</th>
                <th style={{ padding: 14, textAlign: 'left' }}>Recebimento</th>
                <th style={{ padding: 14 }}>Ações</th>
              </tr>
            </thead>
            <tbody>
              {lista.map((e) => (
                <tr key={e.id} style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                  <td style={{ padding: 14 }}>{e.morador_nome}<br /><small style={{ color: 'var(--text-muted)' }}>Bloco {e.bloco} Apt {e.apartamento}</small></td>
                  <td style={{ padding: 14 }}>{e.tipo}</td>
                  <td style={{ padding: 14, fontFamily: 'monospace' }}>{e.codigo_retirada}</td>
                  <td style={{ padding: 14 }}><span style={{ padding: '4px 8px', borderRadius: 6, fontSize: 12, background: e.status === 'retirado' ? 'rgba(52,199,89,0.2)' : 'rgba(255,149,0,0.2)' }}>{formatarStatusEncomenda(e.status)}</span></td>
                  <td style={{ padding: 14 }}>{e.data_recebimento && format(new Date(e.data_recebimento), 'dd/MM/yyyy HH:mm')}</td>
                  <td style={{ padding: 14 }}>
                    {e.status === 'na_portaria' && (
                      <button onClick={() => setModalRetirar(e)} style={{ padding: '6px 12px', background: 'var(--success)', border: 'none', borderRadius: 6, color: 'white' }}>Marcar Retirada</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!lista.length && <p style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>Nenhuma encomenda</p>}
        </div>
      )}
      {modal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
          <div style={{ background: 'var(--bg-card)', padding: 24, borderRadius: 16, width: 400 }}>
            <h3 style={{ marginBottom: 16 }}>Registrar Encomenda</h3>
            <div style={{ marginBottom: 12 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <input 
                  type="text" 
                  value={blocoFiltro}
                  onChange={(e) => setBlocoFiltro(e.target.value.toUpperCase())}
                  placeholder="Bloco"
                  style={{ padding: 10, borderRadius: 8, background: 'var(--bg)', border: '1px solid rgba(255,255,255,0.1)' }}
                />
                <input 
                  type="text" 
                  value={aptFiltro}
                  onChange={(e) => setAptFiltro(e.target.value.toUpperCase())}
                  placeholder="Apt"
                  style={{width:'100%', padding: 10, borderRadius: 8, background: 'var(--bg)', border: '1px solid rgba(255,255,255,0.1)' }}
                />
              </div>
              {selectedMorador && (
                <div style={{color:'white', padding: 12, background: 'rgba(35, 55, 165, 0.1)', borderRadius: 8, marginTop: 8, border: '1px solid rgba(35, 55, 165, 0.3)' }}>
                  Selecionado: <strong>{selectedMorador.nome}</strong> - Bloco {selectedMorador.bloco} Apt {selectedMorador.apartamento}
                  <button onClick={() => { setSelectedMorador(null); setForm({ ...form, id_morador: '' }); }} style={{ marginLeft: 12, padding: '4px 8px', background: 'var(--danger)', color: 'white', border: 'none', borderRadius: 4, fontSize: 12 }}>Remover</button>
                </div>
              )}
              <div style={{ maxHeight: 150, overflowY: 'auto', marginTop: 8 }}>
                {filteredUsuarios.length === 0 ? (
                  <p style={{ color: 'var(--text-muted)', fontSize: 14, textAlign: 'center', padding: 12 }}>Nenhum morador encontrado</p>
                ) : (
                  filteredUsuarios.slice(0, 5).map((u) => (
                    <button
                      key={u.id}
                      onClick={() => {
                        setSelectedMorador(u);
                        setForm({ ...form, id_morador: u.id });
                        setBlocoFiltro('');
                        setAptFiltro('');
                      }}
                      style={{
                        width: '100%',
                        padding: 12,
                        marginBottom: 4,
                        background: selectedMorador?.id === u.id ? 'rgba(35, 55, 165, 0.2)' : 'var(--bg)',
                        border: '1px solid rgba(255,255,255,0.1)',
                        borderRadius: 8,
                        textAlign: 'left',
                        cursor: 'pointer',
                        color: 'white'
                      }}

                      hoverstyle={{ 
                        background: 'rgba(35, 55, 165, 0.1)' }}
                    >
                      {u.nome} - Bloco {u.bloco} Apt {u.apartamento}
                    </button>
                  ))
                )}
              </div>
              {filteredUsuarios.length > 5 && (
                <p style={{ color: 'var(--text-muted)', fontSize: 12, textAlign: 'center', padding: 8 }}>
                  Mostrando 5 de {filteredUsuarios.length} resultados
                </p>
              )}
            </div>


            <select value={form.tipo} onChange={(e) => setForm({ ...form, tipo: e.target.value })} style={{ width: '100%', padding: 10, marginBottom: 12, borderRadius: 8, background: 'var(--bg)' }}>
              {['pacote', 'carta', 'encomenda grande', 'remédio'].map((t) => (
                <option key={t} value={t}>
                  {t.charAt(0).toUpperCase() + t.slice(1).replace(/ /g, ' ')}
                </option>
              ))}
            </select>

            <input type="text" value={form.descricao} onChange={(e) => setForm({ ...form, descricao: e.target.value })} placeholder="Descrição (opcional)" style={{ width: '100%', padding: 10, marginBottom: 16, borderRadius: 8, background: 'var(--bg)' }} />
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <button onClick={() => setModal(false)} style={{ fontWeight: 'bold', padding: '10px 20px', border: '1px solid rgba(255,255,255,0.2)', borderRadius: 16, }}>Cancelar</button>
              <button onClick={criar} style={{ fontWeight: 'bold', color: 'white', backgroundColor: 'rgba(35, 55, 165, 0.99)', padding: '10px 20px', borderRadius: 16, }}>Registrar</button>
            </div>
          </div>
        </div>
      )}
      {modalRetirar && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
          <div style={{ background: 'var(--bg-card)', padding: 24, borderRadius: 16, width: 400 }}>
            <h3>Confirmar retirada - {modalRetirar.morador_nome}</h3>
            <p style={{ margin: '12px 0', color: 'var(--text-muted)' }}>Código: {modalRetirar.codigo_retirada}</p>
            <input type="text" value={codigoRetirada} onChange={(e) => setCodigoRetirada(e.target.value)} placeholder="Informe o código (opcional)" style={{ width: '100%', padding: 10, marginBottom: 16, borderRadius: 8, background: 'var(--bg)' }} />
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <button onClick={() => setModalRetirar(null)}>Cancelar</button>
              <button onClick={retirar} style={{ background: 'var(--success)' }}>Confirmar Retirada</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
