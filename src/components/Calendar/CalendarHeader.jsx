import { Dropdown } from "antd";
import dayjs from "dayjs";
import PropTypes from "prop-types";
// Mock Redux since store doesn't exist
// import { useSelector } from "react-redux";

const CalendarHeader = ({
	startDate,
	endDate,
	handleDate,
	dateValue,
	paddingValue,
	borderTopLeftRadiusValue,
	borderTopRightRadiusValue,
}) => {
	// Mock allDateFilterType since Redux store doesn't exist
	const allDateFilterType = [];

	return (
		<div
			style={{
				padding: paddingValue,
				borderTopLeftRadius: borderTopLeftRadiusValue,
				borderTopRightRadius: borderTopRightRadiusValue,
			}}
			className="calendar-header"
		>
			<div className="date-box-wraper">
				<div className="date-box">
					<p>
						{startDate ? dayjs(new Date(startDate)).format("D MMM YYYY") : ""}
					</p>
				</div>
				<p
					style={{
						display: "flex",
						alignItems: "center",
						padding: "0 0.5rem",
					}}
				>
					-
				</p>
				<div className="date-box">
					<p>{endDate ? dayjs(new Date(endDate)).format("D MMM YYYY") : ""}</p>
				</div>
			</div>
			{Object.keys(allDateFilterType || {}).length ? (
				<div>
					<Dropdown
						scrolling
						options={[
							{
								key: "other_durations",
								text: "Other Durations",
								value: "Other Durations",
								content: "Other Durations",
							},
						].concat(
							Object.keys(allDateFilterType).map((type) => ({
								key: type,
								text: type,
								value: type,
								content: type,
							})),
						)}
						className="date-dropdown"
						value={dateValue}
						onChange={(e) => handleDate(e)}
					/>
				</div>
			) : null}
		</div>
	);
};

CalendarHeader.propTypes = {
	startDate: PropTypes.oneOfType([
		PropTypes.instanceOf(Date),
		PropTypes.string,
	]),
	endDate: PropTypes.oneOfType([PropTypes.instanceOf(Date), PropTypes.string]),
	dateValue: PropTypes.string,
	handleDate: PropTypes.func,
	paddingValue: PropTypes.string,
	borderTopLeftRadiusValue: PropTypes.string,
	borderTopRightRadiusValue: PropTypes.string,
};
export default CalendarHeader;
