import React, { useState, useEffect, useCallback } from 'react';
import reportService from '../services/reportService';
import CategoryPieChart from '../components/charts/CategoryPieChart';
import MonthlyBarChart from '../components/charts/MonthlyBarChart';
import LoadingSpinner from '../components/common/LoadingSpinner';
import '../styles/reports.css';

const getIndianDate = (date = new Date()) => {
  return date.toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
};

const Reports = () => {
  const now = new Date();
  const twoMonthsAgo = new Date(now);
  twoMonthsAgo.setMonth(twoMonthsAgo.getMonth() - 2);
  
  const [dateRange, setDateRange] = useState({
    startDate: getIndianDate(twoMonthsAgo),
    endDate: getIndianDate(now)
  });
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({ category: null, incomeExpense: null });

  const fetchReports = useCallback(async () => {
    try {
      setLoading(true);
      const [category, incomeExpense] = await Promise.all([
        reportService.getCategoryBreakdown(dateRange.startDate, dateRange.endDate),
        reportService.getIncomeVsExpenses(dateRange.startDate, dateRange.endDate)
      ]);
      setData({ category: category.data, incomeExpense: incomeExpense.data });
    } catch (err) {
      console.error('Failed to fetch reports:', err);
    } finally {
      setLoading(false);
    }
  }, [dateRange]);

  useEffect(() => { fetchReports(); }, [fetchReports]);

  const formatCurrency = (amount) => 
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(amount || 0);

  const handleExportCSV = async () => {
    try {
      const res = await reportService.exportCSV(dateRange.startDate, dateRange.endDate);
      const blob = new Blob([res.data], { type: 'text/csv' });
      const link = document.createElement('a');
      link.href = window.URL.createObjectURL(blob);
      link.download = `transactions_${dateRange.startDate}_to_${dateRange.endDate}.csv`;
      link.click();
    } catch (err) {
      alert('Failed to export transactions');
    }
  };

  if (loading) return <LoadingSpinner />;

  const summary = data.incomeExpense?.summary;

  return (
    <div className="reports-page">
      {/* Header */}
      <div className="report-header">
        <h1 className="page-title">Reports</h1>
        <div className="report-filters">
          <input type="date" className="form-input" value={dateRange.startDate}
            onChange={(e) => setDateRange(prev => ({ ...prev, startDate: e.target.value }))} />
          <input type="date" className="form-input" value={dateRange.endDate}
            onChange={(e) => setDateRange(prev => ({ ...prev, endDate: e.target.value }))} />
          <button className="btn btn-primary" onClick={handleExportCSV}>📥 Export CSV</button>
        </div>
      </div>

      {/* Summary Cards */}
      {summary && (
        <div className="report-summary">
          <div className="summary-stat-card income">
            <div className="stat-icon">₹</div>
            <div className="stat-content">
              <div className="stat-label">Total Income</div>
              <div className="stat-value">{formatCurrency(summary.totalIncome)}</div>
            </div>
          </div>
          <div className="summary-stat-card expense">
            <div className="stat-icon">🧾</div>
            <div className="stat-content">
              <div className="stat-label">Total Expenses</div>
              <div className="stat-value">{formatCurrency(summary.totalExpenses)}</div>
            </div>
          </div>
          <div className="summary-stat-card net">
            <div className="stat-icon">📊</div>
            <div className="stat-content">
              <div className="stat-label">Net Savings</div>
              <div className="stat-value">{formatCurrency(summary.netSavings)}</div>
            </div>
          </div>
        </div>
      )}

      {/* Charts Grid */}
      <div className="charts-grid">
        <div className="card">
          <div className="card-title">Spending by Category</div>
          <div style={{ height: '340px' }}>
            <CategoryPieChart data={data.category?.breakdown || []} />
          </div>
        </div>
        <div className="card">
          <div className="card-title">Income vs Expenses</div>
          <div style={{ height: '340px' }}>
            <MonthlyBarChart data={data.incomeExpense?.monthlyData || []} />
          </div>
        </div>
      </div>

      {/* Category Table */}
      {data.category?.breakdown?.length > 0 && (
        <div className="card">
          <div className="card-title">Category Breakdown</div>
          <div className="data-table">
            <table>
              <thead>
                <tr>
                  <th>Category</th>
                  <th>Amount</th>
                  <th>Percentage</th>
                  <th>Transactions</th>
                </tr>
              </thead>
              <tbody>
                {data.category.breakdown.map((cat, i) => (
                  <tr key={i}>
                    <td>
                      <span className="category-dot" style={{ backgroundColor: cat.color }} />
                      {cat.category}
                    </td>
                    <td>{formatCurrency(cat.amount)}</td>
                    <td>{cat.percentage?.toFixed(1)}%</td>
                    <td>{cat.count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default Reports;
