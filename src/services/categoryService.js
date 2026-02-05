import api from './api';

const categoryService = {
  getAll: async (type = null) => {
    const params = type ? { type } : {};
    const response = await api.get('/categories', { params });
    return response.data;
  }
};

export default categoryService;
