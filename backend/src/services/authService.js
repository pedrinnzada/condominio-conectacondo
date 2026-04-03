const { supabase } = require('../config/supabase');

const login = async (email, senha) => {
  // Login via Supabase Auth (usa client público)
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password: senha,
  });

  if (error || !data.user) {
    throw new Error('Credenciais inválidas: ' + (error ? error.message : ''));
  }

  // Buscar perfil na tabela pública (usa admin para bypassar RLS)
  const { supabaseAdmin } = require('../config/supabase');
  const { data: profile, error: profileError } = await supabaseAdmin
    .from('usuarios')
    .select('id, nome, email, tipo, bloco, apartamento, foto')
    .eq('email', email)
    .eq('ativo', true)
    .single();

  if (profileError || !profile) {
    throw new Error('Usuário autenticado, mas perfil não encontrado.');
  }

  return {
    usuario: profile,
    accessToken: data.session.access_token,
    refreshToken: data.session.refresh_token,
    expiresIn: data.session.expires_in || 3600
  };
};

const register = async (dados) => {
  const { supabaseAdmin } = require('../config/supabase');

  // Verificar se já existe
  const { data: existing } = await supabaseAdmin
    .from('usuarios')
    .select('id')
    .eq('email', dados.email)
    .maybeSingle();

  if (existing) throw new Error('Email já cadastrado');

  const tipo = dados.tipo || 'morador';
  if (!['morador', 'porteiro', 'sindico'].includes(tipo)) {
    throw new Error('Tipo de usuário inválido');
  }

  // Registrar no Supabase Auth
  const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
    email: dados.email,
    password: dados.senha,
    email_confirm: true,
    user_metadata: {
      nome: dados.nome,
      tipo: tipo,
    }
  });

  if (authError || !authData.user) {
    throw new Error('Erro ao registrar: ' + (authError?.message || 'Erro desconhecido'));
  }

  // Inserir perfil público
  const { data: profile, error: insertError } = await supabaseAdmin
    .from('usuarios')
    .insert([{
      id: authData.user.id,
      nome: dados.nome,
      email: dados.email,
      senha: 'supabase_auth',
      telefone: dados.telefone || null,
      tipo: tipo,
      bloco: dados.bloco || null,
      apartamento: dados.apartamento || null
    }])
    .select()
    .single();

  if (insertError) {
    console.error('Erro ao criar perfil:', insertError);
    // Tentar remover o user do Auth se falhar
    try { await supabaseAdmin.auth.admin.deleteUser(authData.user.id); } catch(e) {}
    throw new Error('Erro ao criar perfil de usuário.');
  }

  // Fazer login para obter tokens
  const { data: loginData } = await supabase.auth.signInWithPassword({
    email: dados.email,
    password: dados.senha
  });

  return {
    usuario: profile,
    accessToken: loginData?.session?.access_token,
    refreshToken: loginData?.session?.refresh_token
  };
};

const refresh = async (token) => {
  const { data, error } = await supabase.auth.refreshSession({ refresh_token: token });

  if (error || !data.session) {
    throw new Error('Token inválido ou expirado');
  }

  return {
    accessToken: data.session.access_token,
    refreshToken: data.session.refresh_token
  };
};

module.exports = { login, register, refresh };
