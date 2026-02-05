import React from 'react';
import '../../styles/modal.css';

const ConfirmDialog = ({ isOpen, onClose, onConfirm, title, message, confirmText = 'Confirm', type = 'danger' }) => {
  if (!isOpen) return null;

  const icons = {
    danger: '⚠️',
    warning: '❓',
    info: 'ℹ️'
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '400px' }}>
        <div className="modal-body">
          <div className="confirm-dialog">
            <div className="confirm-icon">{icons[type]}</div>
            <h3 className="confirm-title">{title}</h3>
            <p className="confirm-message">{message}</p>
            <div className="confirm-actions">
              <button className="btn btn-secondary" onClick={onClose}>
                Cancel
              </button>
              <button 
                className={`btn ${type === 'danger' ? 'btn-danger' : 'btn-primary'}`}
                onClick={() => {
                  onConfirm();
                  onClose();
                }}
              >
                {confirmText}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConfirmDialog;
