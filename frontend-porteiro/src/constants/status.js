// Status e Tipos com formatação padronizada

// ===== AVISOS =====
export const TIPOS_AVISOS_MAP = {
  'geral': 'Geral',
  'urgente': 'Urgente',
  'manutencao': 'Manutenção',
  'evento': 'Evento',
};

export const TIPOS_AVISOS = Object.keys(TIPOS_AVISOS_MAP);

export const formatarTipoAviso = (tipo) => {
  if (!tipo) return '';
  return TIPOS_AVISOS_MAP[tipo] || tipo;
};

// ===== ENCOMENDAS =====
export const STATUS_ENCOMENDAS_MAP = {
  'na_portaria': 'Na Portaria',
  'retirado': 'Retirado',
};

export const STATUS_ENCOMENDAS = Object.keys(STATUS_ENCOMENDAS_MAP);

export const formatarStatusEncomenda = (status) => {
  if (!status) return '';
  return STATUS_ENCOMENDAS_MAP[status] || status;
};

// ===== RESERVAS =====
export const STATUS_RESERVAS_MAP = {
  'pendente': 'Pendente',
  'aprovado': 'Aprovado',
  'recusado': 'Recusado',
  'cancelado': 'Cancelado',
};

export const STATUS_RESERVAS = Object.keys(STATUS_RESERVAS_MAP);

export const formatarStatusReserva = (status) => {
  if (!status) return '';
  return STATUS_RESERVAS_MAP[status] || status;
};

// ===== CHAMADOS =====
export const STATUS_CHAMADOS_MAP = {
  'pendente': 'Pendente',
  'resolvido': 'Resolvido',
};

export const STATUS_CHAMADOS = Object.keys(STATUS_CHAMADOS_MAP);

export const formatarStatusChamado = (status) => {
  if (!status) return '';
  return STATUS_CHAMADOS_MAP[status] || status;
};

// ===== FINANCEIRO =====
export const STATUS_FINANCEIRO_MAP = {
  'pendente': 'Pendente',
  'pago': 'Pago',
  'vencido': 'Vencido',
};

export const STATUS_FINANCEIRO = Object.keys(STATUS_FINANCEIRO_MAP);

export const formatarStatusFinanceiro = (status) => {
  if (!status) return '';
  return STATUS_FINANCEIRO_MAP[status] || status;
};

// ===== VISITANTES =====
export const STATUS_VISITANTES_MAP = {
  'pendente': 'Pendente',
  'entrou': 'Entrou',
  'saiu': 'Saiu',
};

export const STATUS_VISITANTES = Object.keys(STATUS_VISITANTES_MAP);

export const formatarStatusVisitante = (status) => {
  if (!status) return '';
  return STATUS_VISITANTES_MAP[status] || status;
};
