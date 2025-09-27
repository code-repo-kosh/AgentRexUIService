import React, { useState, useEffect } from 'react';
import '../StatusView.css';

const StatusView = ({ status, onRefresh }) => {
  const [logs, setLogs] = useState([]);
  const [autoScroll, setAutoScroll] = useState(true);

  useEffect(() => {
    if (status && status.logs) {
      setLogs(status.logs);
      
      // Auto-scroll to bottom if enabled
      if (autoScroll) {
        setTimeout(() => {
          const logsContainer = document.querySelector('.logs-container');
          if (logsContainer) {
            logsContainer.scrollTop = logsContainer.scrollHeight;
          }
        }, 100);
      }
    }
  }, [status, autoScroll]);

  if (!status) {
    return (
      <div className="status-view">
        <div className="loading">Loading status...</div>
      </div>
    );
  }

  const getStatusColor = (statusType) => {
    switch (statusType) {
      case 'running': return '#2196F3';
      case 'completed': return '#4CAF50';
      case 'error': return '#F44336';
      case 'idle': return '#9E9E9E';
      default: return '#9E9E9E';
    }
  };

  const getLogLevelColor = (level) => {
    switch (level) {
      case 'error': return '#F44336';
      case 'warning': return '#FF9800';
      case 'info': return '#2196F3';
      default: return '#666';
    }
  };

  const formatTime = (isoString) => {
    if (!isoString) return 'N/A';
    return new Date(isoString).toLocaleString();
  };

  const calculateDuration = () => {
    if (!status.start_time) return 'N/A';
    
    const start = new Date(status.start_time);
    const end = status.end_time ? new Date(status.end_time) : new Date();
    const duration = Math.floor((end - start) / 1000);
    
    const hours = Math.floor(duration / 3600);
    const minutes = Math.floor((duration % 3600) / 60);
    const seconds = duration % 60;
    
    if (hours > 0) {
      return `${hours}h ${minutes}m ${seconds}s`;
    } else if (minutes > 0) {
      return `${minutes}m ${seconds}s`;
    } else {
      return `${seconds}s`;
    }
  };

  const getProgressPercentage = () => {
    if (status.total === 0) return 0;
    return Math.round(((status.success + status.failed) / status.total) * 100);
  };

  return (
    <div className="status-view">
      <div className="status-header">
        <h2>Processing Status</h2>
        <button className="refresh-btn" onClick={onRefresh}>
          Refresh
        </button>
      </div>

      <div className="status-cards">
        <div className="status-card">
          <div className="status-card-header">
            <h3>Current Status</h3>
            <div 
              className="status-dot"
              style={{ backgroundColor: getStatusColor(status.status) }}
            ></div>
          </div>
          <div className="status-value">{status.status.toUpperCase()}</div>
          {status.status === 'running' && (
            <div className="processing-info">
              Processing row {status.current_row} of {status.total}
            </div>
          )}
        </div>

        <div className="status-card">
          <h3>Progress</h3>
          <div className="progress-info">
            <div className="progress-bar">
              <div 
                className="progress-fill"
                style={{ width: `${getProgressPercentage()}%` }}
              ></div>
            </div>
            <div className="progress-text">
              {getProgressPercentage()}% ({status.success + status.failed}/{status.total})
            </div>
          </div>
        </div>

        <div className="status-card">
          <h3>Results</h3>
          <div className="results-grid">
            <div className="result-item">
              <span className="result-label">Total:</span>
              <span className="result-value">{status.total}</span>
            </div>
            <div className="result-item success">
              <span className="result-label">Success:</span>
              <span className="result-value">{status.success}</span>
            </div>
            <div className="result-item failed">
              <span className="result-label">Failed:</span>
              <span className="result-value">{status.failed}</span>
            </div>
          </div>
        </div>

        <div className="status-card">
          <h3>Timing</h3>
          <div className="timing-info">
            <div className="timing-item">
              <span className="timing-label">Started:</span>
              <span className="timing-value">{formatTime(status.start_time)}</span>
            </div>
            <div className="timing-item">
              <span className="timing-label">Ended:</span>
              <span className="timing-value">{formatTime(status.end_time)}</span>
            </div>
            <div className="timing-item">
              <span className="timing-label">Duration:</span>
              <span className="timing-value">{calculateDuration()}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="logs-section">
        <div className="logs-header">
          <h3>Processing Logs ({logs.length})</h3>
          <label className="auto-scroll-checkbox">
            <input
              type="checkbox"
              checked={autoScroll}
              onChange={(e) => setAutoScroll(e.target.checked)}
            />
            Auto-scroll
          </label>
        </div>
        
        <div className="logs-container">
          {logs.length === 0 ? (
            <div className="no-logs">No logs available</div>
          ) : (
            logs.map((log, index) => (
              <div key={index} className={`log-entry ${log.level}`}>
                <span className="log-timestamp">
                  {new Date(log.timestamp).toLocaleTimeString()}
                </span>
                <span 
                  className="log-level"
                  style={{ color: getLogLevelColor(log.level) }}
                >
                  {log.level.toUpperCase()}
                </span>
                <span className="log-message">{log.message}</span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default StatusView;