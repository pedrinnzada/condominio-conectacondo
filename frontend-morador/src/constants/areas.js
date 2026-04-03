// Mapeamento de tipos de áreas com seus valores correspondentes
export const TIPOS_MAP = {
  'churrasqueira': 'Churrasqueira',
  'salao': 'Salao',
  'quadra': 'Quadra',
  'area_gourmet': 'Área Gourmet',
};

// Array de tipos normalizados (minúscula_underscore) para uso em estado
export const TIPOS_NORMALIZADOS = Object.keys(TIPOS_MAP);

// Array de tipos para exibição (com formatação)
export const TIPOS = Object.values(TIPOS_MAP);

// Função para normalizar tipo_area para o padrão do banco (minúscula_underscore)
export const normalizarTipo = (tipo) => {
  if (!tipo) return '';
  // Se já estiver normalizado, retorna
  if (TIPOS_NORMALIZADOS.includes(tipo)) return tipo;
  // Caso contrário, procura pela chave correspondente
  return Object.keys(TIPOS_MAP).find(key => TIPOS_MAP[key] === tipo) || tipo.toLowerCase().replace(/ /g, '_');
};

// Função para formatar tipo_area para exibição (maiúscula)
export const formatarTipo = (tipo) => {
  if (!tipo) return '';
  return TIPOS_MAP[tipo] || tipo;
};

