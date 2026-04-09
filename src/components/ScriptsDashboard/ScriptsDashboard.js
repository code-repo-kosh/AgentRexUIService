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
    orderDateRaw: data.date_time, // Keep raw date for filtering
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

// Helper function to parse DD-MM-YYYY format to Date object
const parseDateString = (dateString) => {
  if (!dateString || dateString === 'N/A') return null;
  
  try {
    const [day, month, year] = dateString.split('-').map(Number);
    if (!day || !month || !year) return null;
    
    // Create date at midnight local time
    return new Date(year, month - 1, day);
  } catch (error) {
    console.error('Error parsing date string:', dateString, error);
    return null;
  }
};

const ScriptsDashboard = () => {
  const [activeTab, setActiveTab] = useState('scripts');
  const [allScripts, setAllScripts] = useState([]); // Store all scripts
  const [filteredScripts, setFilteredScripts] = useState([]); // Store filtered scripts
  const [firebaseData, setFirebaseData] = useState({});
  const [loading, setLoading] = useState(true);
  const [selectedLocations, setSelectedLocations] = useState([]); // Store selected locations
  const [selectedDateRange, setSelectedDateRange] = useState(null); // Store selected date range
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
        
        console.log('Total scripts loaded from Firebase:', scriptsArray.length);
        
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

  // Apply all filters whenever any filter or allScripts change
  useEffect(() => {
    console.log('Applying filters...');
    console.log('Selected locations:', selectedLocations);
    console.log('Selected date range:', selectedDateRange);
    console.log('Total scripts:', allScripts.length);
    
    let filtered = [...allScripts];

    // Apply location filter
    if (selectedLocations.length > 0 && !selectedLocations.includes('All')) {
      filtered = filtered.filter(script => {
        const scriptLocation = script.location?.trim();
        const isMatch = selectedLocations.some(selectedLoc => 
          selectedLoc.toLowerCase() === scriptLocation?.toLowerCase()
        );
        return isMatch;
      });
      console.log('After location filter:', filtered.length);
    }

    // Apply date range filter
    if (selectedDateRange && selectedDateRange.startDate && selectedDateRange.endDate) {
      const startDate = new Date(selectedDateRange.startDate);
      const endDate = new Date(selectedDateRange.endDate);
      
      // Set time to start and end of day for accurate comparison
      startDate.setHours(0, 0, 0, 0);
      endDate.setHours(23, 59, 59, 999);
      
      console.log('Filtering by date range:', startDate.toDateString(), 'to', endDate.toDateString());
      
      filtered = filtered.filter(script => {
        // Parse the orderDate (DD-MM-YYYY format)
        const orderDate = parseDateString(script.orderDate);
        
        if (!orderDate) {
          console.log('Invalid order date for script:', script.id, script.orderDate);
          return false;
        }
        
        // Reset time to midnight for accurate comparison
        orderDate.setHours(0, 0, 0, 0);
        
        const isInRange = orderDate >= startDate && orderDate <= endDate;
        
        return isInRange;
      });
      
      console.log('After date filter:', filtered.length);
    }

    setFilteredScripts(filtered);
    console.log('Final filtered scripts:', filtered.length);
  }, [selectedLocations, selectedDateRange, allScripts]);

  const handleTabChange = (tab) => {
    setActiveTab(tab);
  };

  const handleDateRangeChange = (dateRange) => {
    console.log('📅 Date range changed:', dateRange);
    setSelectedDateRange(dateRange);
  };

  const handleLocationChange = (locations) => {
    console.log('📍 Location changed:', locations);
    setSelectedLocations(locations);
  };

  const handleStatusChange = (status) => {
    console.log('Status changed:', status);
    // Implement status filtering logic here if needed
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