/* eslint-disable react/prop-types */
import { addDays } from "date-fns";
import dayjs from "dayjs";
import React, { useEffect, useState } from "react";
// Mock Redux since store doesn't exist
// import { useSelector } from "react-redux";

const withCalendarFeature = (Component) => {
	const WrapperComponent = (props) => {
		// Mock Redux data since store doesn't exist
		const realStartDate = new Date();
		const realEndDate = new Date();
		const allDateFilterType = [];
		const [startDateReal, setStartDateReal] = useState(realStartDate);
		const [endDateReal, setEndDateReal] = useState(realEndDate);

		const [minStartDateReal, setMinStartDateReal] = useState(undefined);
		const [maxEndDateReal, setMaxEndDateReal] = useState(new Date());
		const [readOnlyValueReal, setReadOnlyValueReal] = useState(false);
		const [monthStatus, setMonthStatus] = useState(false);
		const [yearStatus, setYearStatus] = useState(false);
		const [checkDateRangeSelection, setCheckDateRangeSelection] =
			useState(false);
		const [dateValue, setdateValue] = useState("Other Durations");

		const [startDateRealYearSelect, setStartDateRealYearSelect] =
			useState(startDateReal);
		const [endDateRealYearSelect, setEndDateRealYearSelect] =
			useState(startDateReal);

		const [startDateRealMonthSelect, setStartDateRealMonthSelect] = useState(
			startDateRealYearSelect,
		);
		const [endDateRealMonthSelect, setEndDateRealMonthSelect] = useState(
			startDateRealYearSelect,
		);
		// Mock filter since Redux store doesn't exist
		const filter = { startDate: new Date(), endDate: new Date() };
		const [isCalendarOpen, setIsCalendarOpen] = useState(false);
		const [initialFocusedRange, setInitialFocusedRange] = useState([0, 0]);

		const handleStartDate = (range) => {
			if (checkDateRangeSelection && monthStatus) {
				return startDateReal;
			}
			if (checkDateRangeSelection && yearStatus) {
				return endDateReal;
			}
			return range.selection.startDate;
		};
		const handleDateRangeSelect = (range) => {
			setStartDateReal(handleStartDate(range));
			setEndDateReal(range.selection.endDate);
			setCheckDateRangeSelection(!checkDateRangeSelection);
			setMonthStatus(false);
			setYearStatus(false);
		};

		const handleDateReal = (e) => {
			const name = e;
			const date = allDateFilterType[name];
			const startDate = new Date(date?.start.split("-").reverse().join("-"));
			const endDate = new Date(date?.end.split("-").reverse().join("-"));
			if (name === "Other Durations") {
				setStartDateReal(new Date());
				setEndDateReal(new Date());
				setMinStartDateReal(undefined);
				setMaxEndDateReal(addDays(new Date(), 0));
				setReadOnlyValueReal(false);
				setdateValue(name);
			} else {
				setStartDateReal(startDate);
				setEndDateReal(endDate);
				setMinStartDateReal(startDate);
				setMaxEndDateReal(endDate);
				setReadOnlyValueReal(true);
				setdateValue(name);
			}
		};

		const setStartDateRangeReal = () => {
			if (monthStatus) {
				return startDateRealMonthSelect;
			}
			if (yearStatus) {
				return startDateRealYearSelect;
			}
			return startDateReal;
		};

		const setEndDateRangeReal = () => {
			if (monthStatus) {
				return endDateRealMonthSelect;
			}
			if (yearStatus) {
				return endDateRealYearSelect;
			}
			return endDateReal;
		};

		useEffect(() => {
			if (
				!isCalendarOpen &&
				dayjs(new Date(filter.endDate)).format("MMM DD, YYYY") ===
					dayjs(new Date(filter.startDate)).format("MMM DD, YYYY")
			) {
				setInitialFocusedRange([0, 0]);
			}
		}, [isCalendarOpen]);

		return (
			<Component
				{...props}
				setStartDateRangeReal={setStartDateRangeReal}
				setEndDateRangeReal={setEndDateRangeReal}
				startDateReal={startDateReal}
				endDateReal={endDateReal}
				minStartDateReal={minStartDateReal}
				maxEndDateReal={maxEndDateReal}
				handleDateReal={handleDateReal}
				setStartDateReal={setStartDateReal}
				setEndDateReal={setEndDateReal}
				readOnlyValueReal={readOnlyValueReal}
				dateValue={dateValue}
				handleDateRangeSelect={handleDateRangeSelect}
				setCheckDateRangeSelection={setCheckDateRangeSelection}
				checkDateRangeSelection={checkDateRangeSelection}
				setMonthStatus={setMonthStatus}
				setYearStatus={setYearStatus}
				startDateRealYearSelect={startDateRealYearSelect}
				setStartDateRealYearSelect={setStartDateRealYearSelect}
				setEndDateRealYearSelect={setEndDateRealYearSelect}
				startDateRealMonthSelect={startDateRealMonthSelect}
				setStartDateRealMonthSelect={setStartDateRealMonthSelect}
				setEndDateRealMonthSelect={setEndDateRealMonthSelect}
				setInitialFocusedRange={setInitialFocusedRange}
				initialFocusedRange={initialFocusedRange}
				isCalendarOpen={isCalendarOpen}
				setIsCalendarOpen={setIsCalendarOpen}
			/>
		);
	};

	return WrapperComponent;
};

export default withCalendarFeature;
