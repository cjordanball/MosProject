import { lnGamma } from './logGamma.js';

/** Log of binomial coefficient C(n, k) = n! / (k! * (n-k)!) */
export const lnChoose = (n, k) => {
	if (k < 0 || k > n) return -Infinity;
	return lnGamma(n + 1) - lnGamma(k + 1) - lnGamma(n - k + 1);
};
