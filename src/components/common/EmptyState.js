import React from 'react';

const EmptyState = ({ icon = '📭', title, message, action }) => {
  return (
    <div className="empty-state">
      <div className="empty-state-icon">{icon}</div>
      <h3 className="empty-state-title">{title}</h3>
      <p>{message}</p>
      {action && (
        <div className="mt-md">
          {action}
        </div>
      )}
    </div>
  );
};

export default EmptyState;
