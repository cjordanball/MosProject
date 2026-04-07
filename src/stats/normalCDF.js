// ---------- NORMAL CDF (for Mann-Whitney p-value) ----------

/**
 * Standard normal CDF approximation (Abramowitz & Stegun, max error 1.5e-7).
 */
export const normCDF = (z) => {
	if (z < -8) return 0;
	if (z > 8) return 1;
	const a1 = 0.254829592,
		a2 = -0.284496736,
		a3 = 1.421413741;
	const a4 = -1.453152027,
		a5 = 1.061405429,
		p = 0.3275911;
	const sign = z < 0 ? -1 : 1;
	const x = Math.abs(z) / Math.SQRT2;
	const t = 1.0 / (1.0 + p * x);
	const y =
		1.0 - ((((a5 * t + a4) * t + a3) * t + a2) * t + a1) * t * Math.exp(-x * x);
	return 0.5 * (1.0 + sign * y);
};
