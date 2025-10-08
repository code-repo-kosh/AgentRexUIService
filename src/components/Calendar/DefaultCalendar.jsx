/* eslint-disable jsx-a11y/control-has-associated-label */
import { Modal, Button } from "antd";
import { LeftOutlined, RightOutlined } from "@ant-design/icons";
import { endOfDay, startOfDay } from "date-fns";
import dayjs from "dayjs";
import PropTypes from "prop-types";
import { useState } from "react";
import { DateRange } from "react-date-range";
import "react-date-range/dist/styles.css"; // main style file
import "react-date-range/dist/theme/default.css"; // theme css file
import { enUS } from "date-fns/locale";
import CalendarHeader from "./CalendarHeader";
import withCalendarFeature from "./WithCalendar";
import "./DefaultCalendar.css";
import "./styles.css";

// Mock data and functions since store/actions and utils don't exist
const monthsName = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];
const setFilterAction = () => {}; // Mock function

const currentYear = new Date().getFullYear();
const currentMonth = new Date().getMonth();
const RenderYear = (props) => {
  const { endYear, activeYear, onClick } = props;
  const Years = [];

  for (let i = 11; i >= 0; i--) {
    const year = endYear - i;

    Years.push(
      <div key={year}>
        <button
          onClick={(e) => onClick(e, year)}
          className={`year-calendar-button ${
            Number(activeYear) === Number(year) ? "activeElement" : " "
          }`}
        >
          {year}
        </button>
      </div>
    );
  }
  return Years;
};

