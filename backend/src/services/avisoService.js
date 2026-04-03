const { supabaseAdmin: supabase } = require('../config/supabase');
const notificacaoService = require('./notificacaoService');
const whatsappService = require('./whatsappService');

const listar = async (filtros = {}) => {
  let query = supabase
    .from('avisos')
    .select('*')
    .eq('ativo', true)
    .order('data_publicacao', { ascending: false });

  if (filtros.tipo) { query = query.eq('tipo', filtros.tipo); }

  const { data, error } = await query;
  if (error) throw new Error('Erro ao listar avisos: ' + error.message);

  return data;
};

const criar = async (dados, idAutor) => {
  const { data, error } = await supabase
    .from('avisos')
    .insert([{
      titulo: dados.titulo,
      descricao: dados.descricao,
      tipo: dados.tipo || 'geral',
      id_autor: idAutor,
      ativo: true
    }])
    .select()
    .single();

  if (error) throw new Error('Erro ao criar aviso: ' + error.message);

  // Notificar Todos os Moradores (App + WhatsApp se disponível)
  try {
    const { data: moradores } = await supabase
      .from('usuarios')
      .select('id, telefone')
      .eq('tipo', 'morador');

    const preview = dados.descricao?.substring(0, 100) || '';
    
    if (moradores) {
      for (const m of moradores) {
        // Notificação interna (Mural/Push)
        await notificacaoService.criar(m.id, `📢 Novo Aviso: ${dados.titulo}`, 'aviso', '/avisos');
        
        // Notificação WhatsApp
        if (m.telefone) {
          await whatsappService.notificarAviso(m.telefone, dados.titulo, preview);
        }
      }
    }
  } catch (err) {
    console.error('⚠️ Falha ao notificar moradores sobre novo aviso:', err.message);
  }

  return buscarPorId(data.id);
};

const buscarPorId = async (id) => {
  const { data, error } = await supabase
    .from('avisos')
    .select('*')
    .eq('id', id)
    .single();

  if (error || !data) throw new Error('Aviso não encontrado');
  return data;
};

module.exports = { listar, criar, buscarPorId };


