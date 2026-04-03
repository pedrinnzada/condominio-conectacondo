const { supabaseAdmin: supabase } = require('../config/supabase');

const listar = async (filtros = {}) => {
  let query = supabase
    .from('documentos')
    .select('*')
    .order('criado_em', { ascending: false });

  if (filtros.tipo) {
    query = query.eq('tipo', filtros.tipo);
  }

  const { data, error } = await query;
  if (error) throw new Error('Erro ao listar documentos: ' + error.message);
  return data;
};

const buscarPorId = async (id) => {
  const { data, error } = await supabase
    .from('documentos')
    .select('*')
    .eq('id', id)
    .single();

  if (error || !data) throw new Error('Documento não encontrado');
  return data;
};

const criar = async (dados) => {
  const { data, error } = await supabase
    .from('documentos')
    .insert([{
      titulo: dados.titulo,
      tipo: dados.tipo || 'documento',
      arquivo_url: dados.arquivo_url,
      descricao: dados.descricao || null
    }])
    .select()
    .single();

  if (error) throw new Error('Erro ao criar documento: ' + error.message);
  return data;
};

module.exports = { listar, buscarPorId, criar };

