import React, { useState, useEffect } from 'react';
import dashboardService from '../services/dashboardService';
import transactionService from '../services/transactionService';
import SpendingChart from '../components/charts/SpendingChart';
import CategoryPieChart from '../components/charts/CategoryPieChart';
import MonthlyBarChart from '../components/charts/MonthlyBarChart';
import LoadingSpinner from '../components/common/LoadingSpinner';
import '../styles/dashboard.css';

const Dashboard = () => {
  const [loading, setLoading] = useState(true);
  const [overview, setOverview] = useState(null);
  const [categoryData, setCategoryData] = useState([]);
  const [spendingTrend, setSpendingTrend] = useState([]);
  const [monthlyComparison, setMonthlyComparison] = useState([]);
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const now = new Date();
      const month = now.getMonth() + 1;
      const year = now.getFullYear();

      const [
        overviewRes,
        categoryRes,
        trendRes,
        monthlyRes,
        recentRes
      ] = await Promise.all([
        dashboardService.getOverview(),
        dashboardService.getCategoryBreakdown(month, year),
        dashboardService.getSpendingTrend(30),
        dashboardService.getMonthlyComparison(6),
        transactionService.getRecent(5)
      ]);

      setOverview(overviewRes.data);
      setCategoryData(categoryRes.data);
      setSpendingTrend(trendRes.data);
      setMonthlyComparison(monthlyRes.data);
      setRecentTransactions(recentRes.data);
    } catch (err) {
      setError('Failed to load dashboard data');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(amount || 0);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric'
    });
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  if (error) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">❌</div>
        <h3 className="empty-state-title">{error}</h3>
        <button className="btn btn-primary" onClick={fetchDashboardData}>
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="dashboard">
      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-header">
            <div className="stat-icon income">₹</div>
            {overview?.comparison?.incomeChange !== 0 && (
              <div className={`stat-trend ${overview?.comparison?.incomeChange >= 0 ? 'up' : 'down'}`}>
                {overview?.comparison?.incomeChange >= 0 ? '↑' : '↓'}
                {Math.abs(overview?.comparison?.incomeChange || 0).toFixed(1)}%
              </div>
            )}
          </div>
          <div className="stat-label">Monthly Income</div>
          <div className="stat-value income">
            {formatCurrency(overview?.currentMonth?.income)}
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-header">
            <div className="stat-icon expense">💳</div>
            {overview?.comparison?.expenseChange !== 0 && (
              <div className={`stat-trend ${overview?.comparison?.expenseChange <= 0 ? 'up' : 'down'}`}>
                {overview?.comparison?.expenseChange <= 0 ? '↓' : '↑'}
                {Math.abs(overview?.comparison?.expenseChange || 0).toFixed(1)}%
              </div>
            )}
          </div>
          <div className="stat-label">Monthly Expenses</div>
          <div className="stat-value expense">
            {formatCurrency(overview?.currentMonth?.expenses)}
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-header">
            <div className="stat-icon balance">�</div>
          </div>
          <div className="stat-label">Current Balance</div>
          <div className="stat-value">
            {formatCurrency(overview?.allTime?.currentBalance)}
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-header">
            <div className="stat-icon savings">🎯</div>
          </div>
          <div className="stat-label">Monthly Savings</div>
          <div className="stat-value" style={{ 
            color: overview?.currentMonth?.balance >= 0 ? 'var(--color-success)' : 'var(--color-danger)' 
          }}>
            {formatCurrency(overview?.currentMonth?.balance)}
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="charts-grid">
        <div className="chart-card">
          <div className="chart-header">
            <h3 className="chart-title">Spending Trend (Last 30 Days)</h3>
          </div>
          <div className="chart-container">
            {spendingTrend.length > 0 ? (
              <SpendingChart data={spendingTrend} />
            ) : (
              <div className="flex-center" style={{ height: '100%', color: 'var(--text-muted)' }}>
                No data available
              </div>
            )}
          </div>
        </div>

        <div className="chart-card">
          <div className="chart-header">
            <h3 className="chart-title">Expenses by Category</h3>
          </div>
          <div className="chart-container">
            {categoryData.length > 0 ? (
              <CategoryPieChart data={categoryData} />
            ) : (
              <div className="flex-center" style={{ height: '100%', color: 'var(--text-muted)' }}>
                No expenses this month
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Monthly Comparison */}
      <div className="chart-card chart-card-full">
        <div className="chart-header">
          <h3 className="chart-title">Monthly Comparison (Last 6 Months)</h3>
        </div>
        <div className="chart-container" style={{ height: '350px' }}>
          {monthlyComparison.length > 0 ? (
            <MonthlyBarChart data={monthlyComparison} />
          ) : (
            <div className="flex-center" style={{ height: '100%', color: 'var(--text-muted)' }}>
              No data available
            </div>
          )}
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="card recent-transactions">
        <div className="card-header">
          <h3 className="card-title">Recent Transactions</h3>
          <a href="/transactions" className="btn btn-ghost btn-sm">View All →</a>
        </div>
        {recentTransactions.length > 0 ? (
          <div className="transaction-list">
            {recentTransactions.map((transaction) => (
              <div key={transaction._id} className="transaction-item">
                <div className={`transaction-icon ${transaction.type}`}>
                  {transaction.type === 'income' ? '↓' : '↑'}
                </div>
                <div className="transaction-info">
                  <div className="transaction-category">{transaction.category}</div>
                  <div className="transaction-date">{formatDate(transaction.date)}</div>
                </div>
                <div className={`transaction-amount ${transaction.type}`}>
                  {transaction.type === 'income' ? '+' : '-'}
                  {formatCurrency(transaction.amount)}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <p>No transactions yet. Start tracking your finances!</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
