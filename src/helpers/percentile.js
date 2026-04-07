import { sortNum } from './sortNum.js';

/**
 * Percentile (linear interpolation, matches numpy default).
 * @param {number[]} arr - Input array
 * @param {number} p - Percentile (0-100)
 */
export const percentile = (arr, p) => {
	const s = sortNum(arr);
	const idx = (p / 100) * (s.length - 1);
	const lo = Math.floor(idx);
	const hi = Math.ceil(idx);
	if (lo === hi) return s[lo];
	return s[lo] + (idx - lo) * (s[hi] - s[lo]);
};