const DefaultCalendar = ({
  startDateReal,
  endDateReal,
  setStartDateReal,
  setEndDateReal,
  handleDateReal,
  handleDateRangeSelect,
  readOnlyValueReal,
  dateValue,
  setMonthStatus,
  setYearStatus,
  startDateRealYearSelect,
  setStartDateRealYearSelect,
  setEndDateRealYearSelect,
  startDateRealMonthSelect,
  setStartDateRealMonthSelect,
  setEndDateRealMonthSelect,
  setStartDateRangeReal,
  setEndDateRangeReal,
  fetchData,
  tableType,
  maxEndDateReal,
  minStartDateReal,
  initialFocusedRange,
  setInitialFocusedRange,
  setIsCalendarOpen,
  isCalendarOpen,
}) => {
  // Mock Redux dependencies since store doesn't exist
  const dispatch = () => {}; // Mock dispatch function
  const appRoute = "/dashboard"; // Mock app route
  
  // Use actual state values instead of hardcoded filter
  const filter = {
    startDate: startDateReal || new Date(),
    endDate: endDateReal || new Date(),
  };
  
  // Ensure we have valid dates for the component
  const safeStartDate = startDateReal || new Date();
  const safeEndDate = endDateReal || new Date();
  const [showMonth, setShowMonth] = useState(false);
  const [showYear, setShowYear] = useState(false);
  const [activeYear, setActiveYear] = useState(currentYear);
  const [endYear, setEndYear] = useState(currentYear);
  const [activeMonth, setActiveMonth] = useState(currentMonth + 1);
  
  // Local state for date selection in calendar
  const [selectedStartDate, setSelectedStartDate] = useState(safeStartDate);
  const [selectedEndDate, setSelectedEndDate] = useState(safeEndDate);

  const handleClickMonth = (e, i) => {
    const selectMonth = i < 9 ? `0${i + 1}` : `${i + 1}`;
    const startDate = new Date(
      `${dayjs(startDateRealYearSelect).format("YYYY")}-${selectMonth}-"01"`
    );
    setMonthStatus(true);
    setStartDateRealMonthSelect(startDate);
    setEndDateRealMonthSelect(startDate);

    setActiveMonth(i + 1);
    setShowMonth(false);
  };

  const handleClickYear = (e, year) => {
    const startDate = new Date(
      `${year}-${dayjs(new Date(startDateRealMonthSelect)).format("MM")}-"01"`
    );
    setYearStatus(true);
    setStartDateRealMonthSelect(startDate);
    setEndDateRealMonthSelect(startDate);
    setStartDateRealYearSelect(startDate);
    setEndDateRealYearSelect(startDate);

    setActiveYear(year);
    setShowYear(false);
  };

  const handleClickShowMonth = () => {
    setShowMonth(!showMonth);
    setShowYear(false);
  };
  const handleClickShowYear = () => {
    setShowYear(!showYear);
    setShowMonth(false);
  };

  const onCalendarOpen = () => {
    setIsCalendarOpen(true);
    // Initialize selected dates with current values
    setSelectedStartDate(safeStartDate);
    setSelectedEndDate(safeEndDate);
  };

  // Handle date range selection in the calendar
  const handleDateRangeChange = (ranges) => {
    if (ranges && ranges.selection) {
      const { startDate, endDate } = ranges.selection;
      if (startDate && endDate) {
        setSelectedStartDate(startDate);
        setSelectedEndDate(endDate);
      }
    }
  };

  const setDateRange = () => {
    // Use the dates selected in the calendar
    const finalStartDate = startOfDay(selectedStartDate);
    const finalEndDate = endOfDay(selectedEndDate);
    
    // Update the state with selected dates
    setStartDateReal(finalStartDate);
    setEndDateReal(finalEndDate);
    
    // Call the date change handler if provided
    // if (handleDateRangeSelect) {
    //   handleDateRangeSelect({
    //     startDate: finalStartDate,
    //     endDate: finalEndDate
    //   });
    // }
    
    // Close the calendar
    setIsCalendarOpen(false);
    setShowMonth(false);
    setShowYear(false);
  };

  const closeDateRangeModal = () => {
    setIsCalendarOpen(false);
    setShowMonth(false);
    setShowYear(false);
    // Reset to current state values (don't change the dates)
    setStartDateReal(safeStartDate);
    setEndDateReal(safeEndDate);
  };

  return (
    // <Form.Item style={{ whiteSpace: "nowrap", margin: 0 }}>
    <div>
      <button
        type="text"
        className="default-calender"
        onClick={onCalendarOpen}
        id="active-filter"
      >
        <span className="demo calendar-label">
          {dayjs(new Date(filter.startDate)).format("D MMM YYYY")} -{" "}
          {dayjs(new Date(filter.endDate)).format("D MMM YYYY")}
        </span>
        <img src="/calender.svg" alt="calendar" className="calendar-icon" />
      </button>
      <Modal
        open={isCalendarOpen}
        centered
        width={664}
        maskClosable={false}
        closeIcon={false}
        footer={[
          <div className="calendar-buttons-container" key="calendar-buttons">
            <Button
              style={{
                padding: "0.7em 2em",
                marginRight: "8px",
              }}
              className="new-cancel-btn"
              onClick={closeDateRangeModal}
            >
              Cancel
            </Button>
            <Button
              type="primary"
              style={{
                padding: "0.7em 2.9em",
              }}
              className="new-ok-btn"
              onClick={setDateRange}
            >
              Ok
            </Button>
          </div>,
        ]}
        className="intldemo_new_calender new_calender"
        onOpen={() => setIsCalendarOpen(true)}
      >
        <div>
          <CalendarHeader
            borderTopLeftRadiusValue="1rem"
            borderTopRightRadiusValue="1rem"
            paddingValue="1rem"
            handleDate={handleDateReal}
            startDate={startDateReal}
            endDate={endDateReal}
            dateValue={dateValue}
          />
          <div>
            <div id="calendar-header-container">
              <div className="calendar-header-box">
                <div id="calendar-header">
                  <div className="monthnames">
                    <button
                      disabled={readOnlyValueReal}
                      onClick={handleClickShowMonth}
                    />
                    <button
                      disabled={readOnlyValueReal}
                      onClick={handleClickShowYear}
                    />
                  </div>
                  <div className="monthnames">
                    <button
                      disabled={readOnlyValueReal}
                      onClick={handleClickShowMonth}
                    />
                    <button
                      disabled={readOnlyValueReal}
                      onClick={handleClickShowYear}
                    />
                  </div>
                </div>
              </div>
              <div
                style={{
                  display: `${showMonth ? "block" : "none"}`,
                }}
              >
                <div id="month-calendar">
                  {monthsName.map((month, i) => {
                    return (
                      <div key={month}>
                        <button
                          onClick={(e) => handleClickMonth(e, i)}
                          className={`month-calendar-button ${
                            activeMonth === i + 1 ? "activeElement" : " "
                          }`}
                        >
                          {month}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
              <div
                style={{
                  display: `${showYear ? "block" : "none"}`,
                }}
              >
                <div id="year-calendar">
                  <div className="slide-year-calendar">
                    <Button onClick={() => setEndYear(endYear - 12)}>
                      <LeftOutlined />
                    </Button>
                  </div>
                  <div className="year-calendar-box">
                    <RenderYear
                      endYear={endYear}
                      activeYear={activeYear}
                      onClick={handleClickYear}
                    />
                  </div>
                  <div className="slide-year-calendar">
                    <Button
                      onClick={() => {
                        const futureYear = endYear + 12;
                        if (futureYear > currentYear) {
                          setEndYear(currentYear);
                        } else {
                          setEndYear(futureYear);
                        }
                      }}
                    >
                      <RightOutlined />
                    </Button>
                  </div>
                </div>
              </div>
            </div>
            <DateRange
              onChange={handleDateRangeChange}
              showSelectionPreview
              moveRangeOnFirstSelection={false}
              minDate={minStartDateReal}
              maxDate={maxEndDateReal}
              months={2}
              ranges={[
                {
                  startDate: selectedStartDate,
                  endDate: selectedEndDate,
                  key: "selection",
                },
              ]}
              direction="horizontal"
              onRangeFocusChange={(focusedRange) => {
                if (!isCalendarOpen) {
                  setInitialFocusedRange([0, 0]);
                } else {
                  setInitialFocusedRange(focusedRange);
                }
              }}
              focusedRange={initialFocusedRange}
              locale={enUS}
            />
          </div>
        </div>
      </Modal>
    </div>
  );
};

DefaultCalendar.propTypes = {
  startDateReal: PropTypes.oneOfType([
    PropTypes.instanceOf(Date),
    PropTypes.string,
  ]),
  endDateReal: PropTypes.oneOfType([
    PropTypes.instanceOf(Date),
    PropTypes.string,
  ]),
  setStartDateReal: PropTypes.func,
  setEndDateReal: PropTypes.func,
  handleDateReal: PropTypes.func,
  readOnlyValueReal: PropTypes.bool,
  dateValue: PropTypes.string,
  handleDateRangeSelect: PropTypes.func,
  setMonthStatus: PropTypes.func,
  setYearStatus: PropTypes.func,
  startDateRealYearSelect: PropTypes.object,
  setStartDateRealYearSelect: PropTypes.func,
  setEndDateRealYearSelect: PropTypes.func,
  startDateRealMonthSelect: PropTypes.object,
  setStartDateRealMonthSelect: PropTypes.func,
  setEndDateRealMonthSelect: PropTypes.func,
  setStartDateRangeReal: PropTypes.func,
  setEndDateRangeReal: PropTypes.func,
  fetchData: PropTypes.func,
  tableType: PropTypes.string,
  minStartDateReal: PropTypes.object,
  maxEndDateReal: PropTypes.object,
  initialFocusedRange: PropTypes.array,
  setInitialFocusedRange: PropTypes.func,
  isCalendarOpen: PropTypes.bool,
  setIsCalendarOpen: PropTypes.func,
};

export default withCalendarFeature(DefaultCalendar);
