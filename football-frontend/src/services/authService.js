import axios from '../api/axios';

const authService = {
  login: async (credentials) => {
    const response = await axios.post('/login', {
      email: credentials.email,
      password: credentials.password,
    });
    return response.data;
  },

  register: async (userData) => {
    const response = await axios.post('/register', userData);
    return response.data;
  },

  logout: async () => {
    try {
      await axios.post('/logout');
    } catch (e) {}
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },
};

export default authService;
