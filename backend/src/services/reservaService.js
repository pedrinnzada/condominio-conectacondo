const { supabaseAdmin: supabase } = require('../config/supabase');
const notificacaoService = require('./notificacaoService');

const listar = async (filtros = {}) => {
  let query = supabase
    .from('reservas')
    .select(`
      *,
      usuarios!id_morador (
        nome, bloco, apartamento
      )
    `)
    .order('data', { ascending: false })
    .order('hora_inicio', { ascending: false });

  if (filtros.id_morador) { query = query.eq('id_morador', filtros.id_morador); }
  if (filtros.status) { query = query.eq('status', filtros.status); }
  if (filtros.tipo_area) { query = query.eq('tipo_area', filtros.tipo_area); }
  if (filtros.data_inicio) { query = query.gte('data', filtros.data_inicio); }
  if (filtros.data_fim) { query = query.lte('data', filtros.data_fim); }

  const { data, error } = await query;
  if (error) throw new Error('Erro ao listar reservas: ' + error.message);

  return data.map(r => ({
    ...r,
    morador_nome: r.usuarios?.nome,
    bloco: r.usuarios?.bloco,
    apartamento: r.usuarios?.apartamento
  }));
};

const criar = async (dados) => {
  const { data, error } = await supabase
    .from('reservas')
    .insert([{
      id_morador: dados.id_morador,
      tipo_area: dados.tipo_area,
      data: dados.data,
      hora_inicio: dados.hora_inicio,
      hora_fim: dados.hora_fim,
      status: 'pendente'
    }])
    .select()
    .single();

  if (error) throw new Error('Erro ao criar reserva: ' + error.message);
  
  // Notificar Portaria (Avisar que há nova reserva pendente)
  // TODO: Criar canal de notificações para porteiros
  
  return buscarPorId(data.id);
};

const buscarPorId = async (id) => {
  const { data, error } = await supabase
    .from('reservas')
    .select(`
      *,
      usuarios!id_morador (
        nome, bloco, apartamento, telefone
      )
    `)
    .eq('id', id)
    .single();

  if (error || !data) throw new Error('Reserva não encontrada');

  return {
    ...data,
    morador_nome: data.usuarios?.nome,
    bloco: data.usuarios?.bloco,
    apartamento: data.usuarios?.apartamento,
    telefone: data.usuarios?.telefone
  };
};

const atualizarStatus = async (id, status) => {
  // Buscar reserva antes para ter o id_morador e outros dados
  const current = await buscarPorId(id);

  const { data: reserva, error: updateError } = await supabase
    .from('reservas')
    .update({ status })
    .eq('id', id)
    .select()
    .single();

  if (updateError) throw new Error('Erro ao atualizar status');

  // Notificar Morador sobre a mudança de status
  const icon = status === 'aprovado' ? '✅' : status === 'recusado' ? '❌' : 'ℹ️';
  try {
    await notificacaoService.criar(
      reserva.id_morador,
      `${icon} Sua reserva para ${reserva.tipo_area} foi ${status}!`,
      'reserva',
      '/reservas'
    );
  } catch (err) {
    console.error('⚠️ Falha ao notificar morador sobre reserva:', err.message);
  }

  return buscarPorId(id);
};

const cancelar = async (id, id_morador) => {
  const { data: current } = await supabase
    .from('reservas')
    .select('id_morador')
    .eq('id', id)
    .single();

  if (!current || current.id_morador !== id_morador) throw new Error('Reserva não encontrada');

  const { error } = await supabase
    .from('reservas')
    .update({ status: 'cancelado' })
    .eq('id', id);

  if (error) throw new Error('Erro ao cancelar reserva');
  return buscarPorId(id);
};

const diasOcupados = async (tipo_area, mes, ano) => {
  const dataInicio = `${ano}-${String(mes).padStart(2, '0')}-01`;
  const dataFim = `${ano}-${String(mes).padStart(2, '0')}-31`;

  const { data, error } = await supabase
    .from('reservas')
    .select('data, hora_inicio, hora_fim')
    .eq('tipo_area', tipo_area)
    .in('status', ['pendente', 'aprovado'])
    .gte('data', dataInicio)
    .lte('data', dataFim);

  if (error) throw new Error('Erro ao buscar dias ocupados');
  return data;
};

const datasBloqueadas = async (tipo_area, mes, ano) => {
  const dataFimMes = `${ano}-${String(mes).padStart(2, '0')}-31`;
  const dataInicioMes = `${ano}-${String(mes).padStart(2, '0')}-01`;

  const { data, error } = await supabase
    .from('datas_bloqueadas')
    .select('*')
    .eq('tipo_area', tipo_area)
    .gte('data_fim', dataInicioMes)
    .lte('data_inicio', dataFimMes);

  if (error) return [];
  return data;
};

const bloquearData = async (dados, idPorteiro) => {
  const { error } = await supabase
    .from('datas_bloqueadas')
    .insert([{
      tipo_area: dados.tipo_area,
      data_inicio: dados.data_inicio,
      data_fim: dados.data_fim || dados.data_inicio,
      motivo: dados.motivo || null,
      id_porteiro: idPorteiro
    }]);

  if (error) throw new Error('Erro ao bloquear data: ' + error.message);
  return { ok: true };
};

module.exports = {
  listar, criar, buscarPorId, atualizarStatus, cancelar, calendario: diasOcupados, diasOcupados, datasBloqueadas, bloquearData,
};


