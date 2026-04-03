const { supabaseAdmin: supabase } = require('../config/supabase');
const notificacaoService = require('./notificacaoService');

const listar = async (filtros = {}) => {
  let query = supabase
    .from('financeiro')
    .select(`
      *,
      usuarios!id_morador (
        nome, bloco, apartamento
      )
    `)
    .order('data_vencimento', { ascending: false });

  if (filtros.id_morador) { query = query.eq('id_morador', filtros.id_morador); }
  if (filtros.status) { query = query.eq('status', filtros.status); }
  
  // Filtros de data para Postgres
  if (filtros.ano) {
    const dataInicio = `${filtros.ano}-01-01`;
    const dataFim = `${filtros.ano}-12-31`;
    query = query.gte('data_vencimento', dataInicio).lte('data_vencimento', dataFim);
  }
  if (filtros.mes && filtros.ano) {
    const dataInicio = `${filtros.ano}-${String(filtros.mes).padStart(2, '0')}-01`;
    const dataFim = `${filtros.ano}-${String(filtros.mes).padStart(2, '0')}-31`;
    query = query.gte('data_vencimento', dataInicio).lte('data_vencimento', dataFim);
  }

  const { data, error } = await query;
  if (error) throw new Error('Erro ao listar financeiro: ' + error.message);

  return data.map(f => ({
    ...f,
    morador_nome: f.usuarios?.nome,
    bloco: f.usuarios?.bloco,
    apartamento: f.usuarios?.apartamento
  }));
};

const criar = async (dados) => {
  let status = 'pendente';
  if (dados.data_vencimento && new Date(dados.data_vencimento) < new Date()) status = 'vencido';
  
  const { data, error } = await supabase
    .from('financeiro')
    .insert([{
      id_morador: dados.id_morador,
      valor: dados.valor,
      descricao: dados.descricao || null,
      status: status,
      data_vencimento: dados.data_vencimento,
      codigo_barras: dados.codigo_barras || null
    }])
    .select()
    .single();

  if (error) throw new Error('Erro ao criar registro financeiro: ' + error.message);

  // Notificar Morador sobre novo boleto/taxa
  try {
    await notificacaoService.criar(
      data.id_morador,
      `💰 Um novo boleto/taxa no valor de R$ ${dados.valor} foi gerado.`,
      'financeiro',
      '/financeiro'
    );
  } catch (err) {
    console.error('⚠️ Falha ao notificar morador sobre novo financeiro:', err.message);
  }

  return buscarPorId(data.id);
};

const buscarPorId = async (id) => {
  const { data, error } = await supabase
    .from('financeiro')
    .select(`
      *,
      usuarios!id_morador (
        nome, bloco, apartamento
      )
    `)
    .eq('id', id)
    .single();

  if (error || !data) throw new Error('Registro financeiro não encontrado');

  return {
    ...data,
    morador_nome: data.usuarios?.nome,
    bloco: data.usuarios?.bloco,
    apartamento: data.usuarios?.apartamento
  };
};

const marcarPago = async (id, dataPagamento) => {
  const { error } = await supabase
    .from('financeiro')
    .update({ 
      status: 'pago', 
      data_pagamento: dataPagamento || new Date().toISOString().split('T')[0] 
    })
    .eq('id', id);

  if (error) throw new Error('Erro ao marcar como pago');
  return buscarPorId(id);
};

module.exports = { listar, criar, buscarPorId, marcarPago };

