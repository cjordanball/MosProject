/** Sort numbers ascending (avoid JS default lexicographic sort). */
export const sortNum = (arr) => {
	return [...arr].sort((a, b) => a - b);
};
