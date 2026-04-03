const { supabaseAdmin: supabase } = require('../config/supabase');

const listar = async (idMorador) => {
  const { data, error } = await supabase
    .from('veiculos')
    .select('*')
    .eq('id_morador', idMorador)
    .order('criado_em', { ascending: false });

  if (error) throw new Error('Erro ao listar veículos: ' + error.message);
  return data;
};

const criar = async (dados) => {
  const placa = dados.placa.toUpperCase();
  
  // Verificar duplicidade
  const { data: exIndex } = await supabase
    .from('veiculos')
    .select('id')
    .eq('placa', placa)
    .maybeSingle();

  if (exIndex) throw new Error('Placa já cadastrada');

  const { data, error } = await supabase
    .from('veiculos')
    .insert([{
      id_morador: dados.id_morador,
      tipo: dados.tipo,
      placa: placa,
      modelo: dados.modelo || null,
      cor: dados.cor || null
    }])
    .select()
    .single();

  if (error) throw new Error('Erro ao cadastrar veículo: ' + error.message);
  return data;
};

const remover = async (id, idMorador) => {
  // Verificar se o veículo pertence ao morador
  const { data: current } = await supabase
    .from('veiculos')
    .select('id_morador')
    .eq('id', id)
    .single();

  if (!current || current.id_morador !== idMorador) throw new Error('Veículo não encontrado');

  const { error } = await supabase
    .from('veiculos')
    .delete()
    .eq('id', id);

  if (error) throw new Error('Erro ao remover veículo');
  return { ok: true };
};

module.exports = { listar, criar, remover };

