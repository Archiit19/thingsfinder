import React from 'react';
import './Loading.css';

const Loading = ({ text = 'Loading...' }) => {
  return (
    <div className="loading-wrapper">
      <div className="loading-spinner">
        <div className="spinner-ring"></div>
        <div className="spinner-ring"></div>
        <div className="spinner-ring"></div>
        <div className="spinner-icon">🔍</div>
      </div>
      <p className="loading-text">{text}</p>
    </div>
  );
};

export default Loading;
