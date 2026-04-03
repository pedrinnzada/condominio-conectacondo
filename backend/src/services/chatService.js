const { supabaseAdmin: supabase } = require('../config/supabase');

/**
 * Salva a mensagem do mural no Supabase
 */
const saveMuralMessage = async (data) => {
  const { usuario_id, nome_usuario, tipo_usuario, conteudo, bloco, apartamento } = data;

  const { data: saved, error } = await supabase
    .from('mensagens_mural')
    .insert([
      { 
        usuario_id: String(usuario_id), 
        nome_usuario, 
        tipo_usuario, 
        conteudo,
        bloco: bloco || null,
        apartamento: apartamento || null
      }
    ])
    .select()
    .single();

  if (error) {
    console.error('❌ Erro no banco ao salvar mensagem:', error.message);
    throw new Error('Falha ao salvar a mensagem');
  }

  return saved;
};

/**
 * Busca o histórico das últimas mensagens do mural
 */
const getMuralHistory = async (limit = 50) => {
  const { data, error } = await supabase
    .from('mensagens_mural')
    .select('*')
    .order('criado_at', { ascending: false })
    .limit(limit);

  if (error) {
    console.error('❌ Erro ao buscar histórico do mural:', error.message);
    throw new Error('Falha ao obter histórico');
  }

  // Retornamos em ordem cronológica (as mais antigas primeiro para o chat)
  return data.reverse();
};

module.exports = { saveMuralMessage, getMuralHistory };
