function search_in_matrix(targetString, matrix) {
  if (typeof targetString !== 'string' || !Array.isArray(matrix)) {
    return 0;
  }

  const m = matrix.length;
  if (m === 0) {
    return targetString.length === 0 ? 1 : 0;
  }

  const n = matrix[0]?.length || 0;
  if (n === 0) {
    return targetString.length === 0 ? 1 : 0;
  }

  const target = targetString;
  const targetLength = target.length;
  if (targetLength === 0) {
    return 1;
  }

  const visited = Array.from({ length: m }, () => Array(n).fill(false));
  const directions = [
    [0, 1],
    [1, 0],
    [0, -1],
    [-1, 0],
  ];

  function matches(cell, expectedChar) {
    return cell === '?' || cell === expectedChar;
  }

  function dfs(row, col, index) {
    if (index === targetLength) {
      return true;
    }

    if (row < 0 || row >= m || col < 0 || col >= n) {
      return false;
    }

    if (visited[row][col]) {
      return false;
    }

    const cell = matrix[row][col];
    if (!matches(cell, target[index])) {
      return false;
    }

    visited[row][col] = true;
    for (const [dr, dc] of directions) {
      if (dfs(row + dr, col + dc, index + 1)) {
        return true;
      }
    }
    visited[row][col] = false;

    return false;
  }

  for (let i = 0; i < m; i += 1) {
    for (let j = 0; j < n; j += 1) {
      if (matches(matrix[i][j], target[0]) && dfs(i, j, 0)) {
        return 1;
      }
    }
  }

  return 0;
}

export { search_in_matrix };
