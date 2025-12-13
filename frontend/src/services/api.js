import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor
api.interceptors.response.use(
  (response) => {
    console.log('API Response:', response.data);
    // If response has data property, extract it
    if (response.data && response.data.data !== undefined) {
      return {
        ...response.data,
        data: response.data.data
      };
    }
    return response.data;
  },
  (error) => {
    console.error('API Error:', error.response?.data || error.message);
    return Promise.reject(error.response?.data || { 
      message: 'Network error. Please check your connection.' 
    });
  }
);

// Auth functions
export const register = async (userData) => {
  try {
    const response = await api.post('/auth/register', userData);
    console.log('Register response:', response);
    
    // Transform response
    if (response.success && response.data) {
      return {
        success: true,
        message: response.message,
        token: response.data.token,
        user: {
          id: response.data._id,
          name: response.data.name,
          email: response.data.email
        }
      };
    }
    return response;
  } catch (error) {
    console.error('Register error:', error);
    throw error;
  }
};

export const login = async (credentials) => {
  try {
    const response = await api.post('/auth/login', credentials);
    console.log('Login response:', response);
    
    // Transform response
    if (response.success && response.data) {
      return {
        success: true,
        message: response.message,
        token: response.data.token,
        user: {
          id: response.data._id,
          name: response.data.name,
          email: response.data.email
        }
      };
    }
    return response;
  } catch (error) {
    console.error('Login error:', error);
    throw error;
  }
};

export const getCurrentUser = () => {
  try {
    const userStr = localStorage.getItem('user');
    if (!userStr || userStr === 'undefined' || userStr === 'null') {
      return null;
    }
    return JSON.parse(userStr);
  } catch (error) {
    console.error('Error getting current user:', error);
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    return null;
  }
};

export const logout = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  window.location.href = '/login';
};

// Task functions
export const getAllTasks = () => api.get('/tasks');
export const getTask = (id) => api.get(`/tasks/${id}`);
export const createTask = (taskData) => api.post('/tasks', taskData);
export const updateTask = (id, taskData) => api.put(`/tasks/${id}`, taskData);
export const deleteTask = (id) => api.delete(`/tasks/${id}`);