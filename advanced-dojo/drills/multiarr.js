Dojo.drills("multiarr", {
  intro: "Every grid, matrix and 2D DP problem on LeetCode is really a question about indexing: `a[r][c]`, `a[r * cols + c]` and bounds checks. If those moves are instant, you spend your minutes on the idea, not on off-by-one bugs.",
  map: [
    { concept: "Row-major layout and the address formula",
      pattern: "Matrix as a flat array",
      problems: ["74. Search a 2D Matrix", "566. Reshape the Matrix"],
      move: "Treat an `R x C` grid as `R * C` cells: index `k` is `r = k / C, c = k % C`, and back is `k = r * C + c`." },
    { concept: "Swapping `a[i][j]` with `a[j][i]` inside `int m[][N]`",
      pattern: "In-place matrix transformation",
      problems: ["867. Transpose Matrix", "48. Rotate Image"],
      move: "Loop `j` from `i + 1` so each pair is swapped once, then reverse each row for a clockwise rotation." },
    { concept: "Loop bounds that shrink row by row and column by column",
      pattern: "Boundary (layer) traversal",
      problems: ["54. Spiral Matrix", "59. Spiral Matrix II"],
      move: "Keep `top, bottom, left, right` and move one edge inward after walking it." },
    { concept: "Neighbours of `a[r][c]` with a bounds check",
      pattern: "Grid DFS / BFS",
      problems: ["200. Number of Islands", "733. Flood Fill", "289. Game of Life"],
      move: "Use `static const int dr[] = {-1, 1, 0, 0}, dc[] = {0, 0, -1, 1};` and test `nr >= 0 && nr < R && nc >= 0 && nc < C` before touching `a[nr][nc]`." },
    { concept: "A 2D array as a table indexed by two small numbers",
      pattern: "2D DP table / lookup grid",
      problems: ["62. Unique Paths", "118. Pascal's Triangle", "36. Valid Sudoku"],
      move: "Declare `int dp[R][C]`, fill row 0 and column 0, then `dp[i][j] = dp[i-1][j] + dp[i][j-1]`." }
  ],
  drills: [
    { id: "multiarr-d1",
      title: "Both diagonals of a square matrix",
      minutes: 3,
      prompt: "Write `int diag_sum(int n, int m[][4])` that returns the sum of the main diagonal (`i == j`) and the anti-diagonal (`i + j == n - 1`) of the top-left `n x n` part of `m`, counting the centre cell only once when `n` is odd. This is LeetCode 1572 \"Matrix Diagonal Sum\". Test with a 3x3 and a 4x4 matrix.",
      solution: String.raw`#include <stdio.h>

#define N 4

int diag_sum(int n, int m[][N])
{
    int s = 0;
    for (int i = 0; i < n; i++) {
        s += m[i][i];
        if (i != n - 1 - i)
            s += m[i][n - 1 - i];
    }
    return s;
}

int main(void)
{
    int a[N][N] = { {1, 2, 3}, {4, 5, 6}, {7, 8, 9} };
    int b[N][N] = { {1, 1, 1, 1}, {1, 1, 1, 1}, {1, 1, 1, 1}, {1, 1, 1, 1} };
    if (diag_sum(3, a) == 25 && diag_sum(4, b) == 8 && diag_sum(1, a) == 1)
        puts("OK");
    return 0;
}
`,
      tip: "Reflex: one loop, two indices `m[i][i]` and `m[i][n - 1 - i]`. The classic slip is double-counting the centre; test both odd and even `n`." },
    { id: "multiarr-d2",
      title: "Binary search a matrix as if it were flat",
      minutes: 6,
      prompt: "A `rows x cols` matrix is stored flattened in row-major order in `const int *a`, and read row by row it is sorted ascending. Write `int find_rc(const int *a, int rows, int cols, int target, int *r, int *c)` that binary searches all `rows * cols` cells as one sorted array, and on success stores the row and column in `*r`, `*c` and returns 1; otherwise returns 0. This is the core of LeetCode 74 \"Search a 2D Matrix\".",
      solution: String.raw`#include <stdio.h>

int find_rc(const int *a, int rows, int cols, int target, int *r, int *c)
{
    int lo = 0, hi = rows * cols - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        int v = a[mid];
        if (v == target) {
            *r = mid / cols;
            *c = mid % cols;
            return 1;
        }
        if (v < target)
            lo = mid + 1;
        else
            hi = mid - 1;
    }
    return 0;
}

int main(void)
{
    int m[3][4] = { {1, 3, 5, 7}, {10, 11, 16, 20}, {23, 30, 34, 60} };
    int r = -1, c = -1;
    int ok = 1;
    if (!find_rc(&m[0][0], 3, 4, 16, &r, &c) || r != 1 || c != 2) ok = 0;
    if (!find_rc(&m[0][0], 3, 4, 1, &r, &c) || r != 0 || c != 0) ok = 0;
    if (!find_rc(&m[0][0], 3, 4, 60, &r, &c) || r != 2 || c != 3) ok = 0;
    if (find_rc(&m[0][0], 3, 4, 13, &r, &c)) ok = 0;
    if (find_rc(&m[0][0], 3, 4, 0, &r, &c)) ok = 0;
    if (ok)
        puts("OK");
    return 0;
}
`,
      tip: "Reflex: `k -> (k / cols, k % cols)`. Divide by the column count, never the row count; and pass `&m[0][0]`, not `m`, when a function wants a flat `int *`." },
    { id: "multiarr-d3",
      title: "Count live neighbours with direction arrays",
      minutes: 8,
      prompt: "Write `int live_neighbours(int R, int C, const int g[][8], int r, int c)` that counts how many of the 8 cells around `(r, c)` are 1 in a grid of `R` rows and `C` columns (at most 8 columns). Cells outside the grid count as 0. Use two direction arrays `dr[8]` and `dc[8]` and one loop, not eight `if`s. This is the inner step of LeetCode 289 \"Game of Life\"; the 4-direction version drives 200 \"Number of Islands\".",
      solution: String.raw`#include <stdio.h>

#define MAXC 8

int live_neighbours(int R, int C, const int g[][MAXC], int r, int c)
{
    static const int dr[8] = {-1, -1, -1, 0, 0, 1, 1, 1};
    static const int dc[8] = {-1, 0, 1, -1, 1, -1, 0, 1};
    int n = 0;
    for (int k = 0; k < 8; k++) {
        int nr = r + dr[k], nc = c + dc[k];
        if (nr >= 0 && nr < R && nc >= 0 && nc < C && g[nr][nc])
            n++;
    }
    return n;
}

int main(void)
{
    const int g[4][MAXC] = {
        {0, 1, 0},
        {0, 0, 1},
        {1, 1, 1},
        {0, 0, 0}
    };
    int ok = live_neighbours(4, 3, g, 1, 1) == 5
          && live_neighbours(4, 3, g, 0, 0) == 1
          && live_neighbours(4, 3, g, 3, 2) == 2
          && live_neighbours(4, 3, g, 2, 1) == 3;
    if (ok)
        puts("OK");
    return 0;
}
`,
      tip: "Reflex: bounds test first, then the cell, joined by `&&` so short-circuit protects the read. Write the two direction arrays from memory and check they have the same order." }
  ]
});
