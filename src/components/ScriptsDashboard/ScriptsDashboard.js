import React, { useState, useEffect } from 'react';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { db } from '../Firebase/firebase';
import Header from '../Header/Header';
import Filters from '../Filters/Filters';
import SummaryCards from '../SummaryCards/SummaryCards';
import ScriptsTable from '../ScriptsTable/ScriptsTable';
import './ScriptsDashboard.css';

// Transform Firebase document to match table structure
const transformFirebaseDoc = (doc) => {
  const data = doc.data();
  const rawData = data.raw_data || {};
  
  // Calculate if script is processed
  const isProcessed = data.status === 'successfully_processed' && data.processing_end_time;
  
  // Format dates to DD-MM-YYYY
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    try {
      // Handle Firebase timestamp
      if (dateString.toDate) {
        const date = dateString.toDate();
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const year = date.getFullYear();
        return `${day}-${month}-${year}`;
      }
      
      // Handle string dates like "10/5/2025 6:12:00 PM"
      const date = new Date(dateString);
      if (!isNaN(date.getTime())) {
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const year = date.getFullYear();
        return `${day}-${month}-${year}`;
      }
      
      return 'N/A';
    } catch (error) {
      console.error('Error formatting date:', error);
      return 'N/A';
    }
  };

  // Format timestamp with time (for processing date)
  const formatTimestamp = (dateString) => {
    if (!dateString) return 'N/A';
    try {
      // Handle Firebase timestamp
      if (dateString.toDate) {
        const date = dateString.toDate();
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const year = date.getFullYear();
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        return `${day}-${month}-${year} ${hours}:${minutes}`;
      }
      
      // Handle string dates
      const date = new Date(dateString);
      if (!isNaN(date.getTime())) {
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const year = date.getFullYear();
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        return `${day}-${month}-${year} ${hours}:${minutes}`;
      }
      
      return 'N/A';
    } catch (error) {
      console.error('Error formatting timestamp:', error);
      return 'N/A';
    }
  };

  // Calculate processing time
  const calculateTimeTaken = () => {
    if (data.processing_duration_seconds) {
      const seconds = Math.round(data.processing_duration_seconds);
      const minutes = Math.floor(seconds / 60);
      const remainingSeconds = seconds % 60;
      return minutes > 0 ? `${minutes}m ${remainingSeconds}s` : `${remainingSeconds}s`;
    }
    return null;
  };

  return {
    id: doc.id,
    scriptId: doc.id,
    isProcessed: isProcessed,
    orderDate: formatDate(data.date_time),
    fillDate: formatDate(rawData['Last Filled']),
    amount: null,
    location: data.location_name || 'Unknown',
    timeTaken: calculateTimeTaken(),
    processingDate: formatDate(data.processing_end_time),
    
    // Additional fields
    patientName: data.patient_name,
    drugName: data.drug_name,
    prescriberName: data.prescriber_name,
    messageType: data.message_type,
    status: data.status,
    errorMessage: data.error_message,
  };
};

// Calculate stats from Firebase data
const calculateStats = (data) => {
  const checkStatus = ["successfully_processed", "failed_to_process"];
  const scriptsArray = Object.values(data).filter(script => checkStatus.includes(script.status));

  const totalScripts = scriptsArray.length;
  const processedScripts = scriptsArray.filter(script => script.status === 'successfully_processed').length;
  const notProcessedScripts = scriptsArray.filter(script => script.status === 'failed_to_process').length;

  return {
    totalScripts,
    processedScripts,
    notProcessedScripts
  };
};

