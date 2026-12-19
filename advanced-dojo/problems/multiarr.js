Dojo.problems("multiarr", [
  { id: "multiarr-1", title: "Transpose Matrix", difficulty: "Easy",
    statement: "Given a `rows x cols` matrix stored **flattened in row-major order** in `in`, write its transpose into `out`. The transpose has `cols` rows and `rows` columns, and `out` row `j`, column `i` equals `in` row `i`, column `j`. Both arrays are 1D; you must do the index math yourself with the row-major formula.",
    examples: [
      { input: "rows = 2, cols = 3, in = [[1,2,3],[4,5,6]]", output: "[[1,4],[2,5],[3,6]]", explain: "Stored flat: in = 1 2 3 4 5 6, out = 1 4 2 5 3 6." },
      { input: "rows = 1, cols = 4, in = [[1,2,3,4]]", output: "[[1],[2],[3],[4]]" }
    ],
    constraints: ["`1 <= rows, cols <= 4` in the tests", "`in` and `out` each hold `rows * cols` ints and do not overlap"],
    starter: String.raw`#include <stdio.h>

#define CAP 16

void transpose(int rows, int cols, const int *in, int *out)
{
    /* TODO: out is cols x rows, row-major */
    (void)rows; (void)cols; (void)in; (void)out;
}

static int run(const char *name, int rows, int cols, const int *in, const int *want)
{
    int out[CAP];
    for (int k = 0; k < CAP; k++)
        out[k] = -999;
    transpose(rows, cols, in, out);
    for (int k = 0; k < rows * cols; k++) {
        if (out[k] != want[k]) {
            printf("FAIL %s: out[%d]=%d, want %d\n", name, k, out[k], want[k]);
            return 0;
        }
    }
    return 1;
}

int main(void)
{
    const int a1[] = {1, 2, 3, 4, 5, 6};              const int w1[] = {1, 4, 2, 5, 3, 6};
    const int a2[] = {42};                            const int w2[] = {42};
    const int a3[] = {1, 2, 3, 4};                    const int w3[] = {1, 2, 3, 4};
    const int a4[] = {1, 2, 3, 4, 5, 6, 7, 8, 9};     const int w4[] = {1, 4, 7, 2, 5, 8, 3, 6, 9};
    const int a5[] = {-1, 0, 7, -8};                  const int w5[] = {-1, 7, 0, -8};
    const int a6[] = {1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12};
    const int w6[] = {1, 5, 9, 2, 6, 10, 3, 7, 11, 4, 8, 12};
    int pass = 0, total = 6;

    pass += run("2x3",      2, 3, a1, w1);
    pass += run("1x1",      1, 1, a2, w2);
    pass += run("1x4",      1, 4, a3, w3);
    pass += run("3x3",      3, 3, a4, w4);
    pass += run("2x2 neg",  2, 2, a5, w5);
    pass += run("3x4",      3, 4, a6, w6);
    printf("Passed %d/%d tests\n", pass, total);
    return 0;
}`,
    tests: 6,
    hints: [
      "In row-major order, element (r, c) of a matrix with `W` columns is at index `r * W + c`.",
      "`in` has `cols` columns, so `in[i][j]` is `in[i * cols + j]`. `out` has `rows` columns, so `out[j][i]` is `out[j * rows + i]`.",
      "Loop `i` over rows and `j` over cols (inner) so the reads from `in` are sequential."
    ],
    solution: String.raw`#include <stdio.h>

#define CAP 16

void transpose(int rows, int cols, const int *in, int *out)
{
    for (int i = 0; i < rows; i++)
        for (int j = 0; j < cols; j++)
            out[j * rows + i] = in[i * cols + j];
}

static int run(const char *name, int rows, int cols, const int *in, const int *want)
{
    int out[CAP];
    for (int k = 0; k < CAP; k++)
        out[k] = -999;
    transpose(rows, cols, in, out);
    for (int k = 0; k < rows * cols; k++) {
        if (out[k] != want[k]) {
            printf("FAIL %s: out[%d]=%d, want %d\n", name, k, out[k], want[k]);
            return 0;
        }
    }
    return 1;
}

int main(void)
{
    const int a1[] = {1, 2, 3, 4, 5, 6};              const int w1[] = {1, 4, 2, 5, 3, 6};
    const int a2[] = {42};                            const int w2[] = {42};
    const int a3[] = {1, 2, 3, 4};                    const int w3[] = {1, 2, 3, 4};
    const int a4[] = {1, 2, 3, 4, 5, 6, 7, 8, 9};     const int w4[] = {1, 4, 7, 2, 5, 8, 3, 6, 9};
    const int a5[] = {-1, 0, 7, -8};                  const int w5[] = {-1, 7, 0, -8};
    const int a6[] = {1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12};
    const int w6[] = {1, 5, 9, 2, 6, 10, 3, 7, 11, 4, 8, 12};
    int pass = 0, total = 6;

    pass += run("2x3",      2, 3, a1, w1);
    pass += run("1x1",      1, 1, a2, w2);
    pass += run("1x4",      1, 4, a3, w3);
    pass += run("3x3",      3, 3, a4, w4);
    pass += run("2x2 neg",  2, 2, a5, w5);
    pass += run("3x4",      3, 4, a6, w6);
    printf("Passed %d/%d tests\n", pass, total);
    return 0;
}`,
    complexity: "O(rows * cols) time, O(1) extra space",
    explain: "The whole problem is the row-major formula applied twice with different widths: the input's width is `cols`, the output's width is `rows`. Mixing them up is the classic bug, and it is invisible on square matrices, which is why the tests include 2x3, 1x4 and 3x4. Note the 1x4 case: a single row and a single column have the same flat layout, so the transpose of a vector is a no-op in memory. A seasoned programmer also notes `const int *in`: the function promises not to touch the source, and since `in` and `out` must not overlap, an in-place version would need a different algorithm (easy only for square matrices, by swapping across the diagonal)." },

  { id: "multiarr-2", title: "Spiral Matrix", difficulty: "Medium",
    statement: "Given an `rows x cols` matrix `m` (at most `MAXC` columns, stored as `int m[][MAXC]`), write all its elements into `out` in **spiral order**: along the top row left to right, down the right column, along the bottom row right to left, up the left column, then repeat on the inner ring. Return the number of elements written.",
    examples: [
      { input: "m = [[1,2,3],[4,5,6],[7,8,9]]", output: "[1,2,3,6,9,8,7,4,5]" },
      { input: "m = [[1,2,3,4],[5,6,7,8],[9,10,11,12]]", output: "[1,2,3,4,8,12,11,10,9,5,6,7]" },
      { input: "m = [[1],[2],[3],[4]]", output: "[1,2,3,4]", explain: "A single column: the bottom-row and left-column passes must not repeat elements." }
    ],
    constraints: ["`1 <= rows, cols <= 4`", "`MAXC == 4`"],
    starter: String.raw`#include <stdio.h>

#define MAXC 4
#define CAP 16

int spiral(int m[][MAXC], int rows, int cols, int out[])
{
    /* TODO: write the spiral into out, return the count */
    (void)m; (void)rows; (void)cols; (void)out;
    return 0;
}

/* tests fill m[i][j] = i * cols + j + 1 */
static int run(int rows, int cols, const int want[])
{
    int m[MAXC][MAXC] = {{0}};
    int out[CAP];
    for (int i = 0; i < rows; i++)
        for (int j = 0; j < cols; j++)
            m[i][j] = i * cols + j + 1;
    for (int k = 0; k < CAP; k++)
        out[k] = -1;

    int n = spiral(m, rows, cols, out);
    int ok = (n == rows * cols);
    for (int k = 0; ok && k < n; k++)
        if (out[k] != want[k])
            ok = 0;
    if (!ok)
        printf("FAIL %dx%d: got count %d, want %d (or wrong order)\n",
               rows, cols, n, rows * cols);
    return ok;
}

int main(void)
{
    const int w11[] = {1};
    const int w14[] = {1, 2, 3, 4};
    const int w41[] = {1, 2, 3, 4};
    const int w22[] = {1, 2, 4, 3};
    const int w33[] = {1, 2, 3, 6, 9, 8, 7, 4, 5};
    const int w34[] = {1, 2, 3, 4, 8, 12, 11, 10, 9, 5, 6, 7};
    const int w23[] = {1, 2, 3, 6, 5, 4};
    const int w32[] = {1, 2, 4, 6, 5, 3};
    const int w44[] = {1, 2, 3, 4, 8, 12, 16, 15, 14, 13, 9, 5, 6, 7, 11, 10};
    int pass = 0, total = 9;

    pass += run(1, 1, w11);
    pass += run(1, 4, w14);
    pass += run(4, 1, w41);
    pass += run(2, 2, w22);
    pass += run(3, 3, w33);
    pass += run(3, 4, w34);
    pass += run(2, 3, w23);
    pass += run(3, 2, w32);
    pass += run(4, 4, w44);
    printf("Passed %d/%d tests\n", pass, total);
    return 0;
}`,
    tests: 9,
    hints: [
      "Keep four boundaries: `top`, `bottom`, `left`, `right`. Each pass walks one edge, then shrinks that boundary by one.",
      "Order per ring: top row (`left..right`, then `top++`), right column (`top..bottom`, then `right--`), bottom row (`right..left`, then `bottom--`), left column (`bottom..top`, then `left++`).",
      "After the first two passes the ring may have collapsed. Only walk the bottom row `if (top <= bottom)` and the left column `if (left <= right)`; otherwise single rows or columns get printed twice."
    ],
    solution: String.raw`#include <stdio.h>

#define MAXC 4
#define CAP 16

int spiral(int m[][MAXC], int rows, int cols, int out[])
{
    int top = 0, bottom = rows - 1, left = 0, right = cols - 1;
    int n = 0;

    while (top <= bottom && left <= right) {
        for (int j = left; j <= right; j++)      /* top row, left to right */
            out[n++] = m[top][j];
        top++;
        for (int i = top; i <= bottom; i++)      /* right column, downwards */
            out[n++] = m[i][right];
        right--;
        if (top <= bottom) {                     /* bottom row, right to left */
            for (int j = right; j >= left; j--)
                out[n++] = m[bottom][j];
            bottom--;
        }
        if (left <= right) {                     /* left column, upwards */
            for (int i = bottom; i >= top; i--)
                out[n++] = m[i][left];
            left++;
        }
    }
    return n;
}

/* tests fill m[i][j] = i * cols + j + 1 */
static int run(int rows, int cols, const int want[])
{
    int m[MAXC][MAXC] = {{0}};
    int out[CAP];
    for (int i = 0; i < rows; i++)
        for (int j = 0; j < cols; j++)
            m[i][j] = i * cols + j + 1;
    for (int k = 0; k < CAP; k++)
        out[k] = -1;

    int n = spiral(m, rows, cols, out);
    int ok = (n == rows * cols);
    for (int k = 0; ok && k < n; k++)
        if (out[k] != want[k])
            ok = 0;
    if (!ok)
        printf("FAIL %dx%d: got count %d, want %d (or wrong order)\n",
               rows, cols, n, rows * cols);
    return ok;
}

int main(void)
{
    const int w11[] = {1};
    const int w14[] = {1, 2, 3, 4};
    const int w41[] = {1, 2, 3, 4};
    const int w22[] = {1, 2, 4, 3};
    const int w33[] = {1, 2, 3, 6, 9, 8, 7, 4, 5};
    const int w34[] = {1, 2, 3, 4, 8, 12, 11, 10, 9, 5, 6, 7};
    const int w23[] = {1, 2, 3, 6, 5, 4};
    const int w32[] = {1, 2, 4, 6, 5, 3};
    const int w44[] = {1, 2, 3, 4, 8, 12, 16, 15, 14, 13, 9, 5, 6, 7, 11, 10};
    int pass = 0, total = 9;

    pass += run(1, 1, w11);
    pass += run(1, 4, w14);
    pass += run(4, 1, w41);
    pass += run(2, 2, w22);
    pass += run(3, 3, w33);
    pass += run(3, 4, w34);
    pass += run(2, 3, w23);
    pass += run(3, 2, w32);
    pass += run(4, 4, w44);
    printf("Passed %d/%d tests\n", pass, total);
    return 0;
}`,
    complexity: "O(rows * cols) time, O(1) extra space",
    explain: "The four boundaries describe the ring that is still unvisited; each edge walk consumes one side and moves that boundary inward. All loops use inclusive bounds (`<=`), so the boundary variables always name real rows and columns, which keeps the reasoning simple. The two `if` guards are the part everyone gets wrong: after the top row and right column are taken, a single remaining row or column has already been fully visited, and walking the bottom row or left column again would duplicate it. That is why the tests include 1x4, 4x1, 2x3 and 3x2, not just squares. Note the parameter `int m[][MAXC]`: the column count is part of the type, so the tests use a fixed `MAXC`-wide array and pass the logical `cols` separately." },

  { id: "multiarr-3", title: "Rotate Image", difficulty: "Medium",
    statement: "Given an `n x n` matrix `m` (stored in `int m[][MAXN]`, using only the top-left `n x n` part), rotate it **90 degrees clockwise in place**. Do not allocate a second matrix.",
    examples: [
      { input: "m = [[1,2],[3,4]]", output: "[[3,1],[4,2]]" },
      { input: "m = [[1,2,3],[4,5,6],[7,8,9]]", output: "[[7,4,1],[8,5,2],[9,6,3]]" },
      { input: "m = [[5]]", output: "[[5]]" }
    ],
    constraints: ["`1 <= n <= MAXN`", "`MAXN == 5`"],
    starter: String.raw`#include <stdio.h>

#define MAXN 5

void rotate(int m[][MAXN], int n)
{
    /* TODO: rotate 90 degrees clockwise, in place */
    (void)m; (void)n;
}

static void fill(int m[][MAXN], int n)          /* 1, 2, 3, ... row by row */
{
    for (int i = 0; i < n; i++)
        for (int j = 0; j < n; j++)
            m[i][j] = i * n + j + 1;
}

/* after one clockwise turn, new m[i][j] is old m[n-1-j][i] */
static int is_rotated(int m[][MAXN], int n, int turns)
{
    for (int i = 0; i < n; i++) {
        for (int j = 0; j < n; j++) {
            int r = i, c = j;
            for (int t = 0; t < turns; t++) {   /* map back one turn at a time */
                int pr = n - 1 - c, pc = r;
                r = pr;
                c = pc;
            }
            if (m[i][j] != r * n + c + 1)
                return 0;
        }
    }
    return 1;
}

static int run(int n, int turns)
{
    int m[MAXN][MAXN] = {{0}};
    fill(m, n);
    for (int t = 0; t < turns; t++)
        rotate(m, n);
    if (is_rotated(m, n, turns % 4))
        return 1;
    printf("FAIL n=%d after %d turn(s)\n", n, turns);
    return 0;
}

int main(void)
{
    int pass = 0, total = 8;

    pass += run(2, 1);
    pass += run(3, 1);
    pass += run(4, 1);
    pass += run(5, 1);
    pass += run(3, 2);     /* 180 degrees */
    pass += run(4, 3);     /* 270 degrees */
    pass += run(5, 4);     /* full circle: back to the start */
    pass += run(1, 1);     /* 1x1 never changes */
    printf("Passed %d/%d tests\n", pass, total);
    return 0;
}`,
    tests: 8,
    hints: [
      "Two simple in-place steps compose into a rotation. Which two? Think about what happens to the first row.",
      "Step 1: **transpose** in place by swapping `m[i][j]` and `m[j][i]` for `j > i` only (swapping every pair twice would undo it).",
      "Step 2: **reverse each row** with the two-index swap from the Arrays topic. Transpose + reverse rows = clockwise; reverse columns instead for counter-clockwise."
    ],
    solution: String.raw`#include <stdio.h>

#define MAXN 5

void rotate(int m[][MAXN], int n)
{
    for (int i = 0; i < n; i++)                 /* transpose: upper triangle */
        for (int j = i + 1; j < n; j++) {
            int t = m[i][j];
            m[i][j] = m[j][i];
            m[j][i] = t;
        }
    for (int i = 0; i < n; i++)                 /* reverse each row */
        for (int j = 0; j < n / 2; j++) {
            int t = m[i][j];
            m[i][j] = m[i][n - 1 - j];
            m[i][n - 1 - j] = t;
        }
}

static void fill(int m[][MAXN], int n)          /* 1, 2, 3, ... row by row */
{
    for (int i = 0; i < n; i++)
        for (int j = 0; j < n; j++)
            m[i][j] = i * n + j + 1;
}

/* after one clockwise turn, new m[i][j] is old m[n-1-j][i] */
static int is_rotated(int m[][MAXN], int n, int turns)
{
    for (int i = 0; i < n; i++) {
        for (int j = 0; j < n; j++) {
            int r = i, c = j;
            for (int t = 0; t < turns; t++) {   /* map back one turn at a time */
                int pr = n - 1 - c, pc = r;
                r = pr;
                c = pc;
            }
            if (m[i][j] != r * n + c + 1)
                return 0;
        }
    }
    return 1;
}

static int run(int n, int turns)
{
    int m[MAXN][MAXN] = {{0}};
    fill(m, n);
    for (int t = 0; t < turns; t++)
        rotate(m, n);
    if (is_rotated(m, n, turns % 4))
        return 1;
    printf("FAIL n=%d after %d turn(s)\n", n, turns);
    return 0;
}

int main(void)
{
    int pass = 0, total = 8;

    pass += run(2, 1);
    pass += run(3, 1);
    pass += run(4, 1);
    pass += run(5, 1);
    pass += run(3, 2);     /* 180 degrees */
    pass += run(4, 3);     /* 270 degrees */
    pass += run(5, 4);     /* full circle: back to the start */
    pass += run(1, 1);     /* 1x1 never changes */
    printf("Passed %d/%d tests\n", pass, total);
    return 0;
}`,
    complexity: "O(n^2) time, O(1) extra space",
    explain: "A clockwise rotation sends element (i, j) to (j, n-1-i). Transposing sends (i, j) to (j, i), and then reversing each row sends (j, i) to (j, n-1-i): the two easy in-place operations compose into the hard one. The transpose loop starts `j` at `i + 1` so each off-diagonal pair is swapped exactly once; starting at 0 would swap everything twice and leave the matrix unchanged, a classic silent bug. The row reversal runs to `n / 2`, so the middle element of an odd row stays put. The tests also check 2, 3 and 4 turns, since a rotation that is subtly wrong (say counter-clockwise) can still look right for some shapes. The function takes `int m[][MAXN]`: the compiler needs the storage width `MAXN` to index, while `n` is the logical size used by the loops." }
]);
