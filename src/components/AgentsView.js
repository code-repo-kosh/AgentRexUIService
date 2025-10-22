import React, { useState, useEffect } from 'react';
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, query, orderBy, limit, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';


const AgentsView = () => {
  const [sessionData, setSessionData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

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
            
            // Only keep the first (latest) session for each location
            if (!sessionsByLocation[locationCode]) {
              sessionsByLocation[locationCode] = {
                id: doc.id,
                ...data,
                // Convert Firestore timestamps to readable format
                start_time: data.start_time?.toDate().toLocaleString(),
                created_at: data.created_at?.toDate().toLocaleString(),
                updated_at: data.updated_at?.toDate().toLocaleString()
              };
            }
          });
          
          // Convert to array for rendering
          setSessionData(Object.values(sessionsByLocation));
        } else {
          setSessionData([]);
        }
        setLoading(false);
      },
      (err) => {
        console.error('Error fetching session data:', err);
        setError(err.message);
        setLoading(false);
      }
    );

    // Cleanup subscription on unmount
    return () => unsubscribe();
  }, []);

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'Processing':
        return '#22c55e'; // green
      case 'Paused':
        return '#3b82f6'; // blue
      case 'Exited':
        return '#ef4444'; // red
      default:
        return '#6b7280'; // gray
    }
  };

  if (loading) {
    return (
      <div className="agents-view">
        <div style={{ padding: '2rem', textAlign: 'center' }}>
          Loading session data...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="agents-view">
        <div style={{ padding: '2rem', textAlign: 'center', color: '#ef4444' }}>
          Error: {error}
        </div>
      </div>
    );
  }

  if (!sessionData || sessionData.length === 0) {
    return (
      <div className="agents-view">
        <div style={{ padding: '2rem', textAlign: 'center' }}>
          No active sessions found
        </div>
      </div>
    );
  }

  return (
    <div className="agents-view">
      <style>{`
        .agents-view {
          padding: 1.5rem;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        }

        .download-section {
          margin-bottom: 1.5rem;
        }

        .download-agent-btn {
          padding: 0.75rem 1.5rem;
          background: #3b82f6;
          color: white;
          border: none;
          border-radius: 0.5rem;
          font-weight: 500;
          cursor: pointer;
          transition: background 0.2s;
        }

        .download-agent-btn:hover {
          background: #2563eb;
        }

        .table-container {
          background: white;
          border-radius: 0.75rem;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
          overflow: hidden;
        }

        .agents-table {
          width: 100%;
          border-collapse: collapse;
        }

        .agents-table thead {
          background: #f9fafb;
          border-bottom: 1px solid #e5e7eb;
        }

        .agents-table th {
          padding: 1rem 1.5rem;
          text-align: left;
          font-weight: 600;
          color: #374151;
          font-size: 0.875rem;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        .agents-table td {
          padding: 1rem 1.5rem;
          border-bottom: 1px solid #f3f4f6;
        }

        .agents-table tbody tr {
          transition: background 0.2s;
        }

        .agents-table tbody tr:hover {
          background: #f9fafb;
        }

        .location-cell {
          font-weight: 500;
          color: #111827;
        }

        .status-cell {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .status-badge {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.375rem 0.75rem;
          background: #f3f4f6;
          border-radius: 9999px;
          font-size: 0.875rem;
          font-weight: 500;
          width: fit-content;
        }

        .status-indicator {
          width: 0.5rem;
          height: 0.5rem;
          border-radius: 50%;
          animation: pulse 2s ease-in-out infinite;
        }

        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }

        .details-content {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
          color: #6b7280;
          font-size: 0.875rem;
        }

        .detail-row {
          display: flex;
          justify-content: space-between;
          padding: 0.25rem 0;
        }

        .detail-label {
          font-weight: 500;
          color: #4b5563;
        }

        .detail-value {
          color: #111827;
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 0.5rem;
          margin-top: 0.5rem;
        }

        .stat-item {
          background: #f9fafb;
          padding: 0.5rem;
          border-radius: 0.375rem;
          font-size: 0.813rem;
        }

        .stat-value {
          font-weight: 600;
          color: #111827;
          font-size: 1.125rem;
        }

        .stat-label {
          color: #6b7280;
          font-size: 0.75rem;
        }
      `}</style>

      
      
      <div className="table-container">
        <table className="agents-table">
          <thead>
            <tr>
              <th>Session ID</th>
              <th>Status</th>
              <th>Location</th>
              <th>Details</th>
            </tr>
          </thead>
          <tbody>
            {sessionData.map((session) => (
              <tr key={session.id}>
                <td className="location-cell">
                  {session.session_id}
                </td>
                <td className="status-cell">
                  <span className="status-badge">
                    <span 
                      className="status-indicator"
                      style={{ backgroundColor: getStatusColor(session.status) }}
                    ></span>
                    {session.status || 'Unknown'}
                  </span>
                </td>
                <td>
                  <div style={{ fontWeight: 500 }}>
                    {session.location_name || 'Unknown'}
                  </div>
                  <div style={{ fontSize: '0.813rem', color: '#6b7280' }}>
                    Code: {session.location_code || 'N/A'}
                  </div>
                </td>
                <td className="details-content">
                  <div className="detail-row">
                    <span className="detail-label">Started:</span>
                    <span className="detail-value">{session.start_time}</span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Last Updated:</span>
                    <span className="detail-value">{session.updated_at}</span>
                  </div>
                  
                  <div className="stats-grid">
                    <div className="stat-item">
                      <div className="stat-value" style={{ color: '#22c55e' }}>
                        {session.successful_scripts || 0}
                      </div>
                      <div className="stat-label">Successful</div>
                    </div>
                    <div className="stat-item">
                      <div className="stat-value" style={{ color: '#ef4444' }}>
                        {session.failed_scripts || 0}
                      </div>
                      <div className="stat-label">Failed</div>
                    </div>
                    <div className="stat-item">
                      <div className="stat-value" style={{ color: '#3b82f6' }}>
                        {session.processing_scripts || 0}
                      </div>
                      <div className="stat-label">Processing</div>
                    </div>
                    <div className="stat-item">
                      <div className="stat-value" style={{ color: '#f59e0b' }}>
                        {session.yet_to_process_scripts || 0}
                      </div>
                      <div className="stat-label">Pending</div>
                    </div>
                  </div>
                  
                  <div className="detail-row" style={{ marginTop: '0.5rem', paddingTop: '0.5rem', borderTop: '1px solid #e5e7eb' }}>
                    <span className="detail-label">Total Scripts:</span>
                    <span className="detail-value" style={{ fontWeight: 600 }}>
                      {session.total_scripts || 0}
                    </span>
                  </div>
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