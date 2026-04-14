import axios from 'axios';

const instance = axios.create({
  baseURL: 'http://localhost:8000/api',
});

instance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    console.log('Axios interceptor - Token:', token); // Debug
    console.log('Axios interceptor - Request URL:', config.url); // Debug
    if (token) {
      config.headers['Authorization'] = 'Bearer ' + token;
      config.headers['Accept'] = 'application/json';
    }
    console.log('Axios interceptor - Headers:', config.headers); // Debug
    return config;
  },
  (error) => Promise.reject(error)
);

instance.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    console.error('Axios error interceptor:', error); // Debug
    console.error('Error response:', error.response); // Debug
    return Promise.reject(error);
  }
);

export default instance;
