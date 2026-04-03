const { supabaseAdmin: supabase } = require('../config/supabase');
const notificacaoService = require('./notificacaoService');

const listar = async (filtros = {}) => {
  let query = supabase
    .from('chamados')
    .select(`
      *,
      usuarios!id_morador (
        nome, bloco, apartamento
      )
    `)
    .order('criado_em', { ascending: false });

  if (filtros.id_morador) { query = query.eq('id_morador', filtros.id_morador); }
  if (filtros.status) { query = query.eq('status', filtros.status); }

  const { data, error } = await query;
  if (error) throw new Error('Erro ao listar chamados: ' + error.message);

  return data.map(c => ({
    ...c,
    morador_nome: c.usuarios?.nome,
    bloco: c.usuarios?.bloco,
    apartamento: c.usuarios?.apartamento
  }));
};

const criar = async (dados) => {
  const { data, error } = await supabase
    .from('chamados')
    .insert([{
      id_morador: dados.id_morador,
      titulo: dados.titulo,
      descricao: dados.descricao,
      status: 'aberto'
    }])
    .select()
    .single();

  if (error) throw new Error('Erro ao criar chamado: ' + error.message);
  
  return buscarPorId(data.id);
};

const buscarPorId = async (id) => {
  const { data, error } = await supabase
    .from('chamados')
    .select(`
      *,
      usuarios!id_morador (
        nome, bloco, apartamento
      )
    `)
    .eq('id', id)
    .single();

  if (error || !data) throw new Error('Chamado não encontrado');

  return {
    ...data,
    morador_nome: data.usuarios?.nome,
    bloco: data.usuarios?.bloco,
    apartamento: data.usuarios?.apartamento
  };
};

const responder = async (id, resposta, idResponsavel) => {
  const { data: chamado, error } = await supabase
    .from('chamados')
    .update({ 
      resposta, 
      id_responsavel: idResponsavel, 
      status: 'resolvido', 
      resolvido_em: new Date().toISOString() 
    })
    .eq('id', id)
    .select()
    .single();

  if (error) throw new Error('Erro ao responder chamado');

  // Notificar Morador
  try {
    await notificacaoService.criar(
      chamado.id_morador,
      `🛠️ Seu chamado "${chamado.titulo}" foi respondido e resolvido!`,
      'chamado',
      '/chamados'
    );
  } catch (err) {
    console.error('⚠️ Falha ao notificar morador sobre resposta de chamado:', err.message);
  }

  return buscarPorId(id);
};

const atualizarStatus = async (id, status) => {
  const { error } = await supabase
    .from('chamados')
    .update({ status })
    .eq('id', id);

  if (error) throw new Error('Erro ao atualizar status');
  return buscarPorId(id);
};

module.exports = { listar, criar, buscarPorId, responder, atualizarStatus };

