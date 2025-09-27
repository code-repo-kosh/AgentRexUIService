import React, { useState, useEffect } from 'react';
import AgentsView from './components/AgentsView';
import ScriptsView from './components/ScriptsView';
import StatusView from './components/StatusView';
import './App.css';

function App() {
  const [activeTab, setActiveTab] = useState('agents');
  const [agents, setAgents] = useState([]);
  const [scripts, setScripts] = useState([]);
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [autoRefresh, setAutoRefresh] = useState(true);

  useEffect(() => {
    fetchData();
    
    // Set up auto-refresh interval
    let interval;
    if (autoRefresh) {
      interval = setInterval(fetchData, 2000); // Refresh every 2 seconds
    }
    
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [autoRefresh]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [agentsResponse, scriptsResponse, statusResponse] = await Promise.all([
        fetch('http://localhost:5000/api/agents'),
        fetch('http://localhost:5000/api/scripts'),
        fetch('http://localhost:5000/api/status')
      ]);
      
      const agentsData = await agentsResponse.json();
      const scriptsData = await scriptsResponse.json();
      const statusData = await statusResponse.json();
      
      setAgents(agentsData);
      setScripts(scriptsData);
      setStatus(statusData);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleControlAction = async (agentLocation, action) => {
    try {
      const response = await fetch(`http://localhost:5000/api/agents/${agentLocation}/${action}`, {
        method: 'POST'
      });
      
      const result = await response.json();
      
      if (result.success) {
        console.log(`Action ${action} successful:`, result.message);
      } else {
        console.error(`Action ${action} failed:`, result.message);
      }
      
      // Refresh data after action
      setTimeout(fetchData, 500);
    } catch (error) {
      console.error('Error performing action:', error);
    }
  };

  if (loading && !status) {
    return (
      <div className="app loading">
        <div className="loading-spinner">Loading...</div>
      </div>
    );
  }

  return (
    <div className="app">
      <div className="header">
        <h1>AgentRex Control Panel</h1>
        <div className="header-controls">
          <label className="auto-refresh">
            <input
              type="checkbox"
              checked={autoRefresh}
              onChange={(e) => setAutoRefresh(e.target.checked)}
            />
            Auto Refresh
          </label>
          {status && (
            <div className={`status-indicator ${status.status}`}>
              {status.status.toUpperCase()}
            </div>
          )}
        </div>
      </div>

      <div className="tab-container">
        <button
          className={`tab ${activeTab === 'agents' ? 'active' : ''}`}
          onClick={() => setActiveTab('agents')}
        >
          Agents {agents.length > 0 && `(${agents.length})`}
        </button>
        <button
          className={`tab ${activeTab === 'scripts' ? 'active' : ''}`}
          onClick={() => setActiveTab('scripts')}
        >
          Scripts {scripts.length > 0 && `(${scripts.length})`}
        </button>
        <button
          className={`tab ${activeTab === 'status' ? 'active' : ''}`}
          onClick={() => setActiveTab('status')}
        >
          Status
          {status && status.status === 'running' && (
            <span className="processing-badge">●</span>
          )}
        </button>
      </div>

      <div className="tab-content">
        {activeTab === 'agents' && (
          <AgentsView 
            agents={agents} 
            onControlAction={handleControlAction}
            status={status}
          />
        )}
        {activeTab === 'scripts' && (
          <ScriptsView 
            scripts={scripts}
            status={status}
          />
        )}
        {activeTab === 'status' && (
          <StatusView 
            status={status}
            onRefresh={fetchData}
          />
        )}
      </div>
    </div>
  );
}

export default App;