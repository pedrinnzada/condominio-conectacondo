const { supabaseAdmin: supabase } = require('../config/supabase');
const { randomBytes } = require('crypto');
const notificacaoService = require('./notificacaoService');

const gerarCodigo = () => randomBytes(4).toString('hex').toUpperCase();

const listar = async (filtros = {}) => {
  let query = supabase
    .from('visitantes')
    .select(`
      *,
      usuarios!id_morador (
        nome, bloco, apartamento
      )
    `)
    .order('data_visita', { ascending: false })
    .order('criado_em', { ascending: false });

  if (filtros.id_morador) { query = query.eq('id_morador', filtros.id_morador); }
  if (filtros.status) { query = query.eq('status', filtros.status); }
  if (filtros.data) { query = query.eq('data_visita', filtros.data); }

  const { data, error } = await query;
  if (error) throw new Error('Erro ao listar visitantes: ' + error.message);

  return data.map(v => ({
    ...v,
    morador_nome: v.usuarios?.nome,
    bloco: v.usuarios?.bloco,
    apartamento: v.usuarios?.apartamento
  }));
};

const criar = async (dados) => {
  const codigo = gerarCodigo();
  const qrData = JSON.stringify({ codigo, morador: dados.id_morador, data: dados.data_visita });
  
  const { data, error } = await supabase
    .from('visitantes')
    .insert([{
      id_morador: dados.id_morador,
      nome: dados.nome,
      documento: dados.documento || null,
      codigo_liberacao: codigo,
      qr_code_data: qrData,
      data_visita: dados.data_visita,
      status: 'liberado'
    }])
    .select()
    .single();

  if (error) throw new Error('Erro ao criar visitante: ' + error.message);
  
  return buscarPorId(data.id);
};

const buscarPorId = async (id) => {
  const { data, error } = await supabase
    .from('visitantes')
    .select(`
      *,
      usuarios!id_morador (
        nome, bloco, apartamento
      )
    `)
    .eq('id', id)
    .single();

  if (error || !data) throw new Error('Visitante não encontrado');

  return {
    ...data,
    morador_nome: data.usuarios?.nome,
    bloco: data.usuarios?.bloco,
    apartamento: data.usuarios?.apartamento
  };
};

const validarCodigo = async (codigo) => {
  const hoje = new Date().toISOString().split('T')[0];
  
  const { data, error } = await supabase
    .from('visitantes')
    .select(`
      *,
      usuarios!id_morador (
        nome, bloco, apartamento
      )
    `)
    .eq('codigo_liberacao', codigo.toUpperCase())
    .eq('data_visita', hoje)
    .in('status', ['liberado', 'pendente'])
    .maybeSingle();

  if (error) throw new Error('Erro ao validar código');
  
  if (data) {
    return {
      ...data,
      morador_nome: data.usuarios?.nome,
      bloco: data.usuarios?.bloco,
      apartamento: data.usuarios?.apartamento
    };
  }
  return null;
};

const registrarEntrada = async (id) => {
  const agora = new Date().toLocaleTimeString('pt-BR', { hour12: false });
  
  const { data: v, error } = await supabase
    .from('visitantes')
    .update({ 
      status: 'entrou', 
      hora_entrada: agora
    })
    .eq('id', id)
    .select()
    .single();

  if (error) throw new Error('Erro ao registrar entrada');

  // Notificar Morador em tempo real
  try {
    await notificacaoService.criar(
      v.id_morador,
      `🚪 Seu visitante ${v.nome} acabou de entrar no condomínio.`,
      'visitante',
      '/visitantes'
    );
  } catch (err) {
    console.error('⚠️ Falha ao notificar morador sobre entrada de visitante:', err.message);
  }

  return buscarPorId(id);
};

const registrarSaida = async (id) => {
  const agora = new Date().toLocaleTimeString('pt-BR', { hour12: false });
  
  const { error } = await supabase
    .from('visitantes')
    .update({ 
      status: 'saiu', 
      hora_saida: agora
    })
    .eq('id', id);

  if (error) throw new Error('Erro ao registrar saída');
  return buscarPorId(id);
};

const atualizarStatus = async (id, status) => {
  const { error } = await supabase
    .from('visitantes')
    .update({ status })
    .eq('id', id);

  if (error) throw new Error('Erro ao atualizar status');
  return buscarPorId(id);
};

module.exports = {
  listar, criar, buscarPorId, validarCodigo, registrarEntrada, registrarSaida, atualizarStatus,
};

