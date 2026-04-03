import { useState, useEffect, useRef } from 'react';
import { chat } from '../api';
import { supabase } from '../supabase';
import { Send, Users, MessageSquare, Shield } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Mural() {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const scrollRef = useRef();

  const usuario = JSON.parse(localStorage.getItem('usuario'));

  useEffect(() => {
    // 1. Carregar Histórico Inicial
    const loadHistory = async () => {
      try {
        const { data } = await chat.getMural();
        setMessages(data);
      } catch (err) {
        toast.error('Erro ao carregar histórico');
      } finally {
        setLoading(false);
      }
    };
    loadHistory();

    // 2. Configurar Supabase Realtime para Novas Mensagens
    let chatChannel = null;
    if (supabase) {
      chatChannel = supabase
        .channel('public:mensagens_mural')
        .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'mensagens_mural' }, (payload) => {
          setMessages((prev) => [...prev, payload.new]);
        })
        .subscribe();
    }

    return () => {
      if (chatChannel) supabase.removeChannel(chatChannel);
    };
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    try {
      await chat.sendMural({
        conteudo: newMessage
      });
      setNewMessage('');
    } catch (err) {
      toast.error('Erro ao enviar mensagem');
    }
  };


  return (
    <div style={{ height: 'calc(100vh - 120px)', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
        <div style={{ padding: '10px', background: 'rgba(59, 130, 246, 0.1)', borderRadius: '12px' }}>
          <MessageSquare size={24} color="var(--primary)" />
        </div>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Mural da Portaria</h1>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Gerencie os comunicados e dúvidas dos moradores</p>
        </div>
      </div>

      <div 
        ref={scrollRef}
        style={{ 
          flex: 1, 
          background: 'var(--bg-card)', 
          borderRadius: '16px', 
          border: '1px solid rgba(255,255,255,0.06)',
          padding: '1.5rem',
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
          gap: '1rem'
        }}
      >
        {loading ? (
          <div className="loading">Carregando histórico...</div>
        ) : messages.length === 0 ? (
          <div style={{ textAlign: 'center', color: 'var(--text-muted)', marginTop: '2rem' }}>O mural está vazio.</div>
        ) : messages.map((msg, i) => {
          const isMe = String(msg.usuario_id) === String(usuario.id) || msg.tipo_usuario === 'porteiro';
          const isFromPortaria = msg.tipo_usuario === 'porteiro';
          
          return (
            <div key={msg.id || i} style={{ 
              alignSelf: isFromPortaria ? 'flex-end' : 'flex-start',
              maxWidth: '75%',
              display: 'flex',
              flexDirection: 'column',
              alignItems: isFromPortaria ? 'flex-end' : 'flex-start'
            }}>
              {!isFromPortaria && (
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '4px', marginLeft: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Users size={12} />
                  {msg.nome_usuario} (Bloco {msg.bloco} - Apto {msg.apartamento})
                </span>
              )}
              {isFromPortaria && !isMe && (
                <span style={{ fontSize: '0.75rem', color: 'var(--primary)', marginBottom: '4px', marginRight: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Shield size={12} />
                  {msg.nome_usuario} (Portaria)
                </span>
              )}
              <div style={{ 
                padding: '10px 14px', 
                borderRadius: isFromPortaria ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                background: isFromPortaria ? 'var(--primary)' : 'rgba(255,255,255,0.05)',
                color: isFromPortaria ? 'white' : 'var(--text)',
                border: isFromPortaria ? 'none' : '1px solid rgba(255,255,255,0.1)',
                fontSize: '0.95rem',
                boxShadow: isFromPortaria ? '0 4px 12px var(--primary-glow)' : 'none'
              }}>
                {msg.conteudo}
              </div>
              <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginTop: '4px', padding: '0 4px' }}>
                {new Date(msg.criado_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          );
        })}
      </div>

      <form onSubmit={handleSendMessage} style={{ display: 'flex', gap: '0.75rem' }}>
        <input 
          type="text" 
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          placeholder="Responder no mural para todos os moradores..."
          className="input"
          style={{ 
            flex: 1, 
            height: '52px',
            background: 'var(--bg-card)', 
            border: '1px solid rgba(255,255,255,0.1)'
          }}
        />
        <button type="submit" className="btn btn-primary" style={{ height: '52px', width: '60px', padding: 0 }}>
          <Send size={20} />
        </button>
      </form>
    </div>
  );
}
