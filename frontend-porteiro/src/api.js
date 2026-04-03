import axios from 'axios';

const base = import.meta.env.VITE_API_URL || 'http://localhost:3001';
const API_URL = base.replace(/\/$/, '').endsWith('/api')
  ? base.replace(/\/$/, '')
  : base.replace(/\/$/, '') + '/api';

export const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (r) => r,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('usuario');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export const auth = {
  login: (email, senha) => api.post('/auth/login', { email, senha }),
  register: (data) => api.post('/auth/registrar', data),
  me: () => api.get('/auth/me'),
};

export const chat = {
  getMural: () => api.get('/chat/mural'),
  sendMural: (data) => api.post('/chat/mural', data),
};


export const dashboard = {
  porteiro: () => api.get('/dashboard/porteiro'),
};


export const reservas = {
  listar: (params) => api.get('/reservas', { params }),
  aprovar: (id) => api.put(`/reservas/${id}/status`, { status: 'aprovado' }),
  recusar: (id) => api.put(`/reservas/${id}/status`, { status: 'recusado' }),
  bloquearData: (data) => api.post('/reservas/bloquear-data', data),
  calendario: (params) => api.get('/reservas/calendario', { params }),
};

export const encomendas = {
  listar: (params) => api.get('/encomendas', { params }),
  criar: (data) => api.post('/encomendas', data),
  retirar: (id, codigo) => api.patch(`/encomendas/${id}/retirar`, { codigo }),
};

export const visitantes = {
  listar: (params) => api.get('/visitantes', { params }),
  criar: (data) => api.post('/visitantes', data),
  validarCodigo: (codigo) => api.post('/visitantes/validar-codigo', { codigo }),
  entrada: (id) => api.patch(`/visitantes/${id}/entrada`),
  saida: (id) => api.patch(`/visitantes/${id}/saida`),
};

export const avisos = {
  listar: () => api.get('/avisos'),
  criar: (data) => api.post('/avisos', data),
};

export const chamados = {
  listar: (params) => api.get('/chamados', { params }),
  responder: (id, resposta) => api.put(`/chamados/${id}/responder`, { resposta }),
  atualizarStatus: (id, status) => api.patch(`/chamados/${id}/status`, { status }),
};

export const usuarios = {
  listar: (params) => api.get('/usuarios', { params }),
  criar: (data) => api.post('/usuarios', data),
  buscar: (id) => api.get(`/usuarios/${id}`),
};
