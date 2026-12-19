Dojo.drills("dynalloc", {
  intro: "In LeetCode C you allocate on almost every problem: the returned array, a zeroed lookup table, a DP row, a jagged 2D result. Getting `count * sizeof *p`, the `+ 1` for strings and the matching `free` right on the first try is what keeps you from losing ten minutes to a crash.",
  map: [
    { concept: "`malloc(count * sizeof *p)` for a result the caller frees",
      pattern: "Return a new array plus `*returnSize`",
      problems: ["977. Squares of a Sorted Array", "238. Product of Array Except Self", "1. Two Sum"],
      move: "`int *out = malloc((size_t)n * sizeof *out); *returnSize = n; return out;` and let the caller own it." },
    { concept: "`calloc` for a table that must start at zero",
      pattern: "Seen / count table indexed by value",
      problems: ["268. Missing Number", "448. Find All Numbers Disappeared in an Array", "645. Set Mismatch"],
      move: "`bool *seen = calloc((size_t)n + 1, sizeof *seen);` gives a zeroed flag per possible value; free it before returning." },
    { concept: "An array of row pointers, each row allocated separately",
      pattern: "Jagged 2D results (`int **` plus `int **returnColumnSizes`)",
      problems: ["118. Pascal's Triangle", "15. 3Sum", "56. Merge Intervals"],
      move: "Allocate `int **rows = malloc(r * sizeof *rows);`, then `rows[i] = malloc(len_i * sizeof *rows[i]);`, and free in reverse." },
    { concept: "Growable buffer: double the capacity with the safe `realloc` pattern",
      pattern: "Stack or result list of unknown size",
      problems: ["20. Valid Parentheses", "22. Generate Parentheses", "78. Subsets"],
      move: "`int *t = realloc(buf, 2 * cap * sizeof *t); if (!t) { free(buf); return ...; } buf = t; cap *= 2;`" },
    { concept: "Run-time-sized scratch array",
      pattern: "1D dynamic programming table",
      problems: ["70. Climbing Stairs", "322. Coin Change", "300. Longest Increasing Subsequence"],
      move: "`int *dp = malloc(((size_t)n + 1) * sizeof *dp);`, fill it, read `dp[n]` into a local, `free(dp)`, then return the local." },
    { concept: "`malloc(len + 1)` for a built string",
      pattern: "Return a new string",
      problems: ["228. Summary Ranges", "151. Reverse Words in a String", "14. Longest Common Prefix"],
      move: "Compute the exact length first, `malloc(len + 1)`, write the characters and finish with `s[len] = '\\0';`." }
  ],
  drills: [
    { id: "dynalloc-d1",
      title: "Missing number with a calloc'd seen table",
      minutes: 4,
      prompt: "Write `int missing_number(const int *a, int n)`: the array holds `n` distinct values from `0..n`, so exactly one is missing; return it. Use `calloc` to get a zeroed `bool` table of `n + 1` flags, mark each value, find the unmarked one, and free the table before returning. Return -1 if `calloc` fails. In `main`, check a few cases and print `OK`. This is 268. Missing Number, and the same table solves 448 and 645.",
      solution: String.raw`#include <stdbool.h>
#include <stdio.h>
#include <stdlib.h>

int missing_number(const int *a, int n)
{
    bool *seen = calloc((size_t)n + 1, sizeof *seen);
    if (seen == NULL)
        return -1;
    for (int i = 0; i < n; i++)
        seen[a[i]] = true;
    int ans = -1;
    for (int v = 0; v <= n; v++)
        if (!seen[v]) {
            ans = v;
            break;
        }
    free(seen);
    return ans;
}

int main(void)
{
    int a[] = {3, 0, 1};
    int b[] = {0, 1};
    int c[] = {9, 6, 4, 2, 3, 5, 7, 0, 1};
    int ok = missing_number(a, 3) == 2 && missing_number(b, 2) == 2
          && missing_number(c, 9) == 8 && missing_number(NULL, 0) == 0;
    puts(ok ? "OK" : "FAIL");
    return !ok;
}`,
      tip: "`calloc` gives you the zeroing for free and checks `count * size` for overflow. Save the answer in a local, free, then return: returning from inside the loop is how a table leaks. (The O(1)-space trick for 268 is XOR or the sum formula; the table is the reflex that generalises.)" },
    { id: "dynalloc-d2",
      title: "Join words into one exact-size string",
      minutes: 6,
      prompt: "Write `char *join(const char *const *words, size_t n, char sep)` that returns a newly malloc'd string with the `n` words separated by `sep`, e.g. `{\"the\", \"sky\", \"is\"}` with `' '` gives `\"the sky is\"`. Compute the exact length first, allocate `len + 1`, then copy with `memcpy`. For `n == 0` return an empty malloc'd string. Return NULL if malloc fails. In `main`, check two cases with `strcmp`, free the results, print `OK`. This is the output step of 151. Reverse Words in a String and 228. Summary Ranges.",
      solution: String.raw`#include <stdio.h>
#include <stdlib.h>
#include <string.h>

char *join(const char *const *words, size_t n, char sep)
{
    size_t len = n > 0 ? n - 1 : 0;          /* separators */
    for (size_t i = 0; i < n; i++)
        len += strlen(words[i]);
    char *s = malloc(len + 1);
    if (s == NULL)
        return NULL;
    char *w = s;
    for (size_t i = 0; i < n; i++) {
        size_t k = strlen(words[i]);
        if (i > 0)
            *w++ = sep;
        memcpy(w, words[i], k);
        w += k;
    }
    *w = '\0';
    return s;
}

int main(void)
{
    const char *a[] = {"the", "sky", "is", "blue"};
    char *s1 = join(a, 4, ' ');
    char *s2 = join(a, 0, ',');
    int ok = s1 && s2 && strcmp(s1, "the sky is blue") == 0 && strcmp(s2, "") == 0;
    free(s1);
    free(s2);
    puts(ok ? "OK" : "FAIL");
    return !ok;
}`,
      tip: "The pattern is measure, allocate `len + 1`, write, terminate. A write pointer `w` that moves forward is cleaner than tracking an offset, and `w - s == len` at the end is a quick sanity check. Missing the `+ 1` is the most common heap overflow in C." },
    { id: "dynalloc-d3",
      title: "Pascal's triangle as a jagged heap array",
      minutes: 10,
      prompt: "Write `int **generate(int numRows, int *returnSize, int **returnColumnSizes)` with LeetCode's exact signature for 118. Pascal's Triangle: row `i` has `i + 1` ints, the edges are 1 and each inner value is the sum of the two above. Allocate the row-pointer array, each row, and the column-sizes array. Also write `void free_rows(int **rows, int n, int *cols)`. In `main`, build 5 rows, check row 4 is `1 4 6 4 1` and the sizes are right, free everything and print `OK`. (Skip malloc-failure cleanup to stay in time; mention it in your head.)",
      solution: String.raw`#include <stdio.h>
#include <stdlib.h>

int **generate(int numRows, int *returnSize, int **returnColumnSizes)
{
    int **rows = malloc((size_t)numRows * sizeof *rows);
    int *cols = malloc((size_t)numRows * sizeof *cols);
    for (int i = 0; i < numRows; i++) {
        cols[i] = i + 1;
        rows[i] = malloc((size_t)(i + 1) * sizeof *rows[i]);
        rows[i][0] = rows[i][i] = 1;
        for (int j = 1; j < i; j++)
            rows[i][j] = rows[i - 1][j - 1] + rows[i - 1][j];
    }
    *returnSize = numRows;
    *returnColumnSizes = cols;
    return rows;
}

void free_rows(int **rows, int n, int *cols)
{
    for (int i = 0; i < n; i++)
        free(rows[i]);
    free(rows);
    free(cols);
}

int main(void)
{
    int n = 0;
    int *cols = NULL;
    int **t = generate(5, &n, &cols);
    int want[] = {1, 4, 6, 4, 1};
    int ok = n == 5;
    for (int i = 0; ok && i < 5; i++)
        ok = cols[i] == i + 1;
    for (int j = 0; ok && j < 5; j++)
        ok = t[4][j] == want[j];
    free_rows(t, n, cols);
    puts(ok ? "OK" : "FAIL");
    return !ok;
}`,
      tip: "Read `int **returnColumnSizes` as \"give me back an `int *`\": you allocate the array and store it with `*returnColumnSizes = cols;`. `sizeof *rows` is the size of a row pointer and `sizeof *rows[i]` the size of an int, so the sizes stay right if the types change. Free rows first, then the spine." }
  ]
});
