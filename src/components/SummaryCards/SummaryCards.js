import React from 'react';
import './SummaryCards.css';

const SummaryCards = ({ stats }) => {
  const { totalScripts, processedScripts, notProcessedScripts } = stats;

  return (
    <div className="summary-cards">
      <div className="summary-card">
        <div className="card-number">{totalScripts}</div>
        <div className="card-label">Total Scripts</div>
      </div>
      
      <div className="summary-card processed">
        <div className="card-number">{processedScripts}</div>
        <div className="card-label">Processed Scripts</div>
      </div>
      
      <div className="summary-card not-processed">
        <div className="card-number">{notProcessedScripts}</div>
        <div className="card-label">Not Processed Scripts</div>
      </div>
    </div>
  );
};

export default SummaryCards;
