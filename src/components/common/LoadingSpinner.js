import React from 'react';

const LoadingSpinner = ({ size = 'default', fullScreen = false }) => {
  const spinnerClass = size === 'small' ? 'spinner spinner-sm' : 'spinner';

  if (fullScreen) {
    return (
      <div className="flex-center" style={{ height: '100vh' }}>
        <div className={spinnerClass}></div>
      </div>
    );
  }

  return (
    <div className="flex-center" style={{ padding: '40px' }}>
      <div className={spinnerClass}></div>
    </div>
  );
};

export default LoadingSpinner;
