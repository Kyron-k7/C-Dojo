Dojo.drills("recursion", {
  intro: "A large share of LeetCode Mediums are recursion in disguise: tree problems, DFS on grids, backtracking, divide and conquer, and top-down DP. If writing \"base case, smaller call, combine\" is automatic, you can spend your time on what the subproblem is.",
  map: [
    { concept: "Base case plus one smaller call",
      pattern: "Simple recursion on a shrinking input",
      problems: ["509. Fibonacci Number", "206. Reverse Linked List", "21. Merge Two Sorted Lists"],
      move: "Write the `if (n <= 1) return ...;` line first, then the one call on `n - 1` or `head->next`." },
    { concept: "Remembering answers to repeated subcalls",
      pattern: "Top-down DP (memoization)",
      problems: ["70. Climbing Stairs", "62. Unique Paths", "322. Coin Change"],
      move: "Pass a `long long *memo` zeroed by the caller and start with `if (memo[n]) return memo[n];`." },
    { concept: "Recursion over arrays: pointer plus length",
      pattern: "Divide and conquer",
      problems: ["912. Sort an Array", "108. Convert Sorted Array to Binary Search Tree", "169. Majority Element"],
      move: "Split with `size_t mid = n / 2;` and recurse on `(a, mid)` and `(a + mid, n - mid)`." },
    { concept: "One frame per decision, undo on the way back",
      pattern: "Backtracking",
      problems: ["78. Subsets", "46. Permutations", "22. Generate Parentheses", "39. Combination Sum"],
      move: "Write `cur[len] = choice;` then recurse with `len + 1`; returning restores the old `len`, which is the undo." },
    { concept: "Recursive calls on neighbours with a visited mark",
      pattern: "DFS on a grid",
      problems: ["200. Number of Islands", "733. Flood Fill", "695. Max Area of Island"],
      move: "Bounds check first, then mark the cell, then call yourself on the 4 neighbours." },
    { concept: "Two recursive calls on the children",
      pattern: "Binary tree recursion",
      problems: ["104. Maximum Depth of Binary Tree", "226. Invert Binary Tree", "100. Same Tree"],
      move: "`if (!root) return 0; int l = f(root->left), r = f(root->right); return combine(l, r);`" }
  ],
  drills: [
    { id: "recursion-d1",
      title: "Climbing stairs with a memo table",
      minutes: 4,
      prompt: "Write `long long climb(int n, long long *memo)` that returns the number of ways to climb `n` steps taking 1 or 2 at a time (`climb(1) = 1`, `climb(2) = 2`). It is recursive: `climb(n) = climb(n-1) + climb(n-2)`, but cache each answer in `memo[n]` (the caller zeroes `memo`, size `n + 1`; 0 means \"not computed yet\"). In `main`, check `climb(5) == 8` and `climb(50) == 20365011074` (impossible without the memo) and print `OK`. This is 70. Climbing Stairs and the template for every top-down DP.",
      solution: String.raw`#include <stdio.h>

long long climb(int n, long long *memo)
{
    if (n <= 2)
        return n;
    if (memo[n])
        return memo[n];
    memo[n] = climb(n - 1, memo) + climb(n - 2, memo);
    return memo[n];
}

int main(void)
{
    long long memo[51] = {0};
    int ok = climb(1, memo) == 1 && climb(2, memo) == 2 && climb(5, memo) == 8
          && climb(50, memo) == 20365011074LL;
    puts(ok ? "OK" : "FAIL");
    return !ok;
}`,
      tip: "Without the memo, the call tree doubles at every level (about 2^n calls); with it, each `n` is computed once. Check the base case before touching `memo[n]` so small `n` never reads out of range, and use `long long`: the answer passes `INT_MAX` at `n = 46`." },
    { id: "recursion-d2",
      title: "All subsets by skip-or-take",
      minutes: 7,
      prompt: "With `#define MAXN 4`, write `void subsets(const char *s, int n, int i, char *cur, int len, char (*out)[MAXN + 1], int *count)`. At index `i`, first recurse **skipping** `s[i]`, then put `s[i]` in `cur[len]` and recurse **taking** it. When `i == n`, copy `cur[0..len)` into `out[*count]` as a string and increment `*count`. In `main`, for `\"abc\"` check you get 8 subsets in the order `\"\", \"c\", \"b\", \"bc\", \"a\", \"ac\", \"ab\", \"abc\"` and print `OK`. This is the decision tree behind 78. Subsets, 90. Subsets II and 39. Combination Sum.",
      solution: String.raw`#include <stdio.h>
#include <string.h>

#define MAXN 4

void subsets(const char *s, int n, int i, char *cur, int len,
             char (*out)[MAXN + 1], int *count)
{
    if (i == n) {
        memcpy(out[*count], cur, (size_t)len);
        out[*count][len] = '\0';
        (*count)++;
        return;
    }
    subsets(s, n, i + 1, cur, len, out, count);          /* skip s[i] */
    cur[len] = s[i];
    subsets(s, n, i + 1, cur, len + 1, out, count);      /* take s[i] */
}

int main(void)
{
    char out[1 << MAXN][MAXN + 1];
    char cur[MAXN];
    int count = 0;
    const char *want[] = {"", "c", "b", "bc", "a", "ac", "ab", "abc"};
    subsets("abc", 3, 0, cur, 0, out, &count);
    int ok = count == 8;
    for (int k = 0; ok && k < 8; k++)
        ok = strcmp(out[k], want[k]) == 0;
    puts(ok ? "OK" : "FAIL");
    return !ok;
}`,
      tip: "Each frame makes one binary decision, so the tree has 2^n leaves and each leaf is one subset. There is no explicit undo: `len` is a by-value parameter, so returning to the caller automatically forgets the taken element. `count` must be an `int *`, or every frame would count on its own copy." },
    { id: "recursion-d3",
      title: "Merge sort with pointer plus length",
      minutes: 10,
      prompt: "Write `void merge_sort(int *a, size_t n, int *tmp)` that sorts `n` ints ascending: if `n < 2` return; otherwise sort `a[0..mid)` and `a[mid..n)` recursively (pass `a + mid`), merge the two halves into `tmp`, and copy back with `memcpy`. `tmp` is a caller-provided buffer of at least `n` ints. In `main`, malloc `tmp`, sort a few arrays (with duplicates and negatives), check them, free, and print `OK`. This is 912. Sort an Array, and the same split solves 148. Sort List and 315. Count of Smaller Numbers After Self.",
      solution: String.raw`#include <stdio.h>
#include <stdlib.h>
#include <string.h>

void merge_sort(int *a, size_t n, int *tmp)
{
    if (n < 2)
        return;
    size_t mid = n / 2;
    merge_sort(a, mid, tmp);
    merge_sort(a + mid, n - mid, tmp);
    size_t i = 0, j = mid, k = 0;
    while (i < mid && j < n)
        tmp[k++] = (a[j] < a[i]) ? a[j++] : a[i++];
    while (i < mid)
        tmp[k++] = a[i++];
    while (j < n)
        tmp[k++] = a[j++];
    memcpy(a, tmp, n * sizeof *a);
}

static int sorted_same(const int *x, const int *y, size_t n)
{
    for (size_t i = 0; i < n; i++)
        if (x[i] != y[i])
            return 0;
    return 1;
}

int main(void)
{
    int a[] = {5, 2, 3, 1};
    int wa[] = {1, 2, 3, 5};
    int b[] = {5, 1, 1, 2, 0, 0, -7, 9};
    int wb[] = {-7, 0, 0, 1, 1, 2, 5, 9};
    int c[] = {42};
    int *tmp = malloc(8 * sizeof *tmp);
    if (tmp == NULL)
        return 1;
    merge_sort(a, 4, tmp);
    merge_sort(b, 8, tmp);
    merge_sort(c, 1, tmp);
    int ok = sorted_same(a, wa, 4) && sorted_same(b, wb, 8) && c[0] == 42;
    free(tmp);
    puts(ok ? "OK" : "FAIL");
    return !ok;
}`,
      tip: "The callee never knows it got half an array: `a + mid` with `n - mid` is a complete array to it. Take from the right half only when it is strictly smaller (`a[j] < a[i]`), which keeps the sort stable; one shared `tmp` avoids a malloc per call, which matters on an MCU heap." }
  ]
});
