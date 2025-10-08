import React, { useState, useRef, useEffect } from 'react';
import './DateRangePicker.css';

const DateRangePicker = ({ startDate, endDate, onChange, placeholder = "Select Date Range" }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [tempStartDate, setTempStartDate] = useState(startDate || new Date());
  const [tempEndDate, setTempEndDate] = useState(endDate || new Date());
  const [isSelectingEnd, setIsSelectingEnd] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(startDate || new Date());
  const calendarRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (calendarRef.current && !calendarRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const formatDateRange = () => {
    if (!startDate || !endDate) return placeholder;
    const formatDate = (date) => {
      return date.toLocaleDateString('en-GB', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      });
    };
    return `${formatDate(startDate)} - ${formatDate(endDate)}`;
  };

  const handleDateClick = (date) => {
    if (!isSelectingEnd || !tempStartDate) {
      // Start selecting range
      setTempStartDate(date);
      setTempEndDate(date);
      setIsSelectingEnd(true);
    } else {
      // End selecting range
      if (date >= tempStartDate) {
        setTempEndDate(date);
        setIsSelectingEnd(false);
      } else {
        // If clicked date is before start date, make it the new start date
        setTempStartDate(date);
        setTempEndDate(date);
        setIsSelectingEnd(true);
      }
    }
  };

  const handleApply = () => {
    if (tempStartDate && tempEndDate) {
      onChange({
        startDate: tempStartDate,
        endDate: tempEndDate
      });
      setIsOpen(false);
      setIsSelectingEnd(false);
    }
  };

  const handleCancel = () => {
    setTempStartDate(startDate || new Date());
    setTempEndDate(endDate || new Date());
    setIsOpen(false);
    setIsSelectingEnd(false);
  };

  const generateCalendar = (year, month) => {
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startDate = firstDay.getDay();
    const daysInMonth = lastDay.getDate();

    const days = [];
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    // Add day headers
    dayNames.forEach(day => {
      days.push(
        <div key={day} className="day-header">
          {day}
        </div>
      );
    });

    // Add empty cells for days before the first day of the month
    for (let i = 0; i < startDate; i++) {
      days.push(<div key={`empty-${i}`} className="day empty"></div>);
    }

    // Add days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(year, month, day);
      const today = new Date();
      
      // Check if this date is in the selected range
      const isInRange = tempStartDate && tempEndDate && 
        date >= tempStartDate && date <= tempEndDate;
      
      // Check if this date is the start or end of selection
      const isStartDate = tempStartDate && 
        date.getDate() === tempStartDate.getDate() &&
        date.getMonth() === tempStartDate.getMonth() &&
        date.getFullYear() === tempStartDate.getFullYear();
      
      const isEndDate = tempEndDate && 
        date.getDate() === tempEndDate.getDate() &&
        date.getMonth() === tempEndDate.getMonth() &&
        date.getFullYear() === tempEndDate.getFullYear();

      const isToday = date.toDateString() === today.toDateString();

      days.push(
        <div
          key={day}
          className={`day ${isInRange ? 'in-range' : ''} ${isStartDate ? 'start-date' : ''} ${isEndDate ? 'end-date' : ''} ${isToday ? 'today' : ''}`}
          onClick={() => handleDateClick(date)}
        >
          {day}
        </div>
      );
    }

    return days;
  };

  const goToPreviousMonth = () => {
    const newDate = new Date(currentMonth);
    newDate.setMonth(newDate.getMonth() - 1);
    setCurrentMonth(newDate);
  };

  const goToNextMonth = () => {
    const newDate = new Date(currentMonth);
    newDate.setMonth(newDate.getMonth() + 1);
    setCurrentMonth(newDate);
  };

  const getNextMonth = () => {
    const nextMonth = new Date(currentMonth);
    nextMonth.setMonth(nextMonth.getMonth() + 1);
    return nextMonth;
  };

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  return (
    <div className="date-range-picker" ref={calendarRef}>
      <div 
        className="date-range-input"
        onClick={() => setIsOpen(!isOpen)}
      >
        <span>{formatDateRange()}</span>
        <span className="calendar-icon">📅</span>
      </div>
      
      {isOpen && (
        <div className="date-range-modal-overlay">
          <div className="date-range-modal">
            <div className="modal-header">
              <h3>Select Date Range</h3>
              <button 
                className="close-button"
                onClick={handleCancel}
              >
                ×
              </button> 
            </div>
            
            <div className="calendar-container">
              {/* First Month */}
              <div className="calendar-month">
                <div className="calendar-header">
                  <button onClick={goToPreviousMonth} className="nav-button">‹</button>
                  <span className="month-year">
                    {monthNames[currentMonth.getMonth()]} {currentMonth.getFullYear()}
                  </span>
                  <button onClick={goToNextMonth} className="nav-button">›</button>
                </div>
                
                <div className="calendar-grid">
                  {generateCalendar(currentMonth.getFullYear(), currentMonth.getMonth())}
                </div>
              </div>

              {/* Second Month */}
              <div className="calendar-month">
                <div className="calendar-header">
                  <button onClick={() => {
                    const prevMonth = new Date(currentMonth);
                    prevMonth.setMonth(prevMonth.getMonth() - 1);
                    setCurrentMonth(prevMonth);
                  }} className="nav-button">‹</button>
                  <span className="month-year">
                    {monthNames[getNextMonth().getMonth()]} {getNextMonth().getFullYear()}
                  </span>
                  <button onClick={() => {
                    const nextMonth = new Date(currentMonth);
                    nextMonth.setMonth(nextMonth.getMonth() + 2);
                    setCurrentMonth(nextMonth);
                  }} className="nav-button">›</button>
                </div>
                
                <div className="calendar-grid">
                  {generateCalendar(getNextMonth().getFullYear(), getNextMonth().getMonth())}
                </div>
              </div>
            </div>
            
            <div className="calendar-footer">
              <button onClick={handleCancel} className="cancel-btn">
                Cancel
              </button>
              <button 
                onClick={handleApply} 
                className="apply-btn"
                disabled={!tempStartDate || !tempEndDate}
              >
                Apply
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DateRangePicker;