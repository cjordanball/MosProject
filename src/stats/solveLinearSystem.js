/** Solve A*x = b via Gaussian elimination with partial pivoting. */
export const solveLinearSystem = (A, b) => {
	const n = b.length;
	// Augmented matrix
	const M = A.map((row, i) => [...row, b[i]]);
	for (let col = 0; col < n; col++) {
		// Partial pivoting
		let maxRow = col,
			maxVal = Math.abs(M[col][col]);
		for (let row = col + 1; row < n; row++) {
			if (Math.abs(M[row][col]) > maxVal) {
				maxVal = Math.abs(M[row][col]);
				maxRow = row;
			}
		}
		[M[col], M[maxRow]] = [M[maxRow], M[col]];
		if (Math.abs(M[col][col]) < 1e-12) return null; // singular
		// Eliminate
		for (let row = col + 1; row < n; row++) {
			const factor = M[row][col] / M[col][col];
			for (let j = col; j <= n; j++) M[row][j] -= factor * M[col][j];
		}
	}
	// Back substitution
	const x = new Array(n);
	for (let i = n - 1; i >= 0; i--) {
		x[i] = M[i][n];
		for (let j = i + 1; j < n; j++) x[i] -= M[i][j] * x[j];
		x[i] /= M[i][i];
	}
	return x;
};
