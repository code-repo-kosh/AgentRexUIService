import React, { useState, useRef, useEffect } from "react";
import { Select } from "antd";
import { DownOutlined } from "@ant-design/icons";
import "./Filters.css";
import DefaultCalendar from "../Calendar/DefaultCalendar";
import MultiSelectFilter from "./MultiSelectFilter";

const { Option } = Select;

const Filters = ({ onDateRangeChange, onLocationChange, onStatusChange }) => {
  const [dateRange, setDateRange] = useState({
    startDate: new Date("2022-10-01"),
    endDate: new Date("2022-10-31"),
  });
  
  // State for DefaultCalendar component
  const [startDateReal, setStartDateReal] = useState(new Date("2022-10-01"));
  const [endDateReal, setEndDateReal] = useState(new Date("2022-10-31"));
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  
  const statuses = ["All Status", "Processed", "Not Processed"];
  const [selectedStatus, setSelectedStatus] = useState("All Status");

  const handleDateRangeChange = (newDateRange) => {
    setDateRange(newDateRange);
    onDateRangeChange(newDateRange);
  };
  
  const handleDateRangeSelect = (dateRange) => {
    if (dateRange && dateRange.startDate && dateRange.endDate) {
      setStartDateReal(dateRange.startDate);
      setEndDateReal(dateRange.endDate);
      setDateRange({
        startDate: dateRange.startDate,
        endDate: dateRange.endDate
      });
      onDateRangeChange({
        startDate: dateRange.startDate,
        endDate: dateRange.endDate
      });
    } else {
      console.warn('Invalid dateRange object provided:', dateRange);
    }
  };

  const handleStatusChange = (value) => {
    setSelectedStatus(value);
    onStatusChange(value);
  };

  return (
    <div className="filters">
      <div className="filter-group">
        {/* <label className="filter-label">Date Range</label> */}
        <DefaultCalendar
          startDateReal={startDateReal}
          endDateReal={endDateReal}
          setStartDateReal={setStartDateReal}
          setEndDateReal={setEndDateReal}
          handleDateRangeSelect={handleDateRangeSelect}
          handleDateReal={(date) => {
            if (date && date.startDate && date.endDate) {
              setStartDateReal(date.startDate);
              setEndDateReal(date.endDate);
            }
          }}
          dateValue={startDateReal}
          setMonthStatus={() => {}}
          setYearStatus={() => {}}
          startDateRealYearSelect={startDateReal}
          setStartDateRealYearSelect={setStartDateReal}
          setEndDateRealYearSelect={setEndDateReal}
          startDateRealMonthSelect={startDateReal}
          setStartDateRealMonthSelect={setStartDateReal}
          setEndDateRealMonthSelect={setEndDateReal}
          setStartDateRangeReal={() => startDateReal}
          setEndDateRangeReal={() => endDateReal}
          maxEndDateReal={new Date()}
          minStartDateReal={new Date("2020-01-01")}
          initialFocusedRange={[0, 0]}
          setInitialFocusedRange={() => {}}
          setIsCalendarOpen={setIsCalendarOpen}
          isCalendarOpen={isCalendarOpen}
        />
      </div>

      <MultiSelectFilter onLocationChange={onLocationChange} />

    </div>
  );
};

export default Filters;