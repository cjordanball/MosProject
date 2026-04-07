import { mean } from '../helpers/mean.js';
import { std } from '../helpers/stdDev.js';
import { normCDF } from './normalCDF.js';

// ---------- POINT-BISERIAL CORRELATION ----------

/**
 * Point-biserial correlation between a binary variable and a continuous variable.
 * Equivalent to Pearson's r when one variable is dichotomous.
 *
 * @param {number[]} binary - Array of 0s and 1s
 * @param {number[]} continuous - Array of continuous values
 * @returns {{ r: number, p: number }}
 */
export const pointBiserialR = (binary, continuous) => {
	const n = binary.length;
	// Split continuous by binary group
	const g0 = [],
		g1 = [];
	for (let i = 0; i < n; i++) {
		if (binary[i] === 1) g1.push(continuous[i]);
		else g0.push(continuous[i]);
	}
	const n0 = g0.length,
		n1 = g1.length;
	const m0 = mean(g0),
		m1 = mean(g1);
	const sAll = std(continuous); // population std
	if (sAll === 0) return { r: 0, p: 1 };

	// r_pb = (M1 - M0) / s_total * sqrt(n0 * n1 / n^2)
	const r = ((m1 - m0) / sAll) * Math.sqrt((n0 * n1) / (n * n));

	// t-test for significance
	const t = r * Math.sqrt((n - 2) / (1 - r * r));
	// Two-sided p-value using normal approximation (adequate for n > 20)
	const p = 2 * (1 - normCDF(Math.abs(t)));

	return { r, p };
};
