import { lnChoose } from './lnChoose.js';

// ---------- FISHER'S EXACT TEST ----------

/**
 * Fisher's exact test for a 2×2 contingency table.
 *
 * Table layout:
 *     [[a, b],    a = group1 & outcome+, b = group1 & outcome-
 *      [c, d]]    c = group2 & outcome+, d = group2 & outcome-
 *
 * Algorithm:
 *   Uses the hypergeometric distribution. For each possible table with the
 *   same marginal totals, compute P(table). The two-sided p-value sums
 *   probabilities of all tables as extreme or more extreme than observed.
 *
 * @returns {{ oddsRatio: number, p: number, ciLow: number, ciHigh: number }}
 */
export const fisherExact = (table) => {
	const a = table[0][0],
		b = table[0][1];
	const c = table[1][0],
		d = table[1][1];
	const n = a + b + c + d;
	const r1 = a + b; // row 1 total
	const r2 = c + d; // row 2 total
	const c1 = a + c; // col 1 total
	const c2 = b + d; // col 2 total

	// Odds ratio
	let oddsRatio;
	if (b === 0 || c === 0) {
		oddsRatio = Infinity;
	} else if (a === 0 || d === 0) {
		oddsRatio = 0;
	} else {
		oddsRatio = (a * d) / (b * c);
	}

	// Hypergeometric probability of observing exactly 'k' in cell (0,0)
	// given fixed marginals: P(X=k) = C(c1,k) * C(c2, r1-k) / C(n, r1)
	function hypergeomLogP(k) {
		return lnChoose(c1, k) + lnChoose(c2, r1 - k) - lnChoose(n, r1);
	}

	// Compute p-value: sum of all tables with P <= P(observed)
	const observedLogP = hypergeomLogP(a);
	const kMin = Math.max(0, r1 - c2);
	const kMax = Math.min(r1, c1);
	let pValue = 0;
	for (let k = kMin; k <= kMax; k++) {
		const logP = hypergeomLogP(k);
		// Include if this table is as extreme or more extreme
		if (logP <= observedLogP + 1e-10) {
			// small epsilon for float comparison
			pValue += Math.exp(logP);
		}
	}
	pValue = Math.min(pValue, 1.0);

	// 95% CI for odds ratio (Woolf logit method)
	let ciLow = NaN,
		ciHigh = NaN;
	if (a > 0 && b > 0 && c > 0 && d > 0) {
		const seLnOR = Math.sqrt(1 / a + 1 / b + 1 / c + 1 / d);
		ciLow = Math.exp(Math.log(oddsRatio) - 1.96 * seLnOR);
		ciHigh = Math.exp(Math.log(oddsRatio) + 1.96 * seLnOR);
	}

	return { oddsRatio, p: pValue, ciLow, ciHigh };
};
