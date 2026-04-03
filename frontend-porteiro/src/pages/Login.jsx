import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { auth } from '../api';
import toast from 'react-hot-toast';
import logo from '../assets/logo.jpeg';
import { 
  LogIn, 
  UserPlus, 
  Mail, 
  Lock, 
  User, 
  Phone, 
  ArrowRight,
  ShieldCheck,
  ChevronLeft,
  KeyRound
} from 'lucide-react';

export default function Login() {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [loading, setLoading] = useState(false);
  const [registro, setRegistro] = useState(false);
  const [formReg, setFormReg] = useState({ 
    nome: '', 
    email: '', 
    senha: '', 
    telefone: '' 
  });
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await auth.login(email, senha);
      if (data.usuario.tipo !== 'porteiro') {
        toast.error('Acesso restrito ao porteiro');
        return;
      }
      localStorage.setItem('token', data.accessToken);
      localStorage.setItem('usuario', JSON.stringify(data.usuario));
      toast.success('Bem-vindo ao sistema de portaria');
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.erro || 'Erro ao fazer login');
    } finally {
      setLoading(false);
    }
  };

  const handleRegistro = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await auth.register({ ...formReg, tipo: 'porteiro' });
      toast.success('Conta criada com sucesso! Faça login.');
      setRegistro(false);
      setFormReg({ nome: '', email: '', senha: '', telefone: '' });
    } catch (err) {
      toast.error(err.response?.data?.erro || 'Erro ao cadastrar');
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    width: '100%',
    padding: '12px 16px 12px 42px',
    marginBottom: 16,
    borderRadius: 12,
    background: 'rgba(255, 255, 255, 0.05)',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    transition: 'all 0.3s ease',
    outline: 'none',
    fontSize: '15px'
  };

  const iconContainerStyle = {
    position: 'relative',
    width: '100%'
  };

  const iconStyle = {
    position: 'absolute',
    left: '14px',
    top: '12px',
    color: 'rgba(255, 255, 255, 0.4)',
    pointerEvents: 'none'
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'radial-gradient(circle at 10% 20%, rgb(12, 12, 20) 0%, rgb(20, 20, 40) 100%)',
      padding: '20px',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Decorative Blur Elements */}
      <div style={{ position: 'absolute', top: '-10%', left: '-10%', width: '40%', height: '40%', background: 'rgba(59, 130, 246, 0.12)', filter: 'blur(100px)', borderRadius: '50%' }}></div>
      <div style={{ position: 'absolute', bottom: '-10%', right: '-10%', width: '40%', height: '40%', background: 'rgba(59, 130, 246, 0.08)', filter: 'blur(100px)', borderRadius: '50%' }}></div>

      <div className="animate-in" style={{
        width: '100%',
        maxWidth: 420,
        background: 'rgba(21, 21, 31, 0.7)',
        backdropFilter: 'blur(20px)',
        borderRadius: 24,
        boxShadow: '0 20px 50px rgba(0, 0, 0, 0.6)',
        border: '1px solid rgba(255, 255, 255, 0.06)',
        zIndex: 1
      }}>
        <div style={{ padding: '2.5rem 2rem' }}>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1.5rem', flexDirection: 'column', alignItems: 'center' }}>
            <img src={logo} alt="Condomínio Logo" style={{ width: '80px', height: '80px', borderRadius: '12px', objectFit: 'cover', marginBottom: '8px', boxShadow: '0 8px 24px rgba(0,0,0,0.3)' }} />
            <div style={{ padding: '12px', background: 'rgba(59, 130, 246, 0.15)', borderRadius: '16px' }}>
              <KeyRound size={32} color="#3b82f6" />
            </div>
          </div>

          <h1 style={{ fontSize: '1.75rem', fontWeight: 700, textAlign: 'center', marginBottom: 8, color: '#f0f0f5' }}>
            {registro ? 'Novo Porteiro' : 'Painel Portaria'}
          </h1>
          <p style={{ color: 'rgba(255, 255, 255, 0.5)', textAlign: 'center', marginBottom: '2.5rem', fontSize: '15px' }}>
            {registro ? 'Cadastre o funcionário no sistema' : 'Acesse as ferramentas administrativas'}
          </p>

          {registro ? (
            <form onSubmit={handleRegistro}>
              <div style={iconContainerStyle}>
                <User size={18} style={iconStyle} />
                <input type="text" value={formReg.nome} onChange={(e) => setFormReg({ ...formReg, nome: e.target.value })} placeholder="Nome do Funcionário" required style={inputStyle} />
              </div>
              
              <div style={iconContainerStyle}>
                <Mail size={18} style={iconStyle} />
                <input type="email" value={formReg.email} onChange={(e) => setFormReg({ ...formReg, email: e.target.value })} placeholder="E-mail Corporativo" required style={inputStyle} />
              </div>

              <div style={iconContainerStyle}>
                <Lock size={18} style={iconStyle} />
                <input type="password" value={formReg.senha} onChange={(e) => setFormReg({ ...formReg, senha: e.target.value })} placeholder="Senha de Acesso" required minLength={6} style={inputStyle} />
              </div>

              <div style={iconContainerStyle}>
                <Phone size={18} style={iconStyle} />
                <input type="tel" value={formReg.telefone} onChange={(e) => setFormReg({ ...formReg, telefone: e.target.value })} placeholder="Telefone de Contato" style={inputStyle} />
              </div>

              <button type="submit" disabled={loading} style={{ 
                width: '100%', 
                padding: '14px', 
                background: 'linear-gradient(to right, #3b82f6, #2563eb)', 
                border: 'none', 
                borderRadius: 12, 
                color: 'white', 
                fontWeight: 600, 
                fontSize: '16px', 
                marginTop: '1rem',
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center', 
                gap: 8,
                cursor: loading ? 'not-allowed' : 'pointer',
                opacity: loading ? 0.7 : 1,
                boxShadow: '0 4px 15px rgba(59, 130, 246, 0.3)'
              }}>
                {loading ? 'Processando...' : (
                  <>
                    <UserPlus size={20} />
                    Cadastrar Funcionário
                  </>
                )}
              </button>
              
              <button type="button" onClick={() => setRegistro(false)} style={{ 
                width: '100%', 
                padding: '12px', 
                marginTop: '1rem', 
                background: 'transparent', 
                border: 'none', 
                color: 'rgba(255,255,255,0.4)',
                fontSize: '14px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 4
              }}>
                <ChevronLeft size={16} />
                Voltar para o Login
              </button>
            </form>
          ) : (
            <form onSubmit={handleSubmit}>
              <div style={iconContainerStyle}>
                <Mail size={18} style={iconStyle} />
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="E-mail" required style={inputStyle} />
              </div>

              <div style={iconContainerStyle}>
                <Lock size={18} style={iconStyle} />
                <input type="password" value={senha} onChange={(e) => setSenha(e.target.value)} placeholder="Senha" required style={inputStyle} />
              </div>

              <button type="submit" disabled={loading} style={{ 
                width: '100%', 
                padding: '14px', 
                background: 'linear-gradient(to right, #3b82f6, #2563eb)', 
                border: 'none', 
                borderRadius: 12, 
                color: 'white', 
                fontWeight: 600, 
                fontSize: '16px', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center', 
                gap: 8,
                cursor: loading ? 'not-allowed' : 'pointer',
                opacity: loading ? 0.7 : 1,
                boxShadow: '0 4px 15px rgba(59, 130, 246, 0.3)',
                marginTop: '0.5rem'
              }}>
                {loading ? 'Verificando...' : (
                  <>
                    <LogIn size={20} />
                    Entrar no Painel
                  </>
                )}
              </button>

              <div style={{ marginTop: '2.5rem', textAlign: 'center', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '1.5rem' }}>
                <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: '14px' }}>Novo funcionário?</span>
                <button type="button" onClick={() => setRegistro(true)} style={{ 
                  background: 'transparent', 
                  border: 'none', 
                  color: '#3b82f6', 
                  fontWeight: 600, 
                  marginLeft: 8,
                  fontSize: '14px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4
                }}>
                  Criar conta
                  <ArrowRight size={14} />
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

