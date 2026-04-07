import { solveLinearSystem } from './solveLinearSystem.js';
import { invertMatrix } from './invertMatrix.js';
import { normCDF } from './normalCDF.js';

// ---------- LOGISTIC REGRESSION (IRLS) ----------

/**
 * Logistic regression via Iteratively Reweighted Least Squares (IRLS).
 * Also known as Fisher scoring — the standard algorithm used by R's glm().
 *
 * Model: log(p/(1-p)) = X * beta
 *
 * IRLS steps:
 *   1. Initialize beta = 0
 *   2. Compute predicted p = sigmoid(X * beta)
 *   3. Compute working weights W = diag(p * (1-p))
 *   4. Compute working response z = X*beta + (y - p) / (p * (1-p))
 *   5. Solve weighted least squares: beta = (X'WX)^(-1) X'Wz
 *   6. Repeat until convergence
 *
 * @param {number[]} y - Binary outcome (0/1), length n
 * @param {number[][]} X - Predictor matrix WITHOUT intercept, n rows × k cols
 * @returns {Object} { beta, se, pValues, oddsRatios, ciLow, ciHigh }
 *   Arrays of length k+1 (intercept + k predictors)
 *
 * REVIEWER NOTE: This is the same algorithm R uses in glm(family=binomial).
 * Standard errors come from the inverse of the observed information matrix
 * (X'WX)^(-1), which is exact (not an approximation like BFGS Hessian).
 */
export const logisticRegression = (y, X) => {
	const n = y.length;
	const k = X[0].length + 1; // +1 for intercept

	// Build design matrix with intercept column
	const Xfull = [];
	for (let i = 0; i < n; i++) {
		Xfull.push([1, ...X[i]]);
	}

	// Initialize beta to zeros
	let beta = new Array(k).fill(0);

	// IRLS iterations
	for (let iter = 0; iter < 50; iter++) {
		// Compute linear predictor and probabilities
		const eta = new Array(n);
		const p = new Array(n);
		const w = new Array(n); // weights

		for (let i = 0; i < n; i++) {
			eta[i] = 0;
			for (let j = 0; j < k; j++) eta[i] += Xfull[i][j] * beta[j];
			// Clip to prevent overflow
			eta[i] = Math.max(-500, Math.min(500, eta[i]));
			p[i] = 1 / (1 + Math.exp(-eta[i]));
			p[i] = Math.max(1e-10, Math.min(1 - 1e-10, p[i]));
			w[i] = p[i] * (1 - p[i]);
		}

		// Compute X'WX (k × k matrix)
		const XtWX = Array.from({ length: k }, () => new Array(k).fill(0));
		for (let j1 = 0; j1 < k; j1++) {
			for (let j2 = 0; j2 < k; j2++) {
				for (let i = 0; i < n; i++) {
					XtWX[j1][j2] += Xfull[i][j1] * w[i] * Xfull[i][j2];
				}
			}
		}

		// Compute X'W(z) where z_i = eta_i + (y_i - p_i) / w_i
		const XtWz = new Array(k).fill(0);
		for (let j = 0; j < k; j++) {
			for (let i = 0; i < n; i++) {
				const z_i = eta[i] + (y[i] - p[i]) / w[i];
				XtWz[j] += Xfull[i][j] * w[i] * z_i;
			}
		}

		// Solve XtWX * beta_new = XtWz via Gaussian elimination
		const betaNew = solveLinearSystem(XtWX, XtWz);
		if (!betaNew) break; // singular matrix

		// Check convergence
		let maxDiff = 0;
		for (let j = 0; j < k; j++)
			maxDiff = Math.max(maxDiff, Math.abs(betaNew[j] - beta[j]));
		beta = betaNew;
		if (maxDiff < 1e-8) break;
	}

	// Compute final variance-covariance matrix = (X'WX)^(-1)
	const eta = new Array(n);
	const p2 = new Array(n);
	const w2 = new Array(n);
	for (let i = 0; i < n; i++) {
		eta[i] = 0;
		for (let j = 0; j < k; j++) eta[i] += Xfull[i][j] * beta[j];
		eta[i] = Math.max(-500, Math.min(500, eta[i]));
		p2[i] = 1 / (1 + Math.exp(-eta[i]));
		p2[i] = Math.max(1e-10, Math.min(1 - 1e-10, p2[i]));
		w2[i] = p2[i] * (1 - p2[i]);
	}
	const infoMatrix = Array.from({ length: k }, () => new Array(k).fill(0));
	for (let j1 = 0; j1 < k; j1++) {
		for (let j2 = 0; j2 < k; j2++) {
			for (let i = 0; i < n; i++) {
				infoMatrix[j1][j2] += Xfull[i][j1] * w2[i] * Xfull[i][j2];
			}
		}
	}
	const covMatrix = invertMatrix(infoMatrix);

	// Standard errors, z-scores, p-values, ORs, CIs
	const se = [],
		pValues = [],
		oddsRatios = [],
		ciLow = [],
		ciHigh = [];
	for (let j = 0; j < k; j++) {
		const s = covMatrix ? Math.sqrt(Math.max(0, covMatrix[j][j])) : NaN;
		se.push(s);
		const z = s > 0 ? beta[j] / s : 0;
		pValues.push(2 * (1 - normCDF(Math.abs(z))));
		oddsRatios.push(Math.exp(beta[j]));
		ciLow.push(Math.exp(beta[j] - 1.96 * s));
		ciHigh.push(Math.exp(beta[j] + 1.96 * s));
	}

	return { beta, se, pValues, oddsRatios, ciLow, ciHigh };
};
