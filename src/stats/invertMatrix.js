/** Invert a square matrix via Gauss-Jordan elimination. */
export const invertMatrix = (A) => {
	const n = A.length;
	// Augment with identity
	const M = A.map((row, i) => {
		const id = new Array(n).fill(0);
		id[i] = 1;
		return [...row, ...id];
	});
	for (let col = 0; col < n; col++) {
		let maxRow = col,
			maxVal = Math.abs(M[col][col]);
		for (let row = col + 1; row < n; row++) {
			if (Math.abs(M[row][col]) > maxVal) {
				maxVal = Math.abs(M[row][col]);
				maxRow = row;
			}
		}
		[M[col], M[maxRow]] = [M[maxRow], M[col]];
		if (Math.abs(M[col][col]) < 1e-12) return null;
		const pivot = M[col][col];
		for (let j = 0; j < 2 * n; j++) M[col][j] /= pivot;
		for (let row = 0; row < n; row++) {
			if (row === col) continue;
			const factor = M[row][col];
			for (let j = 0; j < 2 * n; j++) M[row][j] -= factor * M[col][j];
		}
	}
	return M.map((row) => row.slice(n));
};
