import React, { useState, useEffect } from 'react';
import { Button, Space } from 'antd';
import { PlayCircleOutlined, PauseCircleOutlined, StopOutlined } from '@ant-design/icons';
import { collection, query, orderBy, onSnapshot } from 'firebase/firestore';
import { db } from '../Firebase/firebase';
import Header from '../Header/Header';
import GenericTable from '../GenericTable/GenericTable';
import './AgentsDashboard.css';

const AgentsDashboard = () => {
  const [activeTab, setActiveTab] = useState('agents');
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Query to get all sessions ordered by creation date
    const q = query(
      collection(db, 'processing_sessions'),
      orderBy('created_at', 'desc')
    );

    // Real-time listener
    const unsubscribe = onSnapshot(q, 
      (querySnapshot) => {
        if (!querySnapshot.empty) {
          // Group sessions by location_code and get the latest for each
          const sessionsByLocation = {};
          
          querySnapshot.docs.forEach(doc => {
            const data = doc.data();
            const locationCode = data.location_code;
            
            // Only process GMNT (Germantown) and CLMB (Columbia)
            if (locationCode !== 'GMNT' && locationCode !== 'CLMB') {
              return;
            }
            
            // Only keep the first (latest) session for each location
            if (!sessionsByLocation[locationCode]) {
              sessionsByLocation[locationCode] = {
                id: doc.id,
                location: data.location_name || 'Unknown',
                status: data.status || 'Unknown',
                activity: 'Processing Entries',
                entriesProcessed: data.total_scripts || 0,
                lastActive: 'Now',
                isActive: true,
                sessionData: data // Store full session data for reference
              };
            }
          });
          
          // Convert to array for rendering
          setAgents(Object.values(sessionsByLocation));
        } else {
          setAgents([]);
        }
        setLoading(false);
      },
      (err) => {
        console.error('Error fetching session data:', err);
        setLoading(false);
      }
    );

    // Cleanup subscription on unmount
    return () => unsubscribe();
  }, []);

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
          loading={loading}
        />
      </div>
    </div>
  );
};

export default AgentsDashboard;