/** Format p-value for display. */
export const fmtP = (p) => {
	if (p < 0.0001) return '<0.0001';
	return p.toFixed(4);
};
