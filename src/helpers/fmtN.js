/** Format a number with fixed decimals, handling null/NaN. */
export const fmtN = (v, d = 1) => {
	if (v === null || v === undefined || Number.isNaN(v)) return 'NA';
	return v.toFixed(d);
};
