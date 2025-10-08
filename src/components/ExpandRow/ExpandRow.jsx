import PropTypes from "prop-types";
import React from "react";
import {
	checkRowSequence,
	chunk,
	formatDataWithCustomMapping,
	formatValue,
	toPascalCase,
} from "../../utils/formattingUtil";
import { viTransactionCustomMappings } from "../VI/Config/columns";
import "./ExpandRow.css";
import { TENANTS, viTenants } from "../../utils/constants";

const ExpandRow = ({ rows }) => {
	const { index } = rows;
	const nonIncludedKeys = ["index", "pagination_total_rows"];
	const subDomain = window.location.hostname.split(".")[0];

	const arr = [];
	const getData = () => {
		const rowData = rows.original || rows;
		Object.keys(rowData)
			.filter((ele) => !nonIncludedKeys.includes(ele))
			.forEach((ele) => {
				arr.push({
					key: ele,
					value: formatValue(rowData[ele]),
				});
			});
		return arr;
	};

	const data = getData();

	// Get the formatted object
	const formattedObject = formatDataWithCustomMapping(
		data,
		viTransactionCustomMappings[0],
	);

	// Convert the formatted object back to an array of key-value pair objects
	const arrayResult = Object.entries(formattedObject).map(([key, value]) => ({
		key,
		value,
	}));

	const result = [];
	const formatdata = arrayResult.map((elm) => {
		result.push({
			key: elm.key,
			value: formatValue(elm.value),
		});
		return result;
	});

	const refactorData = viTenants.includes(TENANTS(subDomain)) ? result : data;
	return (
		<div
			style={{
				backgroundColor: `${
					checkRowSequence(index) ? "rgb(248, 249, 250)" : "white"
				}`,
			}}
			className="expand-row-container"
		>
			{refactorData?.map((elm) => {
				return (
					<div className="expand-row-item" key={elm.key}>
						{viTenants.includes(TENANTS(subDomain)) ? (
							<h1>{elm.key}</h1>
						) : (
							<h1>{toPascalCase(elm.key)}</h1>
						)}
						<p>
							{elm.value && typeof elm.value === "object"
								? JSON.stringify(elm.value, null, 2)
								: elm.value}
						</p>
					</div>
				);
			})}
		</div>
	);
};
ExpandRow.propTypes = {
	rows: PropTypes.object,
};

export default ExpandRow;
