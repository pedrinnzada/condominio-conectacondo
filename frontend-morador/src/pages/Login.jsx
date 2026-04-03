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
  Building, 
  Home, 
  ArrowRight,
  ShieldCheck,
  ChevronLeft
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
    telefone: '', 
    bloco: '', 
    apartamento: '' 
  });
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await auth.login(email, senha);
      if (data.usuario.tipo !== 'morador') {
        toast.error('Acesso restrito ao morador');
        return;
      }
      localStorage.setItem('token', data.accessToken);
      localStorage.setItem('usuario', JSON.stringify(data.usuario));
      setTimeout(() => {
        toast.success('Bem-vindo de volta!', { duration: 2000 });
        navigate('/');
      }, 2000); 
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
      await auth.register(formReg);
      toast.success('Conta criada com sucesso! Faça login.');
      setRegistro(false);
      setFormReg({ nome: '', email: '', senha: '', telefone: '', bloco: '', apartamento: '' });
    } catch (err) {
      toast.error(err.response?.data?.erro || 'Erro ao cadastrar');
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    width: '100%',
    padding: '12px 16px 12px 42px',
    marginBottom: 12,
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
      background: 'radial-gradient(circle at 10% 20%, rgb(10, 10, 15) 0%, rgb(20, 20, 30) 100%)',
      padding: '20px',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Decorative Blur Elements */}
      <div style={{ position: 'absolute', top: '-10%', left: '-10%', width: '40%', height: '40%', background: 'rgba(0, 102, 255, 0.15)', filter: 'blur(100px)', borderRadius: '50%' }}></div>
      <div style={{ position: 'absolute', bottom: '-10%', right: '-10%', width: '40%', height: '40%', background: 'rgba(52, 199, 89, 0.1)', filter: 'blur(100px)', borderRadius: '50%' }}></div>

      <div className="animate-in" style={{
        width: '100%',
        maxWidth: 420,
        background: 'rgba(18, 18, 26, 0.7)',
        backdropFilter: 'blur(20px)',
        borderRadius: 24,
        boxShadow: '0 20px 50px rgba(0, 0, 0, 0.5)',
        border: '1px solid rgba(255, 255, 255, 0.08)',
        zIndex: 1
      }}>
        <div style={{ padding: '2.5rem 2rem' }}>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1.5rem', flexDirection: 'column', alignItems: 'center' }}>
            <img src={logo} alt="Condomínio Logo" style={{ width: '80px', height: '80px', borderRadius: '12px', objectFit: 'cover', marginBottom: '8px', boxShadow: '0 8px 24px rgba(0,0,0,0.3)' }} />
            <div style={{ padding: '12px', background: 'rgba(0, 102, 255, 0.15)', borderRadius: '16px' }}>
              <ShieldCheck size={32} color="#0066ff" />
            </div>
          </div>

          <h1 style={{ fontSize: '1.75rem', fontWeight: 700, textAlign: 'center', marginBottom: 8, color: '#f5f5f7' }}>
            {registro ? 'Criar Conta' : 'Área do Morador'}
          </h1>
          <p style={{ color: 'rgba(255, 255, 255, 0.5)', textAlign: 'center', marginBottom: '2.5rem', fontSize: '15px' }}>
            {registro ? 'Cadastre-se para acessar o condomínio' : 'Entre em sua conta para gerenciar seu lar'}
          </p>

          {registro ? (
            <form onSubmit={handleRegistro}>
              <div style={iconContainerStyle}>
                <User size={18} style={iconStyle} />
                <input type="text" value={formReg.nome} onChange={(e) => setFormReg({ ...formReg, nome: e.target.value })} placeholder="Nome Completo" required style={inputStyle} />
              </div>
              
              <div style={iconContainerStyle}>
                <Mail size={18} style={iconStyle} />
                <input type="email" value={formReg.email} onChange={(e) => setFormReg({ ...formReg, email: e.target.value })} placeholder="E-mail" required style={inputStyle} />
              </div>

              <div style={iconContainerStyle}>
                <Lock size={18} style={iconStyle} />
                <input type="password" value={formReg.senha} onChange={(e) => setFormReg({ ...formReg, senha: e.target.value })} placeholder="Senha (mín. 6 caracteres)" required minLength={6} style={inputStyle} />
              </div>

              <div style={iconContainerStyle}>
                <Phone size={18} style={iconStyle} />
                <input type="tel" value={formReg.telefone} onChange={(e) => setFormReg({ ...formReg, telefone: e.target.value })} placeholder="Telefone (opcional)" style={inputStyle} />
              </div>

              <div style={{ display: 'flex', gap: 12, marginBottom: 4 }}>
                <div style={iconContainerStyle}>
                  <Building size={18} style={iconStyle} />
                  <input type="text" value={formReg.bloco} onChange={(e) => setFormReg({ ...formReg, bloco: e.target.value })} placeholder="Bloco" style={inputStyle} />
                </div>
                <div style={iconContainerStyle}>
                  <Home size={18} style={iconStyle} />
                  <input type="text" value={formReg.apartamento} onChange={(e) => setFormReg({ ...formReg, apartamento: e.target.value })} placeholder="Apto" style={inputStyle} />
                </div>
              </div>

              <button type="submit" disabled={loading} style={{ 
                width: '100%', 
                padding: '14px', 
                background: 'linear-gradient(to right, #0066ff, #0052cc)', 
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
                opacity: loading ? 0.7 : 1
              }}>
                {loading ? 'Processando...' : (
                  <>
                    <UserPlus size={20} />
                    Criar Conta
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
            <form onSubmit={handleLogin}>
              <div style={iconContainerStyle}>
                <Mail size={18} style={iconStyle} />
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="E-mail" required style={inputStyle} />
              </div>

              <div style={iconContainerStyle}>
                <Lock size={18} style={iconStyle} />
                <input type="password" value={senha} onChange={(e) => setSenha(e.target.value)} placeholder="Senha" required style={inputStyle} />
              </div>

              <div style={{ textAlign: 'right', marginBottom: '1.5rem' }}>
                <a href="#" style={{ fontSize: '13px', color: '#0066ff', textDecoration: 'none' }}>Esqueci minha senha</a>
              </div>

              <button type="submit" disabled={loading} style={{ 
                width: '100%', 
                padding: '14px', 
                background: 'linear-gradient(to right, #0066ff, #0052cc)', 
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
                opacity: loading ? 0.7 : 1
              }}>
                {loading ? 'Autenticando...' : (
                  <>
                    <LogIn size={20} />
                    Entrar
                  </>
                )}
              </button>

              <div style={{ marginTop: '2rem', textAlign: 'center', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '1.5rem' }}>
                <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: '14px' }}>Ainda não tem acesso?</span>
                <button type="button" onClick={() => setRegistro(true)} style={{ 
                  background: 'transparent', 
                  border: 'none', 
                  color: '#0066ff', 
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

