/** Arithmetic mean. */
export const mean = (arr) => {
	return arr.reduce((s, v) => s + v, 0) / arr.length;
};
