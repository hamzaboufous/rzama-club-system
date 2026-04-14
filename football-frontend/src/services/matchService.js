import api from '../api/axios';

const matchService = {
  getAll: async (filters = {}) => {
    const response = await api.get('/matches', { params: filters });
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/matches/${id}`);
    return response.data;
  },

  create: async (matchData) => {
    const response = await api.post('/admin/matches', matchData);
    return response.data;
  },

  update: async (id, matchData) => {
    const response = await api.put(`/admin/matches/${id}`, matchData);
    return response.data;
  },

  delete: async (id) => {
    const response = await api.delete(`/admin/matches/${id}`);
    return response.data;
  },

  addResult: async (id, resultData) => {
    const response = await api.post(`/admin/matches/${id}/result`, resultData);
    return response.data;
  }
};

export default matchService;
