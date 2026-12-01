import { api } from './client'

export const authApi = {
  login: (credentials) => api.post('/auth/token/', credentials, { skipAuth: true }),
  register: (payload) => api.post('/auth/register/', payload, { skipAuth: true }),
  me: () => api.get('/auth/me/'),
}

export const pontosApi = {
  list: () => api.get('/pontos/'),
  create: (payload) => api.post('/pontos/', payload),
}

export const ofertasApi = {
  list: (params = {}) => api.get('/ofertas/', { params }),
  get: (id) => api.get(`/ofertas/${id}/`),
  create: (payload) => api.post('/ofertas/', payload),
  update: (id, payload) => api.patch(`/ofertas/${id}/`, payload),
  remove: (id) => api.delete(`/ofertas/${id}/`),
  solicitar: (id, payload) => api.post(`/ofertas/${id}/solicitacoes/`, payload),
}

export const solicitacoesApi = {
  list: (params = {}) => api.get('/solicitacoes/', { params }),
  aceitar: (id) => api.post(`/solicitacoes/${id}/aceitar/`),
  recusar: (id) => api.post(`/solicitacoes/${id}/recusar/`),
  confirmar: (id, payload) => api.post(`/solicitacoes/${id}/confirmar/`, payload),
}

export const indicadoresApi = {
  get: (params = {}) => api.get('/indicadores/', { params }),
}
