import { mean } from './mean.js';

/** Standard deviation (population, not sample — matches numpy default). */
export const std = (arr) => {
	const m = mean(arr);
	return Math.sqrt(arr.reduce((s, v) => s + (v - m) ** 2, 0) / arr.length);
};
