import api from './api';

const dashboardService = {
  // Get overview stats
  getOverview: async () => {
    const response = await api.get('/dashboard/overview');
    return response.data;
  },

  // Get category breakdown
  getCategoryBreakdown: async (month, year) => {
    const response = await api.get(`/dashboard/categories/${month}/${year}`);
    return response.data;
  },

  // Get spending trend
  getSpendingTrend: async (days = 30) => {
    const response = await api.get('/dashboard/spending-trend', { params: { days } });
    return response.data;
  },

  // Get monthly comparison
  getMonthlyComparison: async (months = 6) => {
    const response = await api.get('/dashboard/monthly-comparison', { params: { months } });
    return response.data;
  }
};

export default dashboardService;
