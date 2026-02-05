import api from './api';

const reportService = {
  getCategoryBreakdown: async (startDate, endDate) => {
    const response = await api.get('/reports/category-breakdown', {
      params: { startDate, endDate }
    });
    return response.data;
  },

  getIncomeVsExpenses: async (startDate, endDate) => {
    const response = await api.get('/reports/income-vs-expenses', {
      params: { startDate, endDate }
    });
    return response.data;
  },

  exportCSV: async (startDate, endDate) => {
    const response = await api.get('/reports/export', { 
      params: { startDate, endDate },
      responseType: 'blob'
    });
    return response;
  }
};

export default reportService;
