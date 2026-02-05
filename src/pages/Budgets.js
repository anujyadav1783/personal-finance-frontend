import React, { useState, useEffect, useCallback } from 'react';
import budgetService from '../services/budgetService';
import categoryService from '../services/categoryService';
import Modal from '../components/common/Modal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';
import '../styles/budgets.css';

const Budgets = () => {
  const [budgets, setBudgets] = useState([]);
  const [summary, setSummary] = useState(null);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [modalOpen, setModalOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState({ open: false, id: null });
  const [formData, setFormData] = useState({
    category: '',
    amount: '',
    alertThreshold: 80
  });
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const month = currentDate.getMonth() + 1;
  const year = currentDate.getFullYear();

  const fetchBudgets = useCallback(async () => {
    try {
      setLoading(true);
      const [budgetsRes, summaryRes] = await Promise.all([
        budgetService.getAll({ month, year }),
        budgetService.getMonthlySummary(month, year)
      ]);
      setBudgets(budgetsRes.data);
      setSummary(summaryRes.data);
    } catch (err) {
      console.error('Failed to fetch budgets:', err);
    } finally {
      setLoading(false);
    }
  }, [month, year]);

  const fetchCategories = async () => {
    try {
      const response = await categoryService.getAll('expense');
      setCategories(response.data.map(cat => cat.name));
    } catch (err) {
      console.error('Failed to fetch categories:', err);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    fetchBudgets();
  }, [fetchBudgets]);

  const navigateMonth = (direction) => {
    const newDate = new Date(currentDate);
    newDate.setMonth(newDate.getMonth() + direction);
    setCurrentDate(newDate);
  };

  const formatMonth = (date) => {
    return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(amount || 0);
  };

  const openAddModal = () => {
    setEditingBudget(null);
    setFormData({
      category: '',
      amount: '',
      alertThreshold: 80
    });
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (budget) => {
    setEditingBudget(budget);
    setFormData({
      category: budget.category,
      amount: budget.amount.toString(),
      alertThreshold: budget.alertThreshold
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    setFormError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.amount || (!editingBudget && !formData.category)) {
      setFormError('Please fill in all required fields');
      return;
    }

    setSubmitting(true);
    try {
      if (editingBudget) {
        await budgetService.update(editingBudget._id, {
          amount: parseFloat(formData.amount),
          alertThreshold: parseInt(formData.alertThreshold)
        });
      } else {
        await budgetService.create({
          category: formData.category,
          amount: parseFloat(formData.amount),
          month,
          year,
          alertThreshold: parseInt(formData.alertThreshold)
        });
      }

      setModalOpen(false);
      fetchBudgets();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to save budget');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    try {
      await budgetService.delete(deleteConfirm.id);
      fetchBudgets();
    } catch (err) {
      console.error('Failed to delete budget:', err);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'exceeded': return '⚠️';
      case 'warning': return '⏰';
      default: return '✅';
    }
  };

  const getProgressWidth = (spent, amount) => {
    const percent = (spent / amount) * 100;
    return Math.min(100, percent);
  };

  const getAvailableCategories = () => {
    const budgetedCategories = budgets.map(b => b.category);
    return categories.filter(cat => !budgetedCategories.includes(cat));
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="budgets-page">
      {/* Header */}
      <div className="budget-header">
        <div className="budget-month-selector">
          <button className="month-nav-btn" onClick={() => navigateMonth(-1)}>
            ←
          </button>
          <span className="current-month">{formatMonth(currentDate)}</span>
          <button className="month-nav-btn" onClick={() => navigateMonth(1)}>
            →
          </button>
        </div>
        <button className="btn btn-primary" onClick={openAddModal}>
          + Add Budget
        </button>
      </div>

      {/* Summary Cards */}
      {summary && (
        <div className="budget-summary">
          <div className="summary-card">
            <div className="summary-label">Total Budgeted</div>
            <div className="summary-value budgeted">
              {formatCurrency(summary.summary?.totalBudget)}
            </div>
          </div>
          <div className="summary-card">
            <div className="summary-label">Total Spent</div>
            <div className="summary-value spent">
              {formatCurrency(summary.summary?.totalSpent)}
            </div>
          </div>
          <div className="summary-card">
            <div className="summary-label">Remaining</div>
            <div className="summary-value remaining">
              {formatCurrency(summary.summary?.totalRemaining)}
            </div>
          </div>
        </div>
      )}

      {/* Alerts */}
      {summary?.alerts && (summary.alerts.warnings > 0 || summary.alerts.exceeded > 0) && (
        <div className="card mb-lg">
          <h3 className="card-title mb-md">⚠️ Budget Alerts</h3>
          <div className="insights-grid">
            {summary.alerts.exceeded > 0 && (
              <div className="insight-card danger">
                <div className="insight-icon">🚨</div>
                <div className="insight-content">
                  <div className="insight-title">Budget Exceeded</div>
                  <div className="insight-message">
                    {summary.alerts.exceededCategories.join(', ')}
                  </div>
                </div>
              </div>
            )}
            {summary.alerts.warnings > 0 && (
              <div className="insight-card warning">
                <div className="insight-icon">⏰</div>
                <div className="insight-content">
                  <div className="insight-title">Approaching Limit</div>
                  <div className="insight-message">
                    {summary.alerts.warningCategories.join(', ')}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Budget List */}
      {budgets.length === 0 ? (
        <div className="card">
          <EmptyState
            icon="🎯"
            title="No budgets for this month"
            message="Create budgets to track your spending by category."
            action={
              <button className="btn btn-primary" onClick={openAddModal}>
                Create Budget
              </button>
            }
          />
        </div>
      ) : (
        <div className="budget-list">
          {budgets.map((budget) => (
            <div key={budget._id} className="budget-card">
              <div className="budget-card-header">
                <h3 className="budget-category">{budget.category}</h3>
                <div className={`budget-status ${budget.alertStatus}`}>
                  {getStatusIcon(budget.alertStatus)}
                  {budget.alertStatus === 'exceeded' && ' Exceeded'}
                  {budget.alertStatus === 'warning' && ' Warning'}
                  {budget.alertStatus === 'ok' && ' On Track'}
                </div>
              </div>

              <div className="budget-progress">
                <div className="progress-bar">
                  <div
                    className={`progress-fill ${budget.alertStatus}`}
                    style={{ width: `${getProgressWidth(budget.spent, budget.amount)}%` }}
                  />
                </div>
                <div className="progress-text">
                  <span>{formatCurrency(budget.spent)} spent</span>
                  <span>{((budget.spent / budget.amount) * 100).toFixed(0)}%</span>
                </div>
              </div>

              <div className="budget-amounts">
                <div className="budget-amount-item">
                  <div className="budget-amount-label">Budgeted</div>
                  <div className="budget-amount-value">{formatCurrency(budget.amount)}</div>
                </div>
                <div className="budget-amount-item">
                  <div className="budget-amount-label">Remaining</div>
                  <div className="budget-amount-value" style={{ 
                    color: budget.remaining > 0 ? 'var(--color-success)' : 'var(--color-danger)'
                  }}>
                    {formatCurrency(budget.remaining)}
                  </div>
                </div>
              </div>

              <div className="budget-card-actions">
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={() => openEditModal(budget)}
                >
                  Edit
                </button>
                <button
                  className="btn btn-ghost btn-sm"
                  onClick={() => setDeleteConfirm({ open: true, id: budget._id })}
                  style={{ color: 'var(--color-danger)' }}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add/Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingBudget ? 'Edit Budget' : 'Add Budget'}
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button
              className="btn btn-primary"
              onClick={handleSubmit}
              disabled={submitting}
            >
              {submitting ? 'Saving...' : (editingBudget ? 'Update' : 'Create')}
            </button>
          </>
        }
      >
        <form onSubmit={handleSubmit}>
          {formError && <div className="auth-error">{formError}</div>}

          {!editingBudget && (
            <div className="form-group">
              <label className="form-label">Category *</label>
              <select
                name="category"
                className="form-input"
                value={formData.category}
                onChange={handleFormChange}
                required
              >
                <option value="">Select category</option>
                {getAvailableCategories().map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
          )}

          {editingBudget && (
            <div className="form-group">
              <label className="form-label">Category</label>
              <input
                type="text"
                className="form-input"
                value={formData.category}
                disabled
              />
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Budget Amount *</label>
            <input
              type="number"
              name="amount"
              className="form-input"
              placeholder="0.00"
              step="1"
              min="1"
              value={formData.amount}
              onChange={handleFormChange}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">
              Alert Threshold (%)
              <span className="text-muted" style={{ fontWeight: 'normal', marginLeft: '8px' }}>
                Notify when usage exceeds this percentage
              </span>
            </label>
            <input
              type="number"
              name="alertThreshold"
              className="form-input"
              min="50"
              max="100"
              value={formData.alertThreshold}
              onChange={handleFormChange}
            />
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={deleteConfirm.open}
        onClose={() => setDeleteConfirm({ open: false, id: null })}
        onConfirm={handleDelete}
        title="Delete Budget"
        message="Are you sure you want to delete this budget? This action cannot be undone."
        confirmText="Delete"
        type="danger"
      />
    </div>
  );
};

export default Budgets;
