const { supabaseAdmin: supabase } = require('../config/supabase');

const listar = async (idUsuario, somenteNaoLidas = false) => {
  let query = supabase
    .from('notificacoes')
    .select('*')
    .eq('id_usuario', idUsuario)
    .order('criado_em', { ascending: false })
    .limit(50);
  
  if (somenteNaoLidas) {
    query = query.eq('lida', false);
  }

  const { data, error } = await query;
  if (error) throw new Error('Erro ao buscar notificações: ' + error.message);
  return data;
};

const criar = async (idUsuario, mensagem, tipo = 'info', link = null) => {
  const { data, error } = await supabase
    .from('notificacoes')
    .insert([{ id_usuario: idUsuario, mensagem, tipo, link }])
    .select()
    .single();

  if (error) throw new Error('Erro ao criar notificação: ' + error.message);

  // A emissão de tempo real será gerida puramente pelo Supabase Realtime no Frontend!
  return data;
};

const criarParaMoradores = async (mensagem, tipo = 'info', link = null) => {
  const { data: moradores, error } = await supabase
    .from('usuarios')
    .select('id')
    .eq('tipo', 'morador');

  if (error) throw new Error('Erro ao buscar moradores para notificação');

  for (const m of moradores) {
    await criar(m.id, mensagem, tipo, link);
  }
};

const marcarLida = async (id, idUsuario) => {
  const { error } = await supabase
    .from('notificacoes')
    .update({ lida: true })
    .eq('id', id)
    .eq('id_usuario', idUsuario);

  if (error) throw new Error('Erro ao marcar como lida');
  return { ok: true };
};

const marcarTodasLidas = async (idUsuario) => {
  const { error } = await supabase
    .from('notificacoes')
    .update({ lida: true })
    .eq('id_usuario', idUsuario);

  if (error) throw new Error('Erro ao marcar todas como lidas');
  return { ok: true };
};

module.exports = { listar, criar, criarParaMoradores, marcarLida, marcarTodasLidas };

