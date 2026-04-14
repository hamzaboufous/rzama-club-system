import api from '../api/axios';

const academyService = {
  getInfo: async () => {
    const response = await api.get('/academy');
    return response.data;
  },

  registerChild: async (formData) => {
    const token = localStorage.getItem('token');
    const response = await api.post('/academy/register', formData, {
      headers: {
        'Authorization': 'Bearer ' + token,
        'Content-Type': 'multipart/form-data'
      }
    });
    return response.data;
  },

  myRegistrations: async () => {
    const response = await api.get('/academy/my-registrations');
    return response.data;
  },

  allRegistrations: async () => {
    const response = await api.get('/admin/academy/registrations');
    return response.data;
  },

  accept: async (id) => {
    const response = await api.post(`/admin/academy/registrations/${id}/accept`);
    return response.data;
  },

  refuse: async (id, reason) => {
    const response = await api.post(`/admin/academy/registrations/${id}/refuse`, { reason });
    return response.data;
  },

  delete: async (id) => {
    const response = await api.delete(`/admin/academy/registrations/${id}`);
    return response.data;
  }
};

export default academyService;
