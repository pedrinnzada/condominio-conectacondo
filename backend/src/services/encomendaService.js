const { supabaseAdmin: supabase } = require('../config/supabase');
const { randomBytes } = require('crypto');
const notificacaoService = require('./notificacaoService');

const gerarCodigo = () => randomBytes(4).toString('hex').toUpperCase();

const listar = async (filtros = {}) => {
  let query = supabase
    .from('encomendas')
    .select(`
      *,
      usuarios!id_morador (
        nome, bloco, apartamento, telefone
      )
    `)
    .order('data_recebimento', { ascending: false });

  if (filtros.id_morador) {
    query = query.eq('id_morador', filtros.id_morador);
  }
  if (filtros.status) {
    query = query.eq('status', filtros.status);
  }

  const { data, error } = await query;
  if (error) throw new Error('Erro ao listar encomendas: ' + error.message);

  // Mapear para manter compatibilidade com o formato anterior
  return data.map(e => ({
    ...e,
    morador_nome: e.usuarios?.nome,
    bloco: e.usuarios?.bloco,
    apartamento: e.usuarios?.apartamento,
    telefone: e.usuarios?.telefone
  }));
};

const criar = async (dados) => {
  const codigo = gerarCodigo();
  
  const { data: encomenda, error } = await supabase
    .from('encomendas')
    .insert([
      { 
        id_morador: dados.id_morador, 
        tipo: dados.tipo || 'pacote', 
        descricao: dados.descricao || null, 
        status: 'na_portaria', 
        codigo_retirada: codigo 
      }
    ])
    .select()
    .single();

  if (error) throw new Error('Erro ao criar encomenda: ' + error.message);

  // Disparar Notificação em Tempo Real para o Morador
  try {
    await notificacaoService.criar(
      dados.id_morador,
      `📦 Uma nova encomenda (${dados.tipo || 'pacote'}) chegou para você!`,
      'encomenda',
      '/encomendas'
    );
  } catch (err) {
    console.error('⚠️ Falha ao gerar notificação de encomenda:', err.message);
  }

  return buscarPorId(encomenda.id);
};

const buscarPorId = async (id) => {
  const { data, error } = await supabase
    .from('encomendas')
    .select(`
      *,
      usuarios!id_morador (
        nome, bloco, apartamento, telefone
      )
    `)
    .eq('id', id)
    .single();

  if (error) throw new Error('Encomenda não encontrada');

  return {
    ...data,
    morador_nome: data.usuarios?.nome,
    bloco: data.usuarios?.bloco,
    apartamento: data.usuarios?.apartamento,
    telefone: data.usuarios?.telefone
  };
};


const marcarRetirado = async (id, codigo) => {
  // Buscar encomenda atual
  const { data: current, error: fetchError } = await supabase
    .from('encomendas')
    .select('*')
    .eq('id', id)
    .single();

  if (fetchError || !current) throw new Error('Encomenda não encontrada');
  if (current.status === 'retirado') throw new Error('Encomenda já retirada');
  if (codigo && current.codigo_retirada !== codigo) throw new Error('Código inválido');

  const { data, error } = await supabase
    .from('encomendas')
    .update({ status: 'retirado', data_retirada: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single();

  if (error) throw new Error('Erro ao atualizar status');

  return buscarPorId(id);
};

module.exports = { listar, criar, buscarPorId, marcarRetirado };

