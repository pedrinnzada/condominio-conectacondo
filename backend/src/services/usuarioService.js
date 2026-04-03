const { supabaseAdmin: supabase } = require('../config/supabase');

const listar = async (filtros = {}) => {
  let query = supabase
    .from('usuarios')
    .select('id, nome, email, telefone, tipo, bloco, apartamento, foto, criado_em')
    .order('nome', { ascending: true });

  if (filtros.tipo) {
    query = query.eq('tipo', filtros.tipo);
  }

  if (filtros.busca) {
    // Supabase or (filter) for multiple fields
    const b = `%${filtros.busca}%`;
    query = query.or(`nome.ilike.${b},email.ilike.${b},bloco.eq.${filtros.busca},apartamento.eq.${filtros.busca}`);
  }

  const { data, error } = await query;
  if (error) throw new Error('Erro ao listar usuários: ' + error.message);
  return data;
};

const buscarPorId = async (id) => {
  const { data, error } = await supabase
    .from('usuarios')
    .select('id, nome, email, telefone, tipo, bloco, apartamento, foto, criado_em')
    .eq('id', id)
    .single();

  if (error || !data) throw new Error('Usuário não encontrado');
  return data;
};

const criar = async (dados) => {
  // Nota: Para criação completa com acesso, deve-se usar authService.register
  // ou supabase.auth.admin.createUser se for via painel administrativo.
  // Aqui apenas inserimos no banco público por enquanto.
  
  const { data: profile, error } = await supabase
    .from('usuarios')
    .insert([{
      nome: dados.nome,
      email: dados.email,
      senha: 'supabase_auth',
      telefone: dados.telefone || null,
      tipo: 'morador',
      bloco: dados.bloco || null,
      apartamento: dados.apartamento || null
    }])
    .select()
    .single();

  if (error) throw new Error('Erro ao criar usuário: ' + error.message);
  return profile;
};

const atualizar = async (id, dados) => {
  const updates = {};
  if (dados.nome) updates.nome = dados.nome;
  if (dados.telefone !== undefined) updates.telefone = dados.telefone;
  if (dados.bloco !== undefined) updates.bloco = dados.bloco;
  if (dados.apartamento !== undefined) updates.apartamento = dados.apartamento;
  if (dados.foto !== undefined) updates.foto = dados.foto;
  
  // Senha não deve ser atualizada aqui se usarmos Supabase Auth (deve ser via auth.updateUser)
  
  if (Object.keys(updates).length === 0) return buscarPorId(id);

  const { error } = await supabase
    .from('usuarios')
    .update(updates)
    .eq('id', id);

  if (error) throw new Error('Erro ao atualizar usuário: ' + error.message);
  return buscarPorId(id);
};

module.exports = { listar, buscarPorId, criar, atualizar };

