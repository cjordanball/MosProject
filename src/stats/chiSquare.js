import { gammaCDF } from './gammaCDF.js';

// ---------- CHI-SQUARE TEST ----------

/**
 * Chi-square test of independence for an R×C contingency table.
 *
 * @param {number[][]} observed - 2D array of observed counts
 * @returns {{ chi2: number, df: number, p: number, expected: number[][] }}
 */
export const chiSquareTest = (observed) => {
	const nRows = observed.length;
	const nCols = observed[0].length;
	const total = observed.flat().reduce((s, v) => s + v, 0);

	// Row and column totals
	const rowTotals = observed.map((row) => row.reduce((s, v) => s + v, 0));
	const colTotals = [];
	for (let j = 0; j < nCols; j++) {
		colTotals.push(observed.reduce((s, row) => s + row[j], 0));
	}

	// Expected frequencies
	const expected = [];
	let chi2 = 0;
	for (let i = 0; i < nRows; i++) {
		expected.push([]);
		for (let j = 0; j < nCols; j++) {
			const e = (rowTotals[i] * colTotals[j]) / total;
			expected[i].push(e);
			chi2 += (observed[i][j] - e) ** 2 / e;
		}
	}

	const df = (nRows - 1) * (nCols - 1);

	// P-value from chi-square distribution using regularized incomplete gamma
	const p = 1 - gammaCDF(chi2, df);

	return { chi2, df, p, expected };
};
