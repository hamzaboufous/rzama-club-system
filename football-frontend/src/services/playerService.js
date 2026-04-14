import axios from '../api/axios';

const playerService = {
  getAll: async () => {
    const token = localStorage.getItem('token');
    const response = await axios.get('/players', {
      headers: { Authorization: 'Bearer ' + token }
    });
    return response.data;
  },

  getOne: async (id) => {
    const token = localStorage.getItem('token');
    const response = await axios.get(`/players/${id}`, {
      headers: { Authorization: 'Bearer ' + token }
    });
    return response.data;
  },

  create: async (formData) => {
    const token = localStorage.getItem('token');
    const response = await axios.post('/players', formData, {
      headers: {
        Authorization: 'Bearer ' + token,
        'Content-Type': 'multipart/form-data'
      }
    });
    return response.data;
  },

  update: async (id, formData) => {
    const token = localStorage.getItem('token');
    formData.append('_method', 'PUT');
    const response = await axios.post(`/players/${id}`, formData, {
      headers: {
        Authorization: 'Bearer ' + token,
        'Content-Type': 'multipart/form-data'
      }
    });
    return response.data;
  },

  delete: async (id) => {
    const token = localStorage.getItem('token');
    const response = await axios.delete(`/players/${id}`, {
      headers: { Authorization: 'Bearer ' + token }
    });
    return response.data;
  },
};

export default playerService;