const ScriptsDashboard = () => {
  const [activeTab, setActiveTab] = useState('scripts');
  const [allScripts, setAllScripts] = useState([]); // Store all scripts
  const [filteredScripts, setFilteredScripts] = useState([]); // Store filtered scripts
  const [firebaseData, setFirebaseData] = useState({});
  const [loading, setLoading] = useState(true);
  const [selectedLocations, setSelectedLocations] = useState([]); // Store selected locations
  const [stats, setStats] = useState({
    totalScripts: 0,
    processedScripts: 0,
    notProcessedScripts: 0
  });

  // Fetch data from Firebase with real-time updates
  useEffect(() => {
    setLoading(true);
    
    // Create query to get documents ordered by creation time
    const scriptsQuery = query(
      collection(db, 'scripts'),
      orderBy('created_at', 'desc')
    );

    // Set up real-time listener
    const unsubscribe = onSnapshot(
      scriptsQuery,
      (querySnapshot) => {
        const fetchedData = {};
        const scriptsArray = [];
        
        querySnapshot.forEach((doc) => {
          try {
            const data = doc.data();
            fetchedData[doc.id] = data;
            
            // Only include scripts that are successfully_processed or failed_to_process
            const allowedStatuses = ['successfully_processed', 'failed_to_process'];
            if (allowedStatuses.includes(data.status)) {
              const transformedScript = transformFirebaseDoc(doc);
              scriptsArray.push(transformedScript);
            }
          } catch (error) {
            console.error('Error transforming document:', doc.id, error);
          }
        });
        
        // Store raw Firebase data for stats calculation
        setFirebaseData(fetchedData);
        
        // Calculate stats
        const calculatedStats = calculateStats(fetchedData);
        setStats(calculatedStats);
        
        // Set all scripts (already filtered by status)
        setAllScripts(scriptsArray);
        setFilteredScripts(scriptsArray); // Initially show all scripts
        
        //console.log('Total scripts loaded from Firebase:', scriptsArray.length);
        //console.log('First few scripts:', scriptsArray.slice(0, 3));
        
        setLoading(false);
      },
      (error) => {
        console.error('Error fetching scripts from Firebase:', error);
        setAllScripts([]);
        setFilteredScripts([]);
        setLoading(false);
      }
    );

    // Cleanup subscription on unmount
    return () => unsubscribe();
  }, []);

  // Apply location filter whenever selectedLocations or allScripts change
  useEffect(() => {
    //console.log('Filtering - Selected locations:', selectedLocations);
    //console.log('Total scripts available:', allScripts.length);
    
    // Debug: Log unique locations in the data
    const uniqueLocations = [...new Set(allScripts.map(s => s.location))];
    //console.log('Unique locations in data:', uniqueLocations);
    
    if (selectedLocations.length === 0 || selectedLocations.includes('All')) {
      // Show all scripts if no location selected or "All" is selected
      setFilteredScripts(allScripts);
      //console.log('Showing all scripts:', allScripts.length);
    } else {
      // Filter scripts by selected locations (case-insensitive comparison)
      const filtered = allScripts.filter(script => {
        const scriptLocation = script.location?.trim();
        const isMatch = selectedLocations.some(selectedLoc => 
          selectedLoc.toLowerCase() === scriptLocation?.toLowerCase()
        );
        return isMatch;
      });
      setFilteredScripts(filtered);
      //console.log('Filtered scripts:', filtered.length, 'out of', allScripts.length);
      //console.log('First filtered script location:', filtered[0]?.location);
    }
  }, [selectedLocations, allScripts]);

  const handleTabChange = (tab) => {
    setActiveTab(tab);
  };

  const handleDateRangeChange = (dateRange) => {
    console.log('Date range changed:', dateRange);
    // Implement date filtering logic here
  };

  const handleLocationChange = (locations) => {
    //console.log('🔥 handleLocationChange CALLED in ScriptsDashboard:', locations);
    setSelectedLocations(locations);
  };

  const handleStatusChange = (status) => {
    console.log('Status changed:', status);
    // Implement status filtering logic here
  };

  const handleDownload = () => {
    console.log('Download triggered');
    // Implement download functionality here
  };

  const handleLoadMore = async (page, pageSize) => {
    console.log('Load more triggered:', page, pageSize);
  };

  return (
    <div className="scripts-dashboard">
      <Header activeTab={activeTab} onTabChange={handleTabChange} />
      <div className="dashboard-content">
        <Filters 
          onDateRangeChange={handleDateRangeChange}
          onLocationChange={handleLocationChange}
          onStatusChange={handleStatusChange}
        />
        <SummaryCards stats={stats} />
        <ScriptsTable 
          scripts={filteredScripts}
          onDownload={handleDownload} 
          loading={loading}
          onLoadMore={handleLoadMore}
        />
      </div>
    </div>
  );
};

export default ScriptsDashboard;