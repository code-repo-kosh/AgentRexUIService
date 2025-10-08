import React, { useState, useEffect, useCallback } from "react";
import { Table, Spin } from "antd";
import { CheckCircleOutlined, RightOutlined, DownOutlined } from "@ant-design/icons";
import "./GenericTable.css";

const GenericTable = ({
  data = [],
  columns = [],
  loading = false,
  onDownload,
  showDownloadButton = true,
  downloadButtonText = "Download",
  rowKey = "id",
  pagination = false,
  size = "middle",
  bordered = true,
  showHeader = true,
  scroll = { x: "max-content" },
  className = "",
  onRow,
  rowSelection,
  expandable,
  // Expand functionality control
  enableExpand = true,
  // Infinite scroll props
  enableInfiniteScroll = false,
  pageSize = 20,
  onLoadMore,
  hasMore = true,
  infiniteScrollThreshold = 5,
  ...tableProps
}) => {
  const [displayData, setDisplayData] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [expandedRows, setExpandedRows] = useState(new Set());

  // Toggle row expansion
  const toggleRowExpansion = (recordKey) => {
    setExpandedRows(prev => {
      const newSet = new Set(prev);
      if (newSet.has(recordKey)) {
        newSet.delete(recordKey);
      } else {
        newSet.add(recordKey);
      }
      return newSet;
    });
  };

  // Initialize display data
  useEffect(() => {
   /* console.log("GenericTable - Data received:", data.length, "records");
    console.log("GenericTable - First record:", data[0]);
    console.log("GenericTable - Enable infinite scroll:", enableInfiniteScroll);*/

    if (enableInfiniteScroll) {
      const initialData = data.slice(0, pageSize);
      /*console.log(
      //  "GenericTable - Initial data for infinite scroll:",
        initialData.length
      );*/
      setDisplayData(initialData);
    } else {
      //console.log("GenericTable - Setting all data:", data.length);
      setDisplayData(data);
    }
  }, [data, enableInfiniteScroll, pageSize]);

  // Load more data for infinite scroll
  const loadMoreData = useCallback(async () => {
    if (!enableInfiniteScroll || isLoadingMore || !hasMore) return;

    setIsLoadingMore(true);

    if (onLoadMore) {
      try {
        await onLoadMore(currentPage + 1, pageSize);
        setCurrentPage((prev) => prev + 1);
      } catch (error) {
        //console.error("Error loading more data:", error);
      }
    } else {
      // Default behavior: load from existing data
      const startIndex = currentPage * pageSize;
      const endIndex = startIndex + pageSize;
      const newData = data.slice(startIndex, endIndex);

      if (newData.length > 0) {
        setDisplayData((prev) => [...prev, ...newData]);
        setCurrentPage((prev) => prev + 1);
      }
    }

    setIsLoadingMore(false);
  }, [
    enableInfiniteScroll,
    isLoadingMore,
    hasMore,
    onLoadMore,
    currentPage,
    pageSize,
    data,
  ]);

  // Handle scroll for infinite loading
  const handleScroll = useCallback(
    (e) => {
      const { target } = e;
      const { scrollTop, scrollHeight, clientHeight } = target;

      if (
        scrollHeight - scrollTop <=
        clientHeight + infiniteScrollThreshold * 50
      ) {
        loadMoreData();
      }
    },
    [loadMoreData, infiniteScrollThreshold]
  );

  // Default columns if none provided
  const defaultColumns = [
    {
      title: "Is Processed",
      dataIndex: "isProcessed",
      key: "isProcessed",
      align: "center",
      width: 100,
      render: (isProcessed, record, index) => (
        <div className="processed-cell">
          <img src="/green-tick.png" alt="Processed" />
        </div>
      ),
    },
    {
      title: "Script ID",
      dataIndex: "scriptId",
      key: "scriptId",
      width: 150,
      render: (text) => <div className="script-id">{text}</div>,
    },
    {
      title: (
        <div className="order-date-title">
          <span>Order Date</span>
          <span>(DD-MM-YYYY)</span>
        </div>
      ),
      dataIndex: "orderDate",
      key: "orderDate",
      width: 180,
      render: (date) => {
        //console.log("Order Date render:", date);
        return date || "-";
      },
    },
    {
      title: <div className="order-date-title"><span>Fill Date</span> <span>(DD-MM-YYYY)</span></div>,
      dataIndex: "fillDate",
      key: "fillDate",
      width: 180,
      render: (date) => {
        //console.log("Fill Date render:", date);
        return date || "-";
      },
    },
    {
      title: "Amount",
      dataIndex: "amount",
      key: "amount",
      width: 120,
      align: "right",
      render: (amount) => (
        <span className="amount">
          {new Intl.NumberFormat("en-US", {
            style: "currency",
            currency: "USD",
          }).format(amount)}
        </span>
      ),
    },
    {
      title: "Location",
      dataIndex: "location",
      key: "location",
      width: 120,
    },
    {
      title: "Time Taken",
      dataIndex: "timeTaken",
      key: "timeTaken",
      width: 120,
      align: "right",
      render: (timeTaken, record) => (
        <span className="time-taken">
          {new Intl.NumberFormat("en-US", {
            style: "currency",
            currency: "USD",
          }).format(timeTaken || record.amount)}
        </span>
      ),
    },
  ];

  const tableColumns = columns.length > 0 ? columns : defaultColumns;

  // Render expanded row details
  const renderExpandedContent = (record) => {
    //console.log("Record:", record);
    
    // Helper function to format currency values
    const formatCurrency = (value) => {
      if (value === null || value === undefined || value === '') return "n/a";
      return `$${Number(value).toLocaleString()}`;
    };
    
    // Helper function to format boolean values
    const formatBoolean = (value) => {
      if (value === null || value === undefined) return "n/a";
      return value ? "true" : "false";
    };
    
    // Helper function to format dates
    const formatDate = (value) => {
      if (!value) return "n/a";
      return value;
    };
    
    const details = [
      // Main table row data - using exact record properties
      { label: "Is Processed", value: formatBoolean(record.isProcessed) },
      { label: "Script ID", value: record.scriptId || "n/a" },
      { label: "Order Date", value: formatDate(record.orderDate) },
      { label: "Fill Date", value: formatDate(record.fillDate) },
      { label: "Amount", value: formatCurrency(record.amount) },
      { label: "Location", value: record.location || "n/a" },
      { label: "Time Taken", value: formatCurrency(record.timeTaken) },
    ];

    return (
      <div className={`expanded-row-content ${record['id'] % 2 === 0 ? 'even' : 'odd'}`}>
        <div className="details-grid">
          {details.map((detail, index) => (
            <div key={index} className="detail-item">
              <span className="detail-label">{detail.label}</span>
              <span className="detail-value">{detail.value}</span>
            </div>
          ))}
        </div>
      </div>
    );
  };

  // Enhanced scroll configuration for fixed header
  const enhancedScroll = {
    ...scroll,
    y: enableInfiniteScroll ? 400 : scroll.y, // Set fixed height for infinite scroll
  };

  return (
    <div className={`generic-table-container ${className}`}>
      {/* {showDownloadButton && onDownload && (
        <div className="table-header">
          <Button 
            type="primary" 
            icon={<DownloadOutlined />} 
            onClick={onDownload}
            className="download-btn"
          >
            {downloadButtonText}
          </Button>
        </div>
      )} */}

      <div
        className="table-scroll-container"
        onScroll={enableInfiniteScroll ? handleScroll : undefined}
      >
        <Table
          columns={tableColumns}
          dataSource={displayData}
          loading={loading}
          rowKey={rowKey}
          pagination={enableInfiniteScroll ? false : pagination}
          size={size}
          bordered={bordered}
          showHeader={showHeader}
          scroll={enhancedScroll}
          onRow={(record, index) => ({
            ...onRow?.(record, index),
            'data-row-index': index % 2 === 0 ? 'even' : 'odd',
            className: `table-row-${index % 2 === 0 ? 'even' : 'odd'}`
          })}
          rowSelection={rowSelection}
          expandable={enableExpand ? {
            expandedRowKeys: Array.from(expandedRows),
            onExpand: (expanded, record) => {
              const recordKey = record[rowKey];
              toggleRowExpansion(recordKey);
            },
            expandedRowRender: (record) => renderExpandedContent(record),
            expandRowByClick: false,
            expandIcon: ({ expanded, onExpand, record }) => {
              const isExpanded = expandedRows.has(record[rowKey]);
              return (
                <span
                  className="expand-icon"
                  onClick={(e) => {
                    e.stopPropagation();
                    onExpand(record, e);
                  }}
                  style={{ cursor: 'pointer' }}
                >
                  {isExpanded ? <DownOutlined /> : <RightOutlined />}
                </span>
              );
            },
            ...expandable
          } : undefined}
          className="generic-table"
          {...tableProps}
        />

        {enableInfiniteScroll && isLoadingMore && (
          <div className="infinite-scroll-loading">
            <Spin size="small" />
            <span>Loading more data...</span>
          </div>
        )}

        {enableInfiniteScroll && !hasMore && displayData.length > 0 && (
          <div className="infinite-scroll-end">
            <span>No more data to load</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default GenericTable;
