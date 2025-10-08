import { Button, Modal, CalendarIcon } from "@KoshentTech/design-system";
import { endOfDay, startOfDay } from "date-fns";
import dayjs from "dayjs";
import { useEffect, useState } from "react";
import { DateRange } from "react-date-range";
// Mock Redux since store doesn't exist
// import { useDispatch, useSelector } from "react-redux";
import { Form } from "antd";
// Mock function since store/actions doesn't exist
const setFilterAction = () => {};
// Buttons component replaced with Ant Design Button

const SingleMonthCalendar = () => {
	// Mock Redux functions since store doesn't exist
	const dispatch = () => {};
	const appRoute = "/dashboard";
	const filter = { startDate: new Date(), endDate: new Date() };
	const [isCalendarOpen, setIsCalendarOpen] = useState(false);
	const realStartDate = new Date();
	const realEndDate = new Date();
	const [startDateReal, setStartDateReal] = useState(realStartDate);
	const [endDateReal, setEndDateReal] = useState(realEndDate);
	const [initialFocusedRange, setInitialFocusedRange] = useState([0, 0]);

	const handleDateRangeSelect = (range) => {
		const startDateNew = range.selection.startDate;
		const endDateNew = range.selection.endDate;
		setStartDateReal(startDateNew);

		if (startDateNew.getMonth() !== endDateNew.getMonth()) {
			const lastDayOfMonth = new Date(
				startDateNew.getFullYear(),
				startDateNew.getMonth() + 1,
				0,
			);
			setEndDateReal(lastDayOfMonth);
		} else {
			setEndDateReal(endDateNew);
		}
	};

	const onCalendarOpen = () => {
		setIsCalendarOpen(true);
	};
	const setDateRange = () => {
		dispatch(
			setFilterAction({
				...filter,
				startDate: startOfDay(startDateReal),
				endDate: endOfDay(endDateReal),
			}),
		);
		setIsCalendarOpen(false);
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

	return appRoute !== "/setup" ? (
		<Form.Item style={{ whiteSpace: "nowrap", margin: 0 }}>
			<Button
				type="text"
				className="default-calender h-default"
				onClick={onCalendarOpen}
				id="active-filter"
			>
				<span className="calendar-label">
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
				className="new_calender single_calendar"
				onOpen={() => setIsCalendarOpen(true)}
				open={isCalendarOpen}
				centered
				width="auto"
				maskClosable={false}
				closeIcon={false}
				footer={[
					<div className="flex justify-center p-5 border-t">
						<Button
							style={{
								padding: "0.7em 2em",
								marginRight: "8px"
							}}
							className="new-cancel-btn"
							onClick={() => setIsCalendarOpen(false)}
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
			>
				<DateRange
					onChange={handleDateRangeSelect}
					showSelectionPreview
					moveRangeOnFirstSelection={false}
					maxDate={new Date()}
					months={1}
					ranges={[
						{
							startDate: startDateReal,
							endDate: endDateReal,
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
				/>
			</Modal>
		</Form.Item>
	) : (
		" "
	);
};

export default SingleMonthCalendar;
