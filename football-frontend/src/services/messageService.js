import axios from '../api/axios';

const authHeader = () => ({ Authorization: 'Bearer ' + localStorage.getItem('token') });

export default {
  send: (data) => axios.post('/contact', data),
  getAll: (params) => axios.get('/admin/messages', { headers: authHeader(), params }),
  getOne: (id) => axios.get(`/admin/messages/${id}`, { headers: authHeader() }),
  reply: (id, reply) => axios.post(`/admin/messages/${id}/reply`, { reply }, { headers: authHeader() }),
  delete: (id) => axios.delete(`/admin/messages/${id}`, { headers: authHeader() }),
};
