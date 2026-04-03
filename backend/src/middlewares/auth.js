const { supabase } = require('../config/supabase');

const auth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      return res.status(401).json({ erro: 'Token não fornecido' });
    }
    const token = authHeader.split(' ')[1];

    // Verificar token do Supabase Auth
    const { data, error } = await supabase.auth.getUser(token);

    if (error || !data.user) {
      return res.status(401).json({ erro: 'Token inválido', detalhes: error?.message });
    }

    const userEmail = data.user.email;

    // Buscar perfil do usuário na tabela pública
    const { supabaseAdmin } = require('../config/supabase');
    const { data: profile, error: profileError } = await supabaseAdmin
      .from('usuarios')
      .select('id, nome, email, tipo, bloco, apartamento, foto, ativo')
      .eq('email', userEmail)
      .eq('ativo', true)
      .single();

    if (profileError || !profile) {
      return res.status(401).json({ erro: 'Usuário não encontrado ou inativo' });
    }

    req.usuario = profile;
    next();

  } catch (err) {
    console.error('Erro na autenticação:', err);
    return res.status(401).json({ erro: 'Erro na autenticação' });
  }
};

const requirePorteiro = (req, res, next) => {
  if (req.usuario?.tipo !== 'porteiro') {
    return res.status(403).json({ erro: 'Acesso restrito ao porteiro' });
  }
  next();
};

const requireMorador = (req, res, next) => {
  if (req.usuario?.tipo !== 'morador') {
    return res.status(403).json({ erro: 'Acesso restrito ao morador' });
  }
  next();
};

module.exports = { auth, requirePorteiro, requireMorador };
