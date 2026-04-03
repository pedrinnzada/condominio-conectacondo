const { supabaseAdmin: supabase } = require('../config/supabase');

const estatisticasPorteiro = async () => {
  const hoje = new Date().toISOString().split('T')[0];

  const { count: reservasPendentes } = await supabase
    .from('reservas')
    .select('id', { count: 'exact', head: true })
    .eq('status', 'pendente')
    .gte('data', hoje);

  const { count: encomendasPortaria } = await supabase
    .from('encomendas')
    .select('id', { count: 'exact', head: true })
    .eq('status', 'na_portaria');

  const { count: visitantesAguardando } = await supabase
    .from('visitantes')
    .select('id', { count: 'exact', head: true })
    .in('status', ['pendente', 'liberado'])
    .eq('data_visita', hoje);

  const { count: chamadosAbertos } = await supabase
    .from('chamados')
    .select('id', { count: 'exact', head: true })
    .in('status', ['aberto', 'em_andamento']);

  const { data: ultimasEncomendas } = await supabase
    .from('encomendas')
    .select(`
      *,
      usuarios!id_morador (
        nome, bloco, apartamento
      )
    `)
    .eq('status', 'na_portaria')
    .order('data_recebimento', { ascending: false })
    .limit(5);

  const { data: ultimasReservas } = await supabase
    .from('reservas')
    .select(`
      *,
      usuarios!id_morador (
        nome
      )
    `)
    .eq('status', 'pendente')
    .order('data', { ascending: true })
    .order('hora_inicio', { ascending: true })
    .limit(5);

  return {
    reservasPendentes: reservasPendentes || 0,
    encomendasPortaria: encomendasPortaria || 0,
    visitantesAguardando: visitantesAguardando || 0,
    chamadosAbertos: chamadosAbertos || 0,
    ultimasEncomendas: (ultimasEncomendas || []).map(e => ({
      ...e,
      morador_nome: e.usuarios?.nome,
      bloco: e.usuarios?.bloco,
      apartamento: e.usuarios?.apartamento
    })),
    ultimasReservas: (ultimasReservas || []).map(r => ({
      ...r,
      morador_nome: r.usuarios?.nome
    })),
  };
};

const estatisticasMorador = async (idMorador) => {
  const { count: encomendasPendentes } = await supabase
    .from('encomendas')
    .select('id', { count: 'exact', head: true })
    .eq('id_morador', idMorador)
    .eq('status', 'na_portaria');

  const { count: boletosPendentes } = await supabase
    .from('financeiro')
    .select('id', { count: 'exact', head: true })
    .eq('id_morador', idMorador)
    .in('status', ['pendente', 'vencido']);

  const { data: avisosRecentes } = await supabase
    .from('avisos')
    .select('*')
    .eq('ativo', true)
    .order('data_publicacao', { ascending: false })
    .limit(5);

  return {
    encomendasPendentes: encomendasPendentes || 0,
    boletosPendentes: boletosPendentes || 0,
    avisosRecentes: avisosRecentes || [],
  };
};

module.exports = { estatisticasPorteiro, estatisticasMorador };

