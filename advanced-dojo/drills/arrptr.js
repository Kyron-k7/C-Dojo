Dojo.drills("arrptr", {
  intro: "Because an array decays to a pointer, every LeetCode array problem in C is really a pointer problem: half-open ranges for binary search, `a + k` to pass a subarray, `w - a` to get a count, and row pointers for grids. Fluency here turns off-by-one bugs into habits you no longer make.",
  map: [
    { concept: "Half-open range `[first, last)` with an end pointer",
      pattern: "Binary search (lower bound)",
      problems: ["704. Binary Search", "35. Search Insert Position", "34. Find First and Last Position of Element in Sorted Array"],
      move: "Loop `while (first < last) { const int *mid = first + (last - first) / 2; ... }` and the answer is where `first` stops." },
    { concept: "Pointer subtraction gives an element count or index",
      pattern: "Return a length or an index from a pointer walk",
      problems: ["26. Remove Duplicates from Sorted Array", "80. Remove Duplicates from Sorted Array II", "27. Remove Element"],
      move: "Finish with `return (int)(w - nums);`; the difference is already in elements, never bytes." },
    { concept: "Decay: `a + k` is a subarray you can pass on",
      pattern: "Divide and conquer, reverse-a-range tricks",
      problems: ["189. Rotate Array", "912. Sort an Array", "108. Convert Sorted Array to Binary Search Tree"],
      move: "Call `solve(a, mid)` and `solve(a + mid, n - mid)`: the callee never knows it got a slice." },
    { concept: "Write pointer that moves backwards from the end",
      pattern: "Merge from the back without extra space",
      problems: ["88. Merge Sorted Array", "977. Squares of a Sorted Array"],
      move: "Set `int *w = a + na + nb;` and fill with `*--w = bigger;` so nothing unread is overwritten." },
    { concept: "Row pointers: `m[r]` is a pointer to row `r`",
      pattern: "Matrix and grid traversal",
      problems: ["48. Rotate Image", "54. Spiral Matrix", "73. Set Matrix Zeroes", "200. Number of Islands"],
      move: "Treat each `m[r]` as a 1D array: reverse it, swap it with another row pointer, or walk it with `int *p = m[r];`." }
  ],
  drills: [
    { id: "arrptr-d1",
      title: "Lower bound on a half-open pointer range",
      minutes: 5,
      prompt: "Write `const int *lower_bound(const int *first, const int *last, int x)` for a sorted range `[first, last)`: return a pointer to the first element `>= x`, or `last` if there is none. Use pointer arithmetic for the midpoint (`first + (last - first) / 2`), no indexes. In `main`, use `p - a` to turn the result into an index and check several values, including below and above the range, and print `OK`. The index is the answer to 35. Search Insert Position; call it twice to solve 34.",
      solution: String.raw`#include <stdio.h>

const int *lower_bound(const int *first, const int *last, int x)
{
    while (first < last) {
        const int *mid = first + (last - first) / 2;
        if (*mid < x)
            first = mid + 1;
        else
            last = mid;
    }
    return first;
}

int main(void)
{
    int a[] = {1, 3, 5, 5, 5, 8};
    const int *end = a + 6;
    int ok = 1;
    ok &= lower_bound(a, end, 5) - a == 2;
    ok &= lower_bound(a, end, 4) - a == 2;
    ok &= lower_bound(a, end, 0) - a == 0;
    ok &= lower_bound(a, end, 8) - a == 5;
    ok &= lower_bound(a, end, 9) == end;
    ok &= lower_bound(a, end, 6) - a == 5;
    ok &= lower_bound(a, a, 1) == a;              /* empty range */
    puts(ok ? "OK" : "FAIL");
    return !ok;
}`,
      tip: "Half-open ranges remove all the `- 1` and `<=` agonising: the loop ends when `first == last`, and an empty range is just `first == last`. `first + (last - first) / 2` never forms a pointer outside the range, which `(first + last) / 2` could not even compile." },
    { id: "arrptr-d2",
      title: "Merge two sorted arrays from the back",
      minutes: 6,
      prompt: "Write `void merge_back(int *a, int na, const int *b, int nb)`: `a` has room for `na + nb` ints and its first `na` are sorted; `b` holds `nb` sorted ints. Merge `b` into `a` so all `na + nb` are sorted, in place, using three pointers: one at the last real element of each input and a write pointer starting one past the end of `a`, filled with `*--w`. This is 88. Merge Sorted Array. Check a few cases in `main` and print `OK`.",
      solution: String.raw`#include <stdio.h>

void merge_back(int *a, int na, const int *b, int nb)
{
    int *w = a + na + nb;          /* one past the last slot */
    int *pa = a + na;              /* one past last real a */
    const int *pb = b + nb;        /* one past last b */
    while (pb > b) {
        if (pa > a && pa[-1] > pb[-1])
            *--w = *--pa;
        else
            *--w = *--pb;
    }
}

static int same(const int *x, const int *y, int n)
{
    for (int i = 0; i < n; i++)
        if (x[i] != y[i])
            return 0;
    return 1;
}

int main(void)
{
    int a[6] = {1, 2, 3};
    int b[] = {2, 5, 6};
    int wa[] = {1, 2, 2, 3, 5, 6};
    int c[3] = {0};
    int d[] = {-1, 4, 9};
    int wc[] = {-1, 4, 9};
    int e[2] = {7, 8};
    int we[] = {7, 8};
    merge_back(a, 3, b, 3);
    merge_back(c, 0, d, 3);
    merge_back(e, 2, d, 0);                    /* nothing to merge */
    int ok = same(a, wa, 6) && same(c, wc, 3) && same(e, we, 2);
    puts(ok ? "OK" : "FAIL");
    return !ok;
}`,
      tip: "Keeping every pointer one past the element it refers to means you never point before an array: compare with `pa[-1]`, step with `*--pa`. The loop stops when `b` is used up, because whatever is left of `a` is already in place." },
    { id: "arrptr-d3",
      title: "Rotate a square matrix 90 degrees clockwise",
      minutes: 8,
      prompt: "With `#define MAXN 4`, write `void rotate90(int (*m)[MAXN], int n)` that rotates the top-left `n x n` block of `m` 90 degrees clockwise **in place**: first transpose (swap `m[i][j]` with `m[j][i]` for `j > i`), then reverse each row using two `int *` pointers on `m[i]`. This is 48. Rotate Image. In `main`, rotate a 3x3 and a 4x4, compare with the expected matrices and print `OK`.",
      solution: String.raw`#include <stdio.h>

#define MAXN 4

static void swap(int *x, int *y)
{
    int t = *x; *x = *y; *y = t;
}

void rotate90(int (*m)[MAXN], int n)
{
    for (int i = 0; i < n; i++)
        for (int j = i + 1; j < n; j++)
            swap(&m[i][j], &m[j][i]);
    for (int i = 0; i < n; i++) {
        int *l = m[i];
        int *r = m[i] + n - 1;
        while (l < r)
            swap(l++, r--);
    }
}

static int same(int (*x)[MAXN], int (*y)[MAXN], int n)
{
    for (int i = 0; i < n; i++)
        for (int j = 0; j < n; j++)
            if (x[i][j] != y[i][j])
                return 0;
    return 1;
}

int main(void)
{
    int a[MAXN][MAXN] = { {1, 2, 3}, {4, 5, 6}, {7, 8, 9} };
    int wa[MAXN][MAXN] = { {7, 4, 1}, {8, 5, 2}, {9, 6, 3} };
    int b[MAXN][MAXN] = { {5, 1, 9, 11}, {2, 4, 8, 10}, {13, 3, 6, 7}, {15, 14, 12, 16} };
    int wb[MAXN][MAXN] = { {15, 13, 2, 5}, {14, 3, 4, 1}, {12, 6, 8, 9}, {16, 7, 10, 11} };
    rotate90(a, 3);
    rotate90(b, 4);
    int ok = same(a, wa, 3) && same(b, wb, 4);
    puts(ok ? "OK" : "FAIL");
    return !ok;
}`,
      tip: "`int (*m)[MAXN]` is a pointer to a row, so `m[i]` decays to an `int *` you can walk like any 1D array, and the row reverse is the same two-pointer loop as 344. Reverse String. Start the transpose at `j = i + 1`, or every pair is swapped twice and nothing changes." }
  ]
});
