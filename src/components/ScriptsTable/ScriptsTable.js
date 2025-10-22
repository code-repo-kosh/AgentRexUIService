import React, { useState } from "react";
import { Spin, Input } from "antd";
import { DownloadOutlined, SearchOutlined } from "@ant-design/icons";
import GenericTable from "../GenericTable/GenericTable";
import "./ScriptsTable.css";

const ScriptsTable = ({
  scripts = [], // Accept scripts as prop
  loading = false, // Accept loading state as prop
  onDownload,
  onLoadMore,
}) => {
  const [searchText, setSearchText] = useState({});

  // Function to format status text
  const formatStatusText = (status) => {
    const statusTextMap = {
      'successfully_processed': 'Processed Successfully',
      'processing': 'Processing',
      'failed_to_process': 'Not Able to Process',
      'error': 'Error',
      'pending': 'Pending',
    };
    return statusTextMap[status] || status || 'Unknown';
  };

  // Function to format date from DD-MM-YYYY to MMM DD, YYYY
  const formatDate = (dateString) => {
    if (!dateString || dateString === "N/A") return "N/A";
    
    try {
      // Parse DD-MM-YYYY format
      const [day, month, year] = dateString.split('-');
      if (!day || !month || !year) return dateString;
      
      // Create date object (month is 0-indexed in JavaScript)
      const date = new Date(year, month - 1, day);
      
      // Format to MMM DD, YYYY
      const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
                         'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      
      const formattedMonth = monthNames[date.getMonth()];
      const formattedDay = date.getDate().toString().padStart(2, '0');
      const formattedYear = date.getFullYear();
      
      return `${formattedMonth} ${formattedDay}, ${formattedYear}`;
    } catch (error) {
      console.error('Error formatting date:', error);
      return dateString; // Return original if formatting fails
    }
  };

  // Function to format timestamp with time
  const formatTimestamp = (dateString) => {
    if (!dateString || dateString === "N/A") return "N/A";
    
    try {
      // Parse DD-MM-YYYY format
      const [day, month, year] = dateString.split('-');
      if (!day || !month || !year) return dateString;
      
      // Create date object (month is 0-indexed in JavaScript)
      const date = new Date(year, month - 1, day);
      
      // Format to MMM DD, YYYY
      const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
                         'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      
      const formattedMonth = monthNames[date.getMonth()];
      const formattedDay = date.getDate().toString().padStart(2, '0');
      const formattedYear = date.getFullYear();
      const hours = date.getHours().toString().padStart(2, '0');
      const minutes = date.getMinutes().toString().padStart(2, '0');
      
      return `${formattedMonth} ${formattedDay}, ${formattedYear} ${hours}:${minutes}`;
    } catch (error) {
      console.error('Error formatting timestamp:', error);
      return dateString; // Return original if formatting fails
    }
  };

  // Handle search
  const handleSearch = (dataIndex, value) => {
    setSearchText(prev => ({
      ...prev,
      [dataIndex]: value
    }));
  };

  // Filter scripts based on search
  const filteredScripts = scripts.filter(script => {
    return Object.keys(searchText).every(key => {
      if (!searchText[key]) return true;
      
      const scriptValue = script[key];
      if (scriptValue === null || scriptValue === undefined) return false;
      
      // Special handling for status
      if (key === 'status') {
        const formattedStatus = formatStatusText(scriptValue).toLowerCase();
        return formattedStatus.includes(searchText[key].toLowerCase());
      }
      
      // Special handling for dates
      if (key === 'orderDate' || key === 'fillDate' || key === 'processingDate') {
        const formattedDate = formatDate(scriptValue).toLowerCase();
        return formattedDate.includes(searchText[key].toLowerCase());
      }
      
      return scriptValue.toString().toLowerCase().includes(searchText[key].toLowerCase());
    });
  });

  // Get column search props
  const getColumnSearchProps = (dataIndex) => ({
    filterDropdown: ({ setSelectedKeys, selectedKeys, confirm, clearFilters }) => (
      <div style={{ padding: 8 }}>
        <Input
          placeholder={`Search ${dataIndex}`}
          value={selectedKeys[0]}
          onChange={e => setSelectedKeys(e.target.value ? [e.target.value] : [])}
          onPressEnter={() => {
            confirm();
            handleSearch(dataIndex, selectedKeys[0]);
          }}
          style={{ width: 188, marginBottom: 8, display: 'block' }}
        />
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <button
            type="button"
            onClick={() => {
              clearFilters();
              handleSearch(dataIndex, '');
              confirm();
            }}
            style={{ width: 90 }}
          >
            Reset
          </button>
          <button
            type="button"
            onClick={() => {
              confirm();
              handleSearch(dataIndex, selectedKeys[0]);
            }}
            style={{ width: 90 }}
          >
            Search
          </button>
        </div>
      </div>
    ),
    filterIcon: filtered => (
      <SearchOutlined style={{ color: filtered ? '#1890ff' : undefined }} />
    ),
  });

  // Define columns for the scripts table
  const columns = [
    {
      title: "Script ID",
      dataIndex: "scriptId",
      key: "scriptId",
      width: 150,
      ...getColumnSearchProps('scriptId'),
      render: (scriptId) => (
        <span title={scriptId}>
          {scriptId.length > 15 ? scriptId.substring(0, 15) + '...' : scriptId}
        </span>
      ),
    },
    {
      title: (
        <div className="order-date-title">
          <span>Order Date</span>
          <span>(MMM DD, YYYY)</span>
        </div>
      ),
      dataIndex: "orderDate",
      key: "orderDate",
      width: 140,
      ...getColumnSearchProps('orderDate'),
      render: (orderDate) => formatDate(orderDate),
    },
    {
      title: (
        <div className="order-date-title">
          <span>Fill Date</span>
          <span>(MMM DD, YYYY)</span>
        </div>
      ),
      dataIndex: "fillDate",
      key: "fillDate",  
      width: 140,
      ...getColumnSearchProps('fillDate'),
      render: (fillDate) => formatDate(fillDate),
    },
    {
      title: "Location",
      dataIndex: "location",
      key: "location",
      width: 120,
      ...getColumnSearchProps('location'),
    },
    {
      title: (
        <div className="order-date-title">
          <span>Processing Date</span>
          <span>(MMM DD, YYYY)</span>
        </div>
      ),
      dataIndex: "processingDate",
      key: "processingDate",
      width: 140,
      align: "left",
      ...getColumnSearchProps('processingDate'),
      render: (processingDate) => formatTimestamp(processingDate),
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      width: 120,
      align: "left",
      ...getColumnSearchProps('status'),
      render: (status) => {
        const statusColors = {
          'successfully_processed': '#52c41a',
          'processing': '#1890ff',
          'failed_to_process': '#ff4d4f',
          'error': '#ff4d4f',
          'pending': '#faad14',
        };
        const color = statusColors[status] || '#8c8c8c';
        return (
          <span style={{ 
            color: color,
            fontWeight: '500'
          }}>
            {formatStatusText(status)}
          </span>
        );
      },
    }
  ];

  // Handle download action
  const handleDownload = () => {
    if (onDownload) {
      onDownload(filteredScripts);
    } else {
      // Default download functionality - export to CSV
      const csvContent = generateCSV(filteredScripts);
      downloadCSV(csvContent, `scripts_${new Date().toISOString().split('T')[0]}.csv`);
    }
  };

  // Generate CSV content
  const generateCSV = (data) => {
    const headers = ['Script ID', 'Is Processed', 'Order Date', 'Fill Date', 'Location', 'Time Taken', 'Patient Name', 'Drug Name', 'Status'];
    const rows = data.map(script => [
      script.scriptId,
      script.isProcessed ? 'Yes' : 'No',
      script.orderDate,
      script.fillDate,
      script.location,
      script.timeTaken || 'N/A',
      script.patientName || 'N/A',
      script.drugName || 'N/A',
      script.status || 'N/A'
    ]);
    
    const csvRows = [headers, ...rows].map(row => 
      row.map(cell => `"${cell}"`).join(',')
    ).join('\n');
    
    return csvRows;
  };

  // Download CSV file
  const downloadCSV = (content, filename) => {
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Handle load more action
  const handleLoadMore = (page, pageSize) => {
    if (onLoadMore) {
      onLoadMore(page, pageSize);
    }
  };

  return (
    <div className="scripts-table-container">
      <div className="table-header">
        
        
        
      </div>

      <div className="table-content">
        {loading && scripts.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '50px' }}>
            <Spin size="large" />
            <p style={{ marginTop: '16px' }}>Loading scripts from Firebase...</p>
          </div>
        ) : (
          <GenericTable
            data={filteredScripts}
            columns={columns}
            loading={false}
            rowKey="id"
            scroll={{ y: 400 }}
            onLoadMore={handleLoadMore}
          />
        )}
      </div>
    </div>
  );
};

export default ScriptsTable;