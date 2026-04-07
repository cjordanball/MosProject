import { normCDF } from './normalCDF.js';

// ---------- MANN-WHITNEY U TEST ----------

/**
 * Mann-Whitney U test (two-sided).
 *
 * Algorithm:
 *   1. Pool both samples and rank all observations.
 *   2. U = sum of ranks of sample 1 - n1*(n1+1)/2
 *   3. Under H0, E(U) = n1*n2/2, Var(U) = n1*n2*(n1+n2+1)/12
 *      (with tie correction applied to variance).
 *   4. z = (U - E(U)) / sqrt(Var(U)), p = 2 * (1 - Φ(|z|))
 *
 * @returns {{ U: number, p: number, pOneSided: number, r: number }}
 *   U = test statistic, p = two-sided p-value,
 *   pOneSided = P(sample1 > sample2), r = rank-biserial correlation
 */
export const mannWhitneyU = (sample1, sample2) => {
	const n1 = sample1.length,
		n2 = sample2.length;

	// Combine and rank
	const combined = [];
	for (let i = 0; i < n1; i++) combined.push({ val: sample1[i], group: 1 });
	for (let i = 0; i < n2; i++) combined.push({ val: sample2[i], group: 2 });
	combined.sort((a, b) => a.val - b.val);

	// Assign ranks with tie averaging
	const N = combined.length;
	const ranks = new Array(N);
	let i = 0;
	while (i < N) {
		let j = i;
		// Find all tied values
		while (j < N && combined[j].val === combined[i].val) j++;
		// Average rank for this tie group (ranks are 1-based)
		const avgRank = (i + 1 + j) / 2;
		for (let k = i; k < j; k++) ranks[k] = avgRank;
		i = j;
	}

	// Sum of ranks for sample 1
	let R1 = 0;
	for (let k = 0; k < N; k++) {
		if (combined[k].group === 1) R1 += ranks[k];
	}

	const U = R1 - (n1 * (n1 + 1)) / 2;
	const EU = (n1 * n2) / 2;

	// Tie correction for variance
	// Count tie group sizes
	const tieCounts = [];
	i = 0;
	while (i < N) {
		let j = i;
		while (j < N && combined[j].val === combined[i].val) j++;
		if (j - i > 1) tieCounts.push(j - i);
		i = j;
	}
	let tieCorrection = 0;
	for (const t of tieCounts) tieCorrection += t * t * t - t;
	const varU =
		((n1 * n2) / 12) *
		(n1 + n2 + 1 - tieCorrection / ((n1 + n2) * (n1 + n2 - 1)));

	const z = (U - EU) / Math.sqrt(varU);
	const pTwoSided = 2 * (1 - normCDF(Math.abs(z)));
	const pOneSided = 1 - normCDF(z); // P(sample1 stochastically > sample2)

	// Rank-biserial correlation: positive = sample1 tends higher
	const r = (2 * U) / (n1 * n2) - 1;

	return { U, p: pTwoSided, pOneSided, r };
};
