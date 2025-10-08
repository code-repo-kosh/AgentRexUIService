import React, { useState } from 'react';
import { Button, Space } from 'antd';
import { PlayCircleOutlined, PauseCircleOutlined, StopOutlined } from '@ant-design/icons';
import Header from '../Header/Header';
import GenericTable from '../GenericTable/GenericTable';
import './AgentsDashboard.css';

// Mock data for agents based on the image
const mockAgents = [
  {
    id: 1,
    location: 'Germantown',
    status: 'Running',
    activity: 'Processing Entries',
    entriesProcessed: 23,
    lastActive: 'Now',
    isActive: true
  },
  {
    id: 2,
    location: 'Columbia',
    status: 'Running',
    activity: 'Processing Entries',
    entriesProcessed: 23,
    lastActive: 'Now',
    isActive: true
  },
  {
    id: 3,
    location: 'Bethesda',
    status: 'Running',
    activity: 'Processing Entries',
    entriesProcessed: 23,
    lastActive: 'Now',
    isActive: true
  },
  {
    id: 4,
    location: 'Silver Spring',
    status: 'Running',
    activity: 'Processing Entries',
    entriesProcessed: 23,
    lastActive: 'Now',
    isActive: false // Slightly faded controls
  },
  {
    id: 5,
    location: 'Baltimore',
    status: 'Running',
    activity: 'Processing Entries',
    entriesProcessed: 23,
    lastActive: 'Now',
    isActive: true
  }
];

const AgentsDashboard = () => {
  const [activeTab, setActiveTab] = useState('agents');
  const [agents] = useState(mockAgents);

  const handleTabChange = (tab) => {
    setActiveTab(tab);
  };

  const handleDownload = () => {
    console.log('Download Agent triggered');
    // Implement download functionality here
  };

  const handleAgentAction = (agentId, action) => {
    console.log(`Agent ${agentId} - Action: ${action}`);
    // Implement agent control actions here
  };

  // Custom columns for agents table
  const agentColumns = [
    {
      title: 'Agent Location',
      dataIndex: 'location',
      key: 'location',
      width: "50%",
      render: (location) => (
        <div className="agent-location">
          <span className="location-name">{location}</span>
        </div>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: '50%',
      render: (status, record) => (
        <div className="status-container">
          <div className="status-item">
            <span className="status-text">{status}</span>
            <span className="status-dot running"></span>
          </div>
          <div className="status-item">
            <span className="status-text">{record.activity}</span>
            <span className="status-dot processing"></span>
          </div>
        </div>
      ),
    },
    // {
    //   title: 'Details',
    //   dataIndex: 'details',
    //   key: 'details',
    //   width: 250,
    //   render: (_, record) => (
    //     <div className="details-container">
    //       <div className="detail-item">
    //         <span className="detail-text">{record.entriesProcessed} Entries Processed today</span>
    //         <span className="detail-dot"></span>
    //       </div>
    //       <div className="detail-item">
    //         <span className="detail-text">Last Active: {record.lastActive}</span>
    //       </div>
    //     </div>
    //   ),
    // },
    // {
    //   title: 'Controls',
    //   dataIndex: 'controls',
    //   key: 'controls',
    //   width: 150,
    //   align: 'center',
    //   render: (_, record) => (
    //     <div className="controls-container">
    //       <Space>
    //         <Button
    //           type="text"
    //           icon={<PlayCircleOutlined />}
    //           className={`control-btn play-btn ${!record.isActive ? 'disabled' : ''}`}
    //           onClick={() => handleAgentAction(record.id, 'play')}
    //           disabled={!record.isActive}
    //         />
    //         <Button
    //           type="text"
    //           icon={<PauseCircleOutlined />}
    //           className={`control-btn pause-btn ${!record.isActive ? 'disabled' : ''}`}
    //           onClick={() => handleAgentAction(record.id, 'pause')}
    //           disabled={!record.isActive}
    //         />
    //         <Button
    //           type="text"
    //           icon={<StopOutlined />}
    //           className={`control-btn stop-btn ${!record.isActive ? 'disabled' : ''}`}
    //           onClick={() => handleAgentAction(record.id, 'stop')}
    //           disabled={!record.isActive}
    //         />
    //       </Space>
    //     </div>
    //   ),
    // },
  ];

  return (
    <div className="agents-dashboard">
      <Header activeTab={activeTab} onTabChange={handleTabChange} />
      <div className="dashboard-content">
        {/* <div className="agents-header">
          <button className="download-agent-btn" onClick={handleDownload}>
            Download Agent
          </button>
        </div> */}
        <GenericTable
          data={agents}
          columns={agentColumns}
          onDownload={handleDownload}
          showDownloadButton={false}
          rowKey="id"
          pagination={false}
          size="middle"
          bordered={true}
          scroll={{ x: 'max-content' }}
          className="agents-table"
          enableExpand={false}
        />
      </div>
    </div>
  );
};

export default AgentsDashboard;
