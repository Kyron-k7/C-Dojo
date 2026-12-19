Dojo.problems("recursion", [
  { id: "recursion-1", title: "Flood fill", difficulty: "Easy",
    statement: "A small image is a grid of ints, `rows` by `cols` (stored in `int g[][MAXC]`). Starting at pixel `(sr, sc)`, repaint it and every pixel **connected** to it with the same original colour to `color`. Connected means up, down, left or right (not diagonal). Write it **recursively**: paint one pixel, then call yourself on its four neighbours.",
    examples: [
      { input: "g = [[1,1,1],[1,1,0],[1,0,1]], sr = 1, sc = 1, color = 2", output: "[[2,2,2],[2,2,0],[2,0,1]]", explain: "The bottom-right 1 touches the region only diagonally, so it stays." },
      { input: "g = [[0,0,0],[0,0,0]], sr = 0, sc = 0, color = 0", output: "[[0,0,0],[0,0,0]]", explain: "New colour equals old colour: nothing to do." }
    ],
    constraints: ["`1 <= rows, cols <= 8`", "`0 <= sr < rows`, `0 <= sc < cols`", "`0 <= g[i][j], color <= 65535`"],
    starter: String.raw`#include <stdio.h>
#include <string.h>

#define MAXC 8

/* Repaint the region of (sr, sc) in g (rows x cols) with color. */
void flood_fill(int g[][MAXC], int rows, int cols, int sr, int sc, int color)
{
    /* TODO: remember the old colour, then fill recursively */
    (void)g; (void)rows; (void)cols; (void)sr; (void)sc; (void)color;
}

static int passed = 0, total = 0;

static void check(const char *name, int g[][MAXC], int rows, int cols,
                  int sr, int sc, int color, int want[][MAXC])
{
    flood_fill(g, rows, cols, sr, sc, color);
    int ok = 1;
    for (int r = 0; r < rows; r++)
        if (memcmp(g[r], want[r], (size_t)cols * sizeof g[r][0]) != 0)
            ok = 0;
    total++;
    if (ok)
        passed++;
    else
        printf("FAIL %s\n", name);
}

int main(void)
{
    int g1[MAXC][MAXC] = {{1,1,1},{1,1,0},{1,0,1}};
    int w1[MAXC][MAXC] = {{2,2,2},{2,2,0},{2,0,1}};
    check("example", g1, 3, 3, 1, 1, 2, w1);

    int g2[MAXC][MAXC] = {{0,0,0},{0,0,0}};
    int w2[MAXC][MAXC] = {{0,0,0},{0,0,0}};
    check("same colour", g2, 2, 3, 0, 0, 0, w2);

    int g3[MAXC][MAXC] = {{5}};
    int w3[MAXC][MAXC] = {{9}};
    check("single pixel", g3, 1, 1, 0, 0, 9, w3);

    int g4[MAXC][MAXC] = {{1,0},{0,1}};
    int w4[MAXC][MAXC] = {{3,0},{0,1}};
    check("diagonal is not connected", g4, 2, 2, 0, 0, 3, w4);

    int g5[MAXC][MAXC] = {{7,7,7},{7,7,7},{7,7,7}};
    int w5[MAXC][MAXC] = {{4,4,4},{4,4,4},{4,4,4}};
    check("whole grid", g5, 3, 3, 2, 2, 4, w5);

    int g6[MAXC][MAXC] = {{1,1,0,1,1}};
    int w6[MAXC][MAXC] = {{1,1,0,6,6}};
    check("one row, wall", g6, 1, 5, 0, 4, 6, w6);

    int g7[MAXC][MAXC] = {{1,1,1,1},{0,0,0,1},{1,1,0,1},{1,1,1,1}};
    int w7[MAXC][MAXC] = {{8,8,8,8},{0,0,0,8},{8,8,0,8},{8,8,8,8}};
    check("spiral path", g7, 4, 4, 0, 0, 8, w7);

    int g8[MAXC][MAXC] = {{2,2,2},{2,0,2},{2,2,2}};
    int w8[MAXC][MAXC] = {{2,2,2},{2,5,2},{2,2,2}};
    check("enclosed hole", g8, 3, 3, 1, 1, 5, w8);

    printf("Passed %d/%d tests\n", passed, total);
    return 0;
}`,
    tests: 8,
    hints: [
      "Write a helper `fill(g, rows, cols, r, c, old, color)`. Base cases first: out of the grid, or `g[r][c] != old`, means return.",
      "Otherwise set `g[r][c] = color` **before** the four recursive calls. That change is what stops the recursion from coming back to this pixel.",
      "If `old == color`, return at once from `flood_fill`. Otherwise painted pixels still look like `old` and the recursion never ends (stack overflow)."
    ],
    solution: String.raw`#include <stdio.h>
#include <string.h>

#define MAXC 8

static void fill(int g[][MAXC], int rows, int cols, int r, int c,
                 int old, int color)
{
    if (r < 0 || r >= rows || c < 0 || c >= cols)   /* off the grid */
        return;
    if (g[r][c] != old)                              /* wall, or done */
        return;

    g[r][c] = color;                                 /* mark first */
    fill(g, rows, cols, r - 1, c, old, color);
    fill(g, rows, cols, r + 1, c, old, color);
    fill(g, rows, cols, r, c - 1, old, color);
    fill(g, rows, cols, r, c + 1, old, color);
}

/* Repaint the region of (sr, sc) in g (rows x cols) with color. */
void flood_fill(int g[][MAXC], int rows, int cols, int sr, int sc, int color)
{
    int old = g[sr][sc];
    if (old == color)
        return;
    fill(g, rows, cols, sr, sc, old, color);
}

static int passed = 0, total = 0;

static void check(const char *name, int g[][MAXC], int rows, int cols,
                  int sr, int sc, int color, int want[][MAXC])
{
    flood_fill(g, rows, cols, sr, sc, color);
    int ok = 1;
    for (int r = 0; r < rows; r++)
        if (memcmp(g[r], want[r], (size_t)cols * sizeof g[r][0]) != 0)
            ok = 0;
    total++;
    if (ok)
        passed++;
    else
        printf("FAIL %s\n", name);
}

int main(void)
{
    int g1[MAXC][MAXC] = {{1,1,1},{1,1,0},{1,0,1}};
    int w1[MAXC][MAXC] = {{2,2,2},{2,2,0},{2,0,1}};
    check("example", g1, 3, 3, 1, 1, 2, w1);

    int g2[MAXC][MAXC] = {{0,0,0},{0,0,0}};
    int w2[MAXC][MAXC] = {{0,0,0},{0,0,0}};
    check("same colour", g2, 2, 3, 0, 0, 0, w2);

    int g3[MAXC][MAXC] = {{5}};
    int w3[MAXC][MAXC] = {{9}};
    check("single pixel", g3, 1, 1, 0, 0, 9, w3);

    int g4[MAXC][MAXC] = {{1,0},{0,1}};
    int w4[MAXC][MAXC] = {{3,0},{0,1}};
    check("diagonal is not connected", g4, 2, 2, 0, 0, 3, w4);

    int g5[MAXC][MAXC] = {{7,7,7},{7,7,7},{7,7,7}};
    int w5[MAXC][MAXC] = {{4,4,4},{4,4,4},{4,4,4}};
    check("whole grid", g5, 3, 3, 2, 2, 4, w5);

    int g6[MAXC][MAXC] = {{1,1,0,1,1}};
    int w6[MAXC][MAXC] = {{1,1,0,6,6}};
    check("one row, wall", g6, 1, 5, 0, 4, 6, w6);

    int g7[MAXC][MAXC] = {{1,1,1,1},{0,0,0,1},{1,1,0,1},{1,1,1,1}};
    int w7[MAXC][MAXC] = {{8,8,8,8},{0,0,0,8},{8,8,0,8},{8,8,8,8}};
    check("spiral path", g7, 4, 4, 0, 0, 8, w7);

    int g8[MAXC][MAXC] = {{2,2,2},{2,0,2},{2,2,2}};
    int w8[MAXC][MAXC] = {{2,2,2},{2,5,2},{2,2,2}};
    check("enclosed hole", g8, 3, 3, 1, 1, 5, w8);

    printf("Passed %d/%d tests\n", passed, total);
    return 0;
}`,
    complexity: "O(rows * cols) time; O(rows * cols) stack depth in the worst case (a snake-shaped region)",
    explain: "The recursion reads like the definition: a pixel joins the region if it is on the grid and has the old colour; paint it, then try its four neighbours. Both base cases are checked at the **top** of the call, so the caller can call blindly on all four neighbours without bounds checks of its own. Painting before recursing is what makes it terminate: a painted pixel no longer equals `old`, so no call can revisit it. A seasoned reader spots the classic trap at once: if `color == old`, painting changes nothing, every pixel keeps matching, and the calls bounce between neighbours until the stack overflows. Also note the parameter type `int g[][MAXC]`: it is really `int (*g)[MAXC]`, a pointer to rows of 8 ints, so the compiler knows the row length and `g[r][c]` works. On a microcontroller with a 1-2 KB stack, the worst-case depth (one frame per pixel) is the reason firmware uses an explicit queue instead." },

  { id: "recursion-2", title: "Generate parentheses", difficulty: "Medium",
    statement: "Given `n` pairs of parentheses, write **every** well-formed string of `n` pairs into `out`, one string per row, in **lexicographic order** (`'('` comes before `')'` in ASCII), and return how many you wrote. Build each string recursively, one character per call, in a `cur` buffer: add `'('` while you still have opens left, add `')'` only while it would close an open one.",
    examples: [
      { input: "n = 3", output: "5 rows: \"((()))\", \"(()())\", \"(())()\", \"()(())\", \"()()()\"" },
      { input: "n = 1", output: "1 row: \"()\"" },
      { input: "n = 2", output: "2 rows: \"(())\", \"()()\"" }
    ],
    constraints: ["`1 <= n <= 8` (`MAXP`)", "`out` has room for 1430 rows of `2 * MAXP + 1` chars"],
    starter: String.raw`#include <stdio.h>
#include <string.h>

#define MAXP 8
#define LEN  (2 * MAXP + 1)

/* Write every well-formed string of n pairs into out, in lexicographic
   order. Return the number of strings written. */
int generate_parens(int n, char out[][LEN])
{
    /* TODO: a recursive helper with cur[], opens used, closes used, a counter */
    (void)n; (void)out;
    return 0;
}

static char out[1430][LEN];
static int passed = 0, total = 0;

static void expect(int ok, const char *name)
{
    total++;
    if (ok)
        passed++;
    else
        printf("FAIL %s\n", name);
}

/* Balanced: never more ')' than '(' so far, and equal at the end. */
static int balanced(const char *s, int n)
{
    int depth = 0;
    if ((int)strlen(s) != 2 * n)
        return 0;
    for (; *s; s++) {
        depth += (*s == '(') ? 1 : -1;
        if (depth < 0)
            return 0;
    }
    return depth == 0;
}

int main(void)
{
    int c = generate_parens(1, out);
    expect(c == 1 && strcmp(out[0], "()") == 0, "n = 1");

    c = generate_parens(2, out);
    expect(c == 2 && strcmp(out[0], "(())") == 0 && strcmp(out[1], "()()") == 0, "n = 2");

    const char *w3[] = {"((()))", "(()())", "(())()", "()(())", "()()()"};
    c = generate_parens(3, out);
    int ok = (c == 5);
    for (int i = 0; ok && i < 5; i++)
        ok = (strcmp(out[i], w3[i]) == 0);
    expect(ok, "n = 3 all rows");

    c = generate_parens(4, out);
    expect(c == 14, "n = 4 count");

    c = generate_parens(5, out);
    expect(c == 42 && strcmp(out[0], "((((()))))") == 0
                   && strcmp(out[41], "()()()()()") == 0, "n = 5 first and last");

    c = generate_parens(8, out);
    expect(c == 1430, "n = 8 count");

    ok = (c == 1430);
    for (int i = 0; ok && i < c; i++)
        ok = balanced(out[i], 8);
    expect(ok, "n = 8 all balanced");

    ok = (c == 1430);
    for (int i = 1; ok && i < c; i++)
        ok = (strcmp(out[i - 1], out[i]) < 0);
    expect(ok, "n = 8 sorted and distinct");

    printf("Passed %d/%d tests\n", passed, total);
    return 0;
}`,
    tests: 8,
    hints: [
      "Helper idea: `static void build(int n, int open, int close, char *cur, char out[][LEN], int *count)`, where `open` and `close` count what is already in `cur`. The next free slot is `cur[open + close]`.",
      "Base case: `open + close == 2 * n`. Terminate `cur` with `'\\0'`, copy it into `out[*count]`, and do `(*count)++`.",
      "Try `'('` first (if `open < n`), then `')'` (if `close < open`). Each choice writes one slot and recurses; the next choice simply overwrites that slot, so no undo step is needed."
    ],
    solution: String.raw`#include <stdio.h>
#include <string.h>

#define MAXP 8
#define LEN  (2 * MAXP + 1)

static void build(int n, int open, int close, char *cur,
                  char out[][LEN], int *count)
{
    int pos = open + close;
    if (pos == 2 * n) {                          /* a complete string */
        cur[pos] = '\0';
        memcpy(out[*count], cur, (size_t)pos + 1);
        (*count)++;
        return;
    }
    if (open < n) {                              /* '(' first: sorts first */
        cur[pos] = '(';
        build(n, open + 1, close, cur, out, count);
    }
    if (close < open) {                          /* only close what is open */
        cur[pos] = ')';
        build(n, open, close + 1, cur, out, count);
    }
}

/* Write every well-formed string of n pairs into out, in lexicographic
   order. Return the number of strings written. */
int generate_parens(int n, char out[][LEN])
{
    char cur[LEN];
    int count = 0;
    build(n, 0, 0, cur, out, &count);
    return count;
}

static char out[1430][LEN];
static int passed = 0, total = 0;

static void expect(int ok, const char *name)
{
    total++;
    if (ok)
        passed++;
    else
        printf("FAIL %s\n", name);
}

/* Balanced: never more ')' than '(' so far, and equal at the end. */
static int balanced(const char *s, int n)
{
    int depth = 0;
    if ((int)strlen(s) != 2 * n)
        return 0;
    for (; *s; s++) {
        depth += (*s == '(') ? 1 : -1;
        if (depth < 0)
            return 0;
    }
    return depth == 0;
}

int main(void)
{
    int c = generate_parens(1, out);
    expect(c == 1 && strcmp(out[0], "()") == 0, "n = 1");

    c = generate_parens(2, out);
    expect(c == 2 && strcmp(out[0], "(())") == 0 && strcmp(out[1], "()()") == 0, "n = 2");

    const char *w3[] = {"((()))", "(()())", "(())()", "()(())", "()()()"};
    c = generate_parens(3, out);
    int ok = (c == 5);
    for (int i = 0; ok && i < 5; i++)
        ok = (strcmp(out[i], w3[i]) == 0);
    expect(ok, "n = 3 all rows");

    c = generate_parens(4, out);
    expect(c == 14, "n = 4 count");

    c = generate_parens(5, out);
    expect(c == 42 && strcmp(out[0], "((((()))))") == 0
                   && strcmp(out[41], "()()()()()") == 0, "n = 5 first and last");

    c = generate_parens(8, out);
    expect(c == 1430, "n = 8 count");

    ok = (c == 1430);
    for (int i = 0; ok && i < c; i++)
        ok = balanced(out[i], 8);
    expect(ok, "n = 8 all balanced");

    ok = (c == 1430);
    for (int i = 1; ok && i < c; i++)
        ok = (strcmp(out[i - 1], out[i]) < 0);
    expect(ok, "n = 8 sorted and distinct");

    printf("Passed %d/%d tests\n", passed, total);
    return 0;
}`,
    complexity: "O(n * C(n)) time, where C(n) is the n-th Catalan number (1430 for n = 8); O(n) stack depth",
    explain: "Each call places one character, so the depth is exactly `2n`. Two simple rules prune every bad string before it is built: you may open while fewer than `n` are open, and you may close only while `close < open`, so a prefix can never dip below zero. Every path that reaches length `2n` is therefore balanced, and the count comes out as the Catalan numbers 1, 2, 5, 14, 42, ... Trying `'('` before `')'` gives lexicographic order for free, because `'('` is 40 and `')'` is 41 in ASCII. A seasoned reader notices why no undo is needed here, unlike the `used[]` flags of a permutation search: the state that changes (`open`, `close`) is passed **by value**, so each frame has its own copy, and `cur[pos]` is simply overwritten by the next choice. Only `count` is shared, through a pointer, so `(*count)++` needs its parentheses. Also note `cur[pos] = '\\0'` before the copy: without the terminator, `strcmp` would read past the string." },

  { id: "recursion-3", title: "All permutations in lexicographic order", difficulty: "Medium",
    statement: "Given `n` **distinct** ints `nums` sorted ascending, write every permutation into `out` (one per row) in **lexicographic order**, and return how many you wrote. Use backtracking: build the permutation in a `cur` array one position at a time; at each depth try every unused number, smallest first, mark it used, recurse, then **unmark it** on the way back.",
    examples: [
      { input: "nums = [1,2,3]", output: "6 rows: [1,2,3],[1,3,2],[2,1,3],[2,3,1],[3,1,2],[3,2,1]" },
      { input: "nums = [0,1]", output: "2 rows: [0,1],[1,0]" },
      { input: "nums = [7]", output: "1 row: [7]" }
    ],
    constraints: ["`1 <= n <= 6` (`MAXN`)", "`nums` is sorted ascending and has no duplicates", "`out` has room for `n!` rows (at most 720)"],
    starter: String.raw`#include <stdio.h>
#include <string.h>
#include <stdbool.h>

#define MAXN 6

/* Write all permutations of nums[0..n) into out in lexicographic order.
   Return the number of rows written. */
int permute(const int *nums, int n, int out[][MAXN])
{
    /* TODO: a recursive helper with cur[], used[], depth and a row counter */
    (void)nums; (void)n; (void)out;
    return 0;
}

static int out[720][MAXN];
static int passed = 0, total = 0;

static void expect(int ok, const char *name)
{
    total++;
    if (ok)
        passed++;
    else
        printf("FAIL %s\n", name);
}

static int row_is(int r, const int *want, int n)
{
    return memcmp(out[r], want, (size_t)n * sizeof *want) == 0;
}

/* Every row is lexicographically bigger than the one before. */
static int strictly_increasing(int rows, int n)
{
    for (int r = 1; r < rows; r++) {
        int i = 0;
        while (i < n && out[r - 1][i] == out[r][i])
            i++;
        if (i == n || out[r - 1][i] > out[r][i])
            return 0;                   /* equal, or out of order */
    }
    return 1;
}

int main(void)
{
    int a3[] = {1, 2, 3};
    int w3[6][3] = {{1,2,3},{1,3,2},{2,1,3},{2,3,1},{3,1,2},{3,2,1}};
    int c = permute(a3, 3, out);
    int ok = (c == 6);
    for (int r = 0; ok && r < 6; r++)
        ok = row_is(r, w3[r], 3);
    expect(ok, "n = 3 all rows");

    int a1[] = {7};
    c = permute(a1, 1, out);
    expect(c == 1 && out[0][0] == 7, "n = 1");

    int a2[] = {0, 1};
    c = permute(a2, 2, out);
    expect(c == 2 && out[0][0] == 0 && out[1][0] == 1 && out[1][1] == 0, "n = 2");

    int a4[] = {1, 2, 3, 4};
    c = permute(a4, 4, out);
    expect(c == 24, "n = 4 count");
    {
        int first[] = {1, 2, 3, 4}, last[] = {4, 3, 2, 1};
        expect(c == 24 && row_is(0, first, 4) && row_is(23, last, 4), "n = 4 first and last");
    }

    int a5[] = {-3, -1, 0, 2, 4};
    c = permute(a5, 5, out);
    {
        int second[] = {-3, -1, 0, 4, 2};
        expect(c == 120 && row_is(1, second, 5), "negatives, second row");
    }

    int a6[] = {1, 2, 3, 4, 5, 6};
    c = permute(a6, 6, out);
    expect(c == 720, "n = 6 count");
    expect(c == 720 && strictly_increasing(720, 6), "n = 6 sorted and distinct");

    printf("Passed %d/%d tests\n", passed, total);
    return 0;
}`,
    tests: 8,
    hints: [
      "Helper signature idea: `static void build(const int *nums, int n, int depth, int *cur, bool *used, int out[][MAXN], int *count)`. Pass the counter by pointer so every level sees the same one.",
      "Base case: `depth == n` means `cur` is complete: copy it into `out[*count]` and do `(*count)++`.",
      "Loop `i` from 0 to n-1, skip `used[i]`. Set `used[i] = true; cur[depth] = nums[i];`, recurse with `depth + 1`, then `used[i] = false;`. Trying `i` in increasing order is what gives lexicographic order."
    ],
    solution: String.raw`#include <stdio.h>
#include <string.h>
#include <stdbool.h>

#define MAXN 6

static void build(const int *nums, int n, int depth, int *cur, bool *used,
                  int out[][MAXN], int *count)
{
    if (depth == n) {                               /* one full permutation */
        memcpy(out[*count], cur, (size_t)n * sizeof *cur);
        (*count)++;
        return;
    }
    for (int i = 0; i < n; i++) {
        if (used[i])
            continue;
        used[i] = true;                             /* choose */
        cur[depth] = nums[i];
        build(nums, n, depth + 1, cur, used, out, count);   /* explore */
        used[i] = false;                            /* un-choose */
    }
}

/* Write all permutations of nums[0..n) into out in lexicographic order.
   Return the number of rows written. */
int permute(const int *nums, int n, int out[][MAXN])
{
    int cur[MAXN];
    bool used[MAXN] = {false};
    int count = 0;
    build(nums, n, 0, cur, used, out, &count);
    return count;
}

static int out[720][MAXN];
static int passed = 0, total = 0;

static void expect(int ok, const char *name)
{
    total++;
    if (ok)
        passed++;
    else
        printf("FAIL %s\n", name);
}

static int row_is(int r, const int *want, int n)
{
    return memcmp(out[r], want, (size_t)n * sizeof *want) == 0;
}

/* Every row is lexicographically bigger than the one before. */
static int strictly_increasing(int rows, int n)
{
    for (int r = 1; r < rows; r++) {
        int i = 0;
        while (i < n && out[r - 1][i] == out[r][i])
            i++;
        if (i == n || out[r - 1][i] > out[r][i])
            return 0;                   /* equal, or out of order */
    }
    return 1;
}

int main(void)
{
    int a3[] = {1, 2, 3};
    int w3[6][3] = {{1,2,3},{1,3,2},{2,1,3},{2,3,1},{3,1,2},{3,2,1}};
    int c = permute(a3, 3, out);
    int ok = (c == 6);
    for (int r = 0; ok && r < 6; r++)
        ok = row_is(r, w3[r], 3);
    expect(ok, "n = 3 all rows");

    int a1[] = {7};
    c = permute(a1, 1, out);
    expect(c == 1 && out[0][0] == 7, "n = 1");

    int a2[] = {0, 1};
    c = permute(a2, 2, out);
    expect(c == 2 && out[0][0] == 0 && out[1][0] == 1 && out[1][1] == 0, "n = 2");

    int a4[] = {1, 2, 3, 4};
    c = permute(a4, 4, out);
    expect(c == 24, "n = 4 count");
    {
        int first[] = {1, 2, 3, 4}, last[] = {4, 3, 2, 1};
        expect(c == 24 && row_is(0, first, 4) && row_is(23, last, 4), "n = 4 first and last");
    }

    int a5[] = {-3, -1, 0, 2, 4};
    c = permute(a5, 5, out);
    {
        int second[] = {-3, -1, 0, 4, 2};
        expect(c == 120 && row_is(1, second, 5), "negatives, second row");
    }

    int a6[] = {1, 2, 3, 4, 5, 6};
    c = permute(a6, 6, out);
    expect(c == 720, "n = 6 count");
    expect(c == 720 && strictly_increasing(720, 6), "n = 6 sorted and distinct");

    printf("Passed %d/%d tests\n", passed, total);
    return 0;
}`,
    complexity: "O(n * n!) time (n! leaves, each copied in O(n)); O(n) stack depth plus the output",
    explain: "Backtracking is choose, explore, un-choose. Depth `d` of the recursion fills position `d` of `cur`; the `used` flags say which numbers are already placed above you. Because the loop tries indexes in increasing order and `nums` is sorted, the first complete row is the sorted one and every later row is the next one in dictionary order, so the output comes out lexicographic without sorting. The step people forget is `used[i] = false;` after the recursive call: without it, a number stays blocked for the sibling branches and you get far fewer than `n!` rows. A seasoned reader also notices how state is shared: `cur`, `used` and `count` live in `permute`'s frame and every call gets **pointers** to them, so there is one copy of each, not one per frame, and `(*count)++` (with the parentheses) increments the shared counter, while `*count++` would move the pointer instead." }
]);
