import React, { useState, useEffect } from 'react';
import { ChevronDown, Download } from 'lucide-react';
import { collection, getDocs, onSnapshot, query, orderBy } from 'firebase/firestore';
import { db } from '../firebase'; // Adjust the path based on your file structure

const ScriptsView = ({ scripts }) => {
  const [dateRange, setDateRange] = useState('01-10-2022 - 31-10-2022');
  const [locationFilter, setLocationFilter] = useState('Location');
  const [statusFilter, setStatusFilter] = useState('Status');
  const [expandedRows, setExpandedRows] = useState([]);
  const [detailedScripts, setDetailedScripts] = useState([]);
  const [loading, setLoading] = useState(false);

  // Transform Firebase document to match frontend structure
  const transformFirebaseDoc = (doc) => {
    const data = doc.data();
    const rawData = data.raw_data || {};
    
    // Calculate if script is processed
    const isProcessed = data.status === 'success' && data.processing_end_time;
    
    // Format dates
    const formatDate = (dateString) => {
      if (!dateString) return 'N/A';
      const date = new Date(dateString);
      return date.toLocaleDateString('en-GB'); // DD/MM/YYYY format
    };

    // Calculate processing time
    const calculateTimeTaken = () => {
      if (data.processing_duration_seconds) {
        const seconds = Math.round(data.processing_duration_seconds);
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;
        return minutes > 0 ? `${minutes}m ${remainingSeconds}s` : `${remainingSeconds}s`;
      }
      return 'N/A';
    };

    // Extract location from patient address or use a default
    const extractLocation = () => {
      const address = rawData['Patient Address'] || '';
      if (address.includes('GAITHERSBURG')) return 'Germantown';
      if (address.includes('COLUMBIA')) return 'Columbia';
      if (address.includes('BETHESDA')) return 'Bethesda';
      if (address.includes('SILVER SPRING')) return 'Silver Spring';
      if (address.includes('BALTIMORE')) return 'Baltimore';
      return 'Unknown';
    };

    return {
      scriptId: doc.id,
      isProcessed: isProcessed,
      orderDate: formatDate(data.date_time),
      fillDate: formatDate(rawData['Last Filled']),
      botProcessDate: formatDate(data.processing_end_time?.toDate()),
      amount: 'N/A', // Not available in Firebase data
      location: extractLocation(),
      timeTaken: calculateTimeTaken(),
      status: data.status || 'unknown',
      
      // Additional details for expanded view
      patientName: data.patient_name,
      drugName: data.drug_name,
      prescriberName: data.prescriber_name,
      messageType: data.message_type,
      patientDob: data.patient_dob,
      errorMessage: data.error_message,
      processingTime: data.processing_end_time?.toDate(),
      
      // Raw Firebase data for reference
      rawData: data
    };
  };

  // Fetch script records from Firestore
  useEffect(() => {
    setLoading(true);
    
    // Create query to get documents ordered by creation time
    const scriptsQuery = query(
      collection(db, 'scripts'),
      orderBy('created_at', 'desc')
    );

    // Set up real-time listener
    const unsubscribe = onSnapshot(scriptsQuery, 
      (querySnapshot) => {
        const scriptsData = [];
        querySnapshot.forEach((doc) => {
          try {
            const transformedScript = transformFirebaseDoc(doc);
            scriptsData.push(transformedScript);
          } catch (error) {
            console.error('Error transforming document:', doc.id, error);
          }
        });
        
        setDetailedScripts(scriptsData);
        setLoading(false);
      },
      (error) => {
        console.error('Error fetching scripts from Firebase:', error);
        setDetailedScripts([]);
        setLoading(false);
      }
    );

    // Cleanup subscription on unmount
    return () => unsubscribe();
  }, []);

  const toggleRowExpansion = (scriptId) => {
    setExpandedRows(prev => 
      prev.includes(scriptId)
        ? prev.filter(id => id !== scriptId)
        : [...prev, scriptId]
    );
  };

  // Filter scripts based on selected filters
  const filteredScripts = detailedScripts.filter(script => {
    let matchesLocation = locationFilter === 'Location' || script.location === locationFilter;
    let matchesStatus = statusFilter === 'Status' || 
                       (statusFilter === 'Processed' && script.isProcessed) ||
                       (statusFilter === 'Not Processed' && !script.isProcessed);
    
    return matchesLocation && matchesStatus;
  });

  const processedCount = filteredScripts.filter(script => script.isProcessed).length;
  const notProcessedCount = filteredScripts.length - processedCount;
  const totalCount = filteredScripts.length;

  if (loading && detailedScripts.length === 0) {
    return (
      <div className="scripts-view">
        <div style={{ padding: '20px', textAlign: 'center' }}>
          Loading script records from Firebase...
        </div>
      </div>
    );
  }

  return (
    <div className="scripts-view">
      {/* Filters Section */}
      <div className="filters-section">
        <div className="date-range-picker">
          <input 
            type="text" 
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className="date-input"
          />
        </div>
        
        <div className="filter-dropdown">
          <select 
            value={locationFilter}
            onChange={(e) => setLocationFilter(e.target.value)}
            className="filter-select"
          >
            <option value="All">Location</option>
            <option value="Germantown">Germantown</option>
            <option value="Columbia">Columbia</option>
            <option value="Bethesda">Bethesda</option>
            <option value="Silver Spring">Silver Spring</option>
            <option value="Baltimore">Baltimore</option>
            <option value="Unknown">Unknown</option>
          </select>
          <ChevronDown size={16} className="dropdown-icon" />
        </div>

        <div className="filter-dropdown">
          <select 
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="filter-select"
          >
            <option value="Status">Status</option>
            <option value="Processed">Processed</option>
            <option value="Not Processed">Not Processed</option>
          </select>
          <ChevronDown size={16} className="dropdown-icon" />
        </div>
      </div>

      {/* Stats Cards */}
      <div className="stats-cards">
        <div className="stat-card">
          <div className="stat-number">{totalCount}</div>
          <div className="stat-label">Total Scripts</div>
        </div>
        <div className="stat-card processed">
          <div className="stat-number">{processedCount}</div>
          <div className="stat-label">Processed Scripts</div>
        </div>
        <div className="stat-card not-processed">
          <div className="stat-number">{notProcessedCount}</div>
          <div className="stat-label">Not Processed Scripts</div>
        </div>
        <div className="download-icon">
          <Download size={20} />
        </div>
      </div>

      {/* Scripts Table */}
      <div className="table-container">
        {filteredScripts.length === 0 ? (
          <div style={{ padding: '20px', textAlign: 'center', color: '#666' }}>
            {detailedScripts.length === 0 ? 'No script records available. Start automation to begin processing.' : 'No scripts match the selected filters.'}
          </div>
        ) : (
          <table className="scripts-table">
            <thead>
              <tr>
                <th></th>
                <th>Is Processed</th>
                <th>Script ID</th>
                <th>Order Date<br/>(DD-MM-YYYY)</th>
                <th>Fill Date<br/>(DD-MM-YYYY)</th>
                <th>Bot Process Date<br/>(DD-MM-YYYY)</th>
                <th>Location</th>
                <th>Status</th>
                <th>Time Taken</th>
              </tr>
            </thead>
            <tbody>
              {filteredScripts.map((script) => (
                <React.Fragment key={script.scriptId}>
                  <tr 
                    className={expandedRows.includes(script.scriptId) ? 'expanded' : ''}
                  >
                    <td className="expand-cell">
                      <button
                        className="expand-btn"
                        onClick={() => toggleRowExpansion(script.scriptId)}
                      >
                        <ChevronDown 
                          size={16} 
                          className={expandedRows.includes(script.scriptId) ? 'rotated' : ''}
                        />
                      </button>
                    </td>
                    <td className="processed-cell">
                      <div className={`status-indicator ${script.isProcessed ? 'processed' : 'not-processed'}`}>
                        {script.isProcessed && <span className="check-mark">✓</span>}
                      </div>
                    </td>
                    <td className="script-id-cell" title={script.scriptId}>
                      {script.scriptId.length > 20 ? script.scriptId.substring(0, 20) + '...' : script.scriptId}
                    </td>
                    <td className="date-cell">{script.orderDate}</td>
                    <td className="date-cell">{script.fillDate}</td>
                    <td className="date-cell">{script.botProcessDate}</td>
                    <td className="location-cell">{script.location}</td>
                    <td className="status-cell">
                      <span className={`status-badge ${script.status}`}>
                        {script.status}
                      </span>
                    </td>
                    <td className="time-cell">{script.timeTaken}</td>
                  </tr>
                  
                  {/* Expanded row with additional details */}
                  {expandedRows.includes(script.scriptId) && (
                    <tr className="expanded-details">
                      <td colSpan="9">
                        <div className="script-details">
                          <div className="details-grid">
                            <div className="detail-item">
                              <strong>Full Script ID:</strong> {script.scriptId}
                            </div>
                            <div className="detail-item">
                              <strong>Patient Name:</strong> {script.patientName || 'N/A'}
                            </div>
                            <div className="detail-item">
                              <strong>Drug Name:</strong> {script.drugName || 'N/A'}
                            </div>
                            <div className="detail-item">
                              <strong>Prescriber:</strong> {script.prescriberName || 'N/A'}
                            </div>
                            <div className="detail-item">
                              <strong>Message Type:</strong> {script.messageType || 'N/A'}
                            </div>
                            <div className="detail-item">
                              <strong>Patient DOB:</strong> {script.patientDob || 'N/A'}
                            </div>
                            <div className="detail-item">
                              <strong>Patient Address:</strong> {script.rawData.raw_data?.['Patient Address'] || 'N/A'}
                            </div>
                            <div className="detail-item">
                              <strong>Session ID:</strong> {script.rawData.session_id || 'N/A'}
                            </div>
                            {script.errorMessage && (
                              <div className="detail-item error">
                                <strong>Error:</strong> {script.errorMessage}
                              </div>
                            )}
                            {script.processingTime && (
                              <div className="detail-item">
                                <strong>Processed At:</strong> {script.processingTime.toLocaleString()}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        )}
      </div>
      
      {/* Real-time update indicator */}
      <div style={{ 
        position: 'fixed', 
        top: '10px', 
        right: '10px', 
        background: '#e8f5e8', 
        padding: '5px 10px', 
        borderRadius: '4px',
        fontSize: '12px',
        color: '#2d5a2d',
        border: '1px solid #c8e6c9'
      }}>
        🟢 Real-time updates active
      </div>
    </div>
  );
};

export default ScriptsView;