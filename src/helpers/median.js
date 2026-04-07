import { sortNum } from './sortNum.js';

/** Median. */
export const median = (arr) => {
	const s = sortNum(arr);
	const mid = Math.floor(s.length / 2);
	return s.length % 2 !== 0 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
};
