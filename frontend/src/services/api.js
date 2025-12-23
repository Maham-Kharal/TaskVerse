import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request interceptor - GOOD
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

// Response interceptor - FIXED
api.interceptors.response.use(
  (response) => {
    // Don't transform the response - just return the axios response object
    // Your controllers might return data differently
    return response;
  },
  (error) => {
    console.error('API Error:', error.response?.data || error.message);
    
    // Handle 401 Unauthorized
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    
    return Promise.reject(error.response?.data || { 
      message: 'Network error. Please check your connection.' 
    });
  }
);

// ==================== AUTH API ====================
export const register = async (userData) => {
  try {
    const response = await api.post('/auth/register', userData);
    return response.data; // Just return the data from backend
  } catch (error) {
    console.error('Register error:', error);
    throw error;
  }
};

export const login = async (credentials) => {
  try {
    const response = await api.post('/auth/login', credentials);
    
    // Save token if it exists in response
    if (response.data.token) {
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
    }
    
    return response.data;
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

// ==================== TASK API (UPDATED FOR 5 PAGES) ====================
export const getAllTasks = () => api.get('/tasks');
export const getTask = (id) => api.get(`/tasks/${id}`);
export const createTask = (taskData) => api.post('/tasks', taskData);
export const updateTask = (id, taskData) => api.put(`/tasks/${id}`, taskData);
export const deleteTask = (id) => api.delete(`/tasks/${id}`);

// NEW: Category-specific task functions
export const getTasksByCategory = (category) => api.get(`/tasks/category/${category}`);
export const getCategoryStats = () => api.get('/tasks/stats/categories');

// ==================== TIMER API ====================
export const createTimerSession = (sessionData) => api.post('/timer', sessionData);
export const getTimerSessions = (params = {}) => {
  return api.get('/timer', { params });
};
export const getTimerStats = () => api.get('/timer/stats');

// ==================== TOOLS API (FOR 5 PAGES) ====================
export const createTool = (toolData) => api.post('/tools', toolData);
export const getToolsByPage = (pageType) => api.get(`/tools/page/${pageType}`);
export const getToolsByType = (pageType, toolType) => api.get(`/tools/${pageType}/${toolType}`);
export const updateTool = (id, toolData) => api.put(`/tools/${id}`, toolData);
export const deleteTool = (id) => api.delete(`/tools/${id}`);

export default api;