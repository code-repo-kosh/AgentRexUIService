import React, { useState } from 'react';
import { Play, Pause, Square, MoreHorizontal } from 'lucide-react';

const AgentsView = ({ agents, onControlAction }) => {
  const [selectedRows, setSelectedRows] = useState([]);

  const toggleRowSelection = (agentLocation) => {
    setSelectedRows(prev => 
      prev.includes(agentLocation) 
        ? prev.filter(loc => loc !== agentLocation)
        : [...prev, agentLocation]
    );
  };

  const getStatusColor = (status) => {
    switch (status.toLowerCase()) {
      case 'running':
        return '#22c55e'; // green
      case 'processing entries':
        return '#3b82f6'; // blue
      default:
        return '#6b7280'; // gray
    }
  };

  const renderControlButtons = (agent) => {
    const isRunning = agent.status === 'Running';
    
    return (
      <div className="control-buttons">
        {isRunning ? (
          <>
            <button
              className="control-btn pause"
              onClick={() => onControlAction(agent.location, 'pause')}
              title="Pause"
            >
              <Pause size={16} />
            </button>
            <button
              className="control-btn stop"
              onClick={() => onControlAction(agent.location, 'stop')}
              title="Stop"
            >
              <Square size={16} />
            </button>
          </>
        ) : (
          <button
            className="control-btn play"
            onClick={() => onControlAction(agent.location, 'start')}
            title="Start"
          >
            <Play size={16} />
          </button>
        )}
        <button className="control-btn more" title="More options">
          <MoreHorizontal size={16} />
        </button>
      </div>
    );
  };

  return (
    <div className="agents-view">
      <div className="download-section">
        <button className="download-agent-btn">Download Agent</button>
      </div>
      
      <div className="table-container">
        <table className="agents-table">
          <thead>
            <tr>
              <th>Agent Location</th>
              <th>Status</th>
              <th>Details</th>
              <th>Controls</th>
            </tr>
          </thead>
          <tbody>
            {agents.map((agent) => (
              <tr
                key={agent.location}
                className={selectedRows.includes(agent.location) ? 'selected' : ''}
                onClick={() => toggleRowSelection(agent.location)}
              >
                <td className="location-cell">{agent.location}</td>
                <td className="status-cell">
                  <span className="status-badge">
                    <span 
                      className="status-indicator"
                      style={{ backgroundColor: getStatusColor(agent.status) }}
                    ></span>
                    {agent.status}
                  </span>
                  {agent.substatus && (
                    <span className="substatus">
                      <span 
                        className="substatus-indicator"
                        style={{ backgroundColor: getStatusColor(agent.substatus) }}
                      ></span>
                      {agent.substatus}
                    </span>
                  )}
                </td>
                <td className="details-cell">
                  <div className="details-content">
                    <div>{agent.entriesProcessed} Entries Processed today</div>
                    <div>Last Active: {agent.lastActive}</div>
                  </div>
                </td>
                <td className="controls-cell">
                  {renderControlButtons(agent)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AgentsView;