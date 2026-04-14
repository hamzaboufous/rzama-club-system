import api from '../api/axios';

const userService = {
  getAll: () => api.get('/admin/users'),
  delete: (id) => api.delete(`/admin/users/${id}`),
};

export default userService;
