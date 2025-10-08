import {
	Button,
	CalendarIcon,
	LeftArrowIcon,
	Modal,
	RightArrowIcon,
} from "@KoshentTech/design-system";
import { endOfDay, startOfDay } from "date-fns";
import dayjs from "dayjs";
import PropTypes from "prop-types";
import { useState } from "react";
import { DateRange } from "react-date-range";
// Mock Redux since store doesn't exist
// import { useSelector, useDispatch } from "react-redux";
import { Form } from "antd";
import withCalendarFeature from "./WithCalendar";
// Mock functions since store/actions and utils don't exist
const setFilterAction = () => {};
const monthsName = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
// Buttons component replaced with Ant Design Button

const currentYear = new Date().getFullYear();
const currentMonth = new Date().getMonth();
const RenderYear = (props) => {
	const { endYear, activeYear, onClick } = props;
	const Years = [];

	for (let i = 11; i >= 0; i--) {
		const year = endYear - i;

		Years.push(
			<div key={year} className="calendar-month-header-item">
				<button
					onClick={(e) => onClick(e, year)}
					className={`${
						Number(activeYear) === Number(year) ? "activeElement" : " "
					}`}
				>
					{year}
				</button>
			</div>,
		);
	}
	return Years;
};

const MonthYearCalendar = ({ setIsCalendarOpen, isCalendarOpen }) => {
	// Mock Redux functions since store doesn't exist
	const dispatch = () => {};
	const filter = { startDate: new Date(), endDate: new Date() };
	const [renderType, setRenderType] = useState("month");
	const [activeYear, setActiveYear] = useState(currentYear);
	const [activeMonth, setActiveMonth] = useState(currentMonth + 1);
	const [endYear, setEndYear] = useState(currentYear);

	const handleClickMonth = (e, i) => {
		setRenderType("month");
		setActiveMonth(i + 1);
	};

	const handleClickYear = (e, year) => {
		setActiveYear(year);
		setRenderType("year");
	};

	const closeDateRangeModal = () => {
		setIsCalendarOpen(false);
		setRenderType("month");
	};

	const handleRenderType = (type) => {
		setRenderType(type);
	};

	const getLastValidDateOfMonth = () => {
		const lastDayOfMonth = new Date(activeYear, activeMonth, 0);
		const today = new Date();

		// Check if today is less than or equal to the last day of the month
		if (today <= lastDayOfMonth) {
			return today;
		}
		return lastDayOfMonth;
	};

	const setDateRange = () => {
		const firstDayOfMonth = new Date(activeYear, activeMonth - 1, 1);
		const lastValidDateOfMonth = getLastValidDateOfMonth();

		dispatch(
			setFilterAction({
				...filter,
				startDate: startOfDay(firstDayOfMonth),
				endDate: endOfDay(lastValidDateOfMonth),
			}),
		);

		setIsCalendarOpen(false);
	};

	const onCalendarOpen = () => {
		setIsCalendarOpen(true);
	};

	return (
		<Form.Item style={{ whiteSpace: "nowrap", margin: 0 }}>
			<Button
				type="text"
				className="default-calender"
				onClick={onCalendarOpen}
				id="active-filter"
			>
				<span className="demo calendar-label">
					{dayjs(new Date(filter.startDate)).format("D MMM YYYY")} -{" "}
					{dayjs(new Date(filter.endDate)).format("D MMM YYYY")}
				</span>
				<CalendarIcon
					style={{
						fontSize: "1.5rem",
						color: "rgba(0, 0, 0, 0.6)",
					}}
				/>
			</Button>

			<Modal
				open={isCalendarOpen}
				centered
				width={664}
				maskClosable="false"
				closeIcon={false}
				footer={[
					<div
						className="flex justify-center p-5 border-t"
						key="calendar-buttons"
					>
						<Button
							style={{
								padding: "0.7em 2em",
								marginRight: "8px"
							}}
							className="new-cancel-btn"
							onClick={closeDateRangeModal}
						>
							Cancel
						</Button>
						<Button
							type="primary"
							style={{
								padding: "0.7em 2.9em"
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
					<div className="calendar-header-box">
						<div>
							<div className="current-month-year">
								<Button
									type="link"
									className="p-1"
									onClick={() => handleRenderType("month")}
								>
									{monthsName[activeMonth - 1]}
								</Button>
								<Button
									type="link"
									className="p-1"
									onClick={() => handleRenderType("year")}
								>
									{activeYear}
								</Button>
							</div>
						</div>
					</div>
					{renderType === "month" ? (
						<div className="calendar-month-header">
							{monthsName.map((month, i) => {
								return (
									<div key={month} className="calendar-month-header-item">
										<button
											onClick={(e) => handleClickMonth(e, i)}
											className={`${
												activeMonth === i + 1 ? "activeElement" : " "
											} ${
												activeYear === currentYear && currentMonth < i
													? "disabled-month"
													: ""
											}`}
											disabled={activeYear === currentYear && currentMonth < i}
										>
											{month}
										</button>
									</div>
								);
							})}
						</div>
					) : (
						<div className="calendar-years-container">
							<div className="slide-year-calendar">
								{/* eslint-disable-next-line */}
								<button
									onClick={() => setEndYear(endYear - 12)}
									className="arrow-icon"
								>
									<LeftArrowIcon />
								</button>
							</div>
							<div className="calendar-month-header">
								<RenderYear
									endYear={endYear}
									activeYear={activeYear}
									onClick={handleClickYear}
								/>
							</div>
							<div className="slide-year-calendar">
								{/* eslint-disable-next-line */}
								<button
									onClick={() => {
										const futureYear = endYear + 12;
										if (futureYear > currentYear) {
											setEndYear(currentYear);
										} else {
											setEndYear(futureYear);
										}
									}}
									className="arrow-icon"
								>
									<RightArrowIcon />
								</button>
							</div>
						</div>
					)}
				</div>
			</Modal>
		</Form.Item>
	);
};

MonthYearCalendar.propTypes = {
	isCalendarOpen: PropTypes.bool,
	setIsCalendarOpen: PropTypes.func,
};

export default withCalendarFeature(MonthYearCalendar);
