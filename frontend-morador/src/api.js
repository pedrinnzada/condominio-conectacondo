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

  morador: () => api.get('/dashboard/morador'),
};

export const reservas = {
  listar: (params) => api.get('/reservas', { params }),
  criar: (data) => api.post('/reservas', data),
  cancelar: (id) => api.delete(`/reservas/${id}`),
  calendario: (params) => api.get('/reservas/calendario', { params }),
};

export const encomendas = {
  listar: () => api.get('/encomendas'),
};

export const visitantes = {
  listar: (params) => api.get('/visitantes', { params }),
  criar: (data) => api.post('/visitantes', data),
};

export const avisos = {
  listar: () => api.get('/avisos'),
};

export const chamados = {
  listar: (params) => api.get('/chamados', { params }),
  criar: (data) => api.post('/chamados', data),
};

export const financeiro = {
  listar: (params) => api.get('/financeiro', { params }),
};

export const veiculos = {
  listar: () => api.get('/veiculos'),
  criar: (data) => api.post('/veiculos', data),
  remover: (id) => api.delete(`/veiculos/${id}`),
};

export const documentos = {
  listar: (params) => api.get('/documentos', { params }),
};

export const usuarios = {
  buscar: (id) => api.get(`/usuarios/${id}`),
  atualizar: (id, data) => api.put(`/usuarios/${id}`, data),
};

export const notificacoes = {
  listar: (params) => api.get('/notificacoes', { params }),
  marcarLida: (id) => api.patch(`/notificacoes/${id}/lida`),
};
