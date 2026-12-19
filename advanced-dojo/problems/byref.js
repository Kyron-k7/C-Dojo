Dojo.problems("byref", [
  { id: "byref-1", title: "Min and max in one pass", difficulty: "Easy",
    statement: "Write `bool min_max(const int *a, size_t n, int *mn, int *mx)` that finds the smallest and largest of `n` ints in **one pass** and reports them through the two **out-parameters**. Return `true` on success. If `n == 0` there is no answer: return `false` and leave `*mn` and `*mx` untouched. Bonus: process elements in pairs to use about `3n/2` comparisons instead of `2n`.",
    examples: [
      { input: "a = [3, 1, 4, 1, 5, 9, 2, 6]", output: "true, *mn = 1, *mx = 9" },
      { input: "a = [7]", output: "true, *mn = 7, *mx = 7" },
      { input: "a = []", output: "false, outputs unchanged" }
    ],
    constraints: ["`0 <= n <= 10^5`", "`INT_MIN <= a[i] <= INT_MAX`", "`mn` and `mx` are valid pointers"],
    starter: String.raw`#include <stdio.h>
#include <stdbool.h>
#include <stddef.h>
#include <limits.h>

bool min_max(const int *a, size_t n, int *mn, int *mx)
{
    /* TODO: track lo and hi in locals, write *mn and *mx once at the end */
    (void)a; (void)n; (void)mn; (void)mx;
    return false;
}

int main(void)
{
    struct { int a[8]; size_t n; bool ok; int mn, mx; } tc[] = {
        { {3, 1, 4, 1, 5, 9, 2, 6}, 8, true, 1, 9 },
        { {7}, 1, true, 7, 7 },
        { {0}, 0, false, 111, 222 },
        { {-5, -2, -9}, 3, true, -9, -2 },
        { {INT_MAX, INT_MIN}, 2, true, INT_MIN, INT_MAX },
        { {2, 2, 2, 2}, 4, true, 2, 2 },
        { {1, 2, 3, 4, 5}, 5, true, 1, 5 },
        { {5, 4, 3, 2, 1, 0}, 6, true, 0, 5 },
    };
    const int N = (int)(sizeof tc / sizeof tc[0]);
    int passed = 0;
    for (int i = 0; i < N; i++) {
        int mn = 111, mx = 222;           /* sentinels: must survive n == 0 */
        bool ok = min_max(tc[i].a, tc[i].n, &mn, &mx);
        if (ok == tc[i].ok && mn == tc[i].mn && mx == tc[i].mx)
            passed++;
        else
            printf("FAIL: test %d expected %d,%d,%d got %d,%d,%d\n", i + 1,
                   tc[i].ok, tc[i].mn, tc[i].mx, ok, mn, mx);
    }
    printf("Passed %d/%d tests\n", passed, N);
    return 0;
}`,
    tests: 8,
    hints: [
      "The caller passes `&mn` and `&mx`. Writing `*mn = value;` stores into the caller's variable. Writing `mn = ...` would only change your local copy of the pointer.",
      "Check `n == 0` first and return `false` before touching anything. Then start `lo = hi = a[0]` in locals (never `0` or a magic number) and write through the pointers once at the end.",
      "Pairs trick: compare `a[i]` with `a[i+1]` first, then the smaller one only against `lo` and the larger one only against `hi`. That is 3 comparisons per 2 elements. Handle the leftover element when the count is odd."
    ],
    solution: String.raw`#include <stdio.h>
#include <stdbool.h>
#include <stddef.h>
#include <limits.h>

bool min_max(const int *a, size_t n, int *mn, int *mx)
{
    if (n == 0)
        return false;                 /* outputs untouched */

    int lo, hi;
    size_t i;
    if (n % 2) {                      /* odd: seed with one element */
        lo = hi = a[0];
        i = 1;
    } else {                          /* even: seed with the first pair */
        if (a[0] < a[1]) { lo = a[0]; hi = a[1]; }
        else             { lo = a[1]; hi = a[0]; }
        i = 2;
    }
    for (; i + 1 < n; i += 2) {       /* 3 comparisons per pair */
        int small = a[i], big = a[i + 1];
        if (small > big) { small = a[i + 1]; big = a[i]; }
        if (small < lo) lo = small;
        if (big > hi)   hi = big;
    }
    *mn = lo;                         /* write the caller's variables */
    *mx = hi;
    return true;
}

int main(void)
{
    struct { int a[8]; size_t n; bool ok; int mn, mx; } tc[] = {
        { {3, 1, 4, 1, 5, 9, 2, 6}, 8, true, 1, 9 },
        { {7}, 1, true, 7, 7 },
        { {0}, 0, false, 111, 222 },
        { {-5, -2, -9}, 3, true, -9, -2 },
        { {INT_MAX, INT_MIN}, 2, true, INT_MIN, INT_MAX },
        { {2, 2, 2, 2}, 4, true, 2, 2 },
        { {1, 2, 3, 4, 5}, 5, true, 1, 5 },
        { {5, 4, 3, 2, 1, 0}, 6, true, 0, 5 },
    };
    const int N = (int)(sizeof tc / sizeof tc[0]);
    int passed = 0;
    for (int i = 0; i < N; i++) {
        int mn = 111, mx = 222;           /* sentinels: must survive n == 0 */
        bool ok = min_max(tc[i].a, tc[i].n, &mn, &mx);
        if (ok == tc[i].ok && mn == tc[i].mn && mx == tc[i].mx)
            passed++;
        else
            printf("FAIL: test %d expected %d,%d,%d got %d,%d,%d\n", i + 1,
                   tc[i].ok, tc[i].mn, tc[i].mx, ok, mn, mx);
    }
    printf("Passed %d/%d tests\n", passed, N);
    return 0;
}`,
    complexity: "O(n) time with about 3n/2 comparisons, O(1) space",
    explain: "A C function returns one value, so two results travel back through pointers the caller supplies, and the return value is kept for the status. That is the most common signature shape in C libraries and HAL code: `bool f(inputs..., T *out1, T *out2)`. The pairs trick works because inside each pair only the smaller element can be a new minimum and only the larger can be a new maximum. A seasoned programmer notices three things: the input is `const int *` (read only) while the outputs are plain `int *` (written), so the signature alone shows the data flow; the seeds come from the data, so `INT_MIN` and `INT_MAX` inputs work; and nothing is written on failure, so the caller's variables are never left half-updated."
  },
  { id: "byref-2", title: "Divide two integers", difficulty: "Medium",
    statement: "Write `bool divmod(int dividend, int divisor, int *quot, int *rem)` that computes the quotient (truncated toward zero, like C's `/`) and the remainder (with the sign of the dividend, like C's `%`) **without using `*`, `/` or `%`**, and returns both through the out-parameters. Return `false` and leave the outputs untouched when the divisor is 0 or the result would overflow (`INT_MIN / -1`).",
    examples: [
      { input: "dividend = 10, divisor = 3", output: "true, *quot = 3, *rem = 1" },
      { input: "dividend = -7, divisor = 3", output: "true, *quot = -2, *rem = -1", explain: "truncation toward zero: -2.33 becomes -2, and -2 * 3 + (-1) = -7" },
      { input: "dividend = 1, divisor = 0", output: "false" }
    ],
    constraints: ["`INT_MIN <= dividend, divisor <= INT_MAX`", "Do not use `*`, `/` or `%` in `divmod` (shifts, `+`, `-` are fine)"],
    starter: String.raw`#include <stdio.h>
#include <stdbool.h>
#include <limits.h>

bool divmod(int dividend, int divisor, int *quot, int *rem)
{
    /* TODO: reject bad input, work on magnitudes in long long, shift-subtract,
       then fix the signs and write *quot and *rem */
    (void)dividend; (void)divisor; (void)quot; (void)rem;
    return false;
}

int main(void)
{
    struct { int a, b; bool ok; } tc[] = {
        {10, 3, true}, {7, -3, true}, {-7, 3, true}, {-7, -3, true},
        {0, 5, true}, {INT_MIN, 1, true}, {INT_MIN, 2, true}, {INT_MAX, -1, true},
        {1, 0, false}, {INT_MIN, -1, false}, {INT_MAX, INT_MAX, true}, {5, 7, true},
    };
    const int N = (int)(sizeof tc / sizeof tc[0]);
    int passed = 0;
    for (int i = 0; i < N; i++) {
        int q = 12345, r = 6789;              /* sentinels for the false cases */
        bool ok = divmod(tc[i].a, tc[i].b, &q, &r);
        int wq = tc[i].ok ? tc[i].a / tc[i].b : 12345;
        int wr = tc[i].ok ? tc[i].a % tc[i].b : 6789;
        if (ok == tc[i].ok && q == wq && r == wr)
            passed++;
        else
            printf("FAIL: %d / %d expected %d,%d,%d got %d,%d,%d\n", tc[i].a, tc[i].b,
                   tc[i].ok, wq, wr, ok, q, r);
    }
    printf("Passed %d/%d tests\n", passed, N);
    return 0;
}`,
    tests: 12,
    hints: [
      "Reject `divisor == 0` and `dividend == INT_MIN && divisor == -1` first. Then take magnitudes in `long long`: `-(long long)INT_MIN` fits there but not in `int`.",
      "Long division in binary: for `s` from 31 down to 0, if `(b << s) <= a`, subtract `b << s` from `a` and add `1LL << s` to the quotient. What is left in `a` is the remainder magnitude.",
      "Signs: the quotient is negative when exactly one input is negative; the remainder takes the sign of the dividend. Only then write `*quot` and `*rem`."
    ],
    solution: String.raw`#include <stdio.h>
#include <stdbool.h>
#include <limits.h>

bool divmod(int dividend, int divisor, int *quot, int *rem)
{
    if (divisor == 0 || (dividend == INT_MIN && divisor == -1))
        return false;

    long long a = dividend < 0 ? -(long long)dividend : dividend;
    long long b = divisor  < 0 ? -(long long)divisor  : divisor;
    long long q = 0;
    for (int s = 31; s >= 0; s--) {
        if ((b << s) <= a) {          /* b << s is at most 2^62: no overflow */
            a -= b << s;
            q += 1LL << s;
        }
    }
    bool neg = (dividend < 0) != (divisor < 0);
    *quot = (int)(neg ? -q : q);
    *rem  = (int)(dividend < 0 ? -a : a);
    return true;
}

int main(void)
{
    struct { int a, b; bool ok; } tc[] = {
        {10, 3, true}, {7, -3, true}, {-7, 3, true}, {-7, -3, true},
        {0, 5, true}, {INT_MIN, 1, true}, {INT_MIN, 2, true}, {INT_MAX, -1, true},
        {1, 0, false}, {INT_MIN, -1, false}, {INT_MAX, INT_MAX, true}, {5, 7, true},
    };
    const int N = (int)(sizeof tc / sizeof tc[0]);
    int passed = 0;
    for (int i = 0; i < N; i++) {
        int q = 12345, r = 6789;              /* sentinels for the false cases */
        bool ok = divmod(tc[i].a, tc[i].b, &q, &r);
        int wq = tc[i].ok ? tc[i].a / tc[i].b : 12345;
        int wr = tc[i].ok ? tc[i].a % tc[i].b : 6789;
        if (ok == tc[i].ok && q == wq && r == wr)
            passed++;
        else
            printf("FAIL: %d / %d expected %d,%d,%d got %d,%d,%d\n", tc[i].a, tc[i].b,
                   tc[i].ok, wq, wr, ok, q, r);
    }
    printf("Passed %d/%d tests\n", passed, N);
    return 0;
}`,
    complexity: "O(32) = O(1) time, O(1) space",
    explain: "Shift-and-subtract is binary long division: at each bit position, take away the biggest shifted copy of the divisor that still fits, and set that bit of the quotient. It needs at most 32 steps regardless of the values, unlike repeated subtraction, which would loop two billion times for `INT_MAX / 1`. The by-reference shape is what makes the API honest: two results come back through `*quot` and `*rem`, and the `bool` return reports the two inputs that have no valid answer, instead of returning a magic value. A seasoned programmer notices the overflow traps: `-INT_MIN` does not fit in `int`, so magnitudes are computed in `long long`; `INT_MIN / -1` overflows even with the real `/` operator, which is undefined behaviour in C; and on Cortex-M0 cores without a divide instruction, the compiler's runtime library does exactly this loop for you."
  },
  { id: "byref-3", title: "First and last position in a sorted array", difficulty: "Medium",
    statement: "Given `n` ints sorted in non-decreasing order and a `target`, find the index of the **first** and the **last** occurrence of `target`. Write `void search_range(const int *a, size_t n, int target, int *first, int *last)`. It reports both indices through the **out-parameters**, or sets both to `-1` if `target` is absent. It must run in **O(log n)**: two binary searches, not a linear scan.",
    examples: [
      { input: "a = [5, 7, 7, 8, 8, 10], target = 8", output: "*first = 3, *last = 4" },
      { input: "a = [5, 7, 7, 8, 8, 10], target = 6", output: "*first = -1, *last = -1" },
      { input: "a = [], target = 0", output: "*first = -1, *last = -1" }
    ],
    constraints: ["`0 <= n <= 10^5`", "`INT_MIN <= a[i], target <= INT_MAX`", "`a` is sorted in non-decreasing order"],
    starter: String.raw`#include <stdio.h>
#include <stddef.h>
#include <limits.h>

void search_range(const int *a, size_t n, int target, int *first, int *last)
{
    /* TODO: two binary searches; write the results through first and last */
    (void)a; (void)n; (void)target;
    *first = -1;
    *last = -1;
}

int main(void)
{
    struct { int a[8]; size_t n; int target, first, last; } tc[] = {
        { {5, 7, 7, 8, 8, 10}, 6, 8, 3, 4 },
        { {5, 7, 7, 8, 8, 10}, 6, 6, -1, -1 },
        { {0}, 0, 0, -1, -1 },
        { {1}, 1, 1, 0, 0 },
        { {2, 2, 2, 2, 2}, 5, 2, 0, 4 },
        { {1, 2, 3, 4, 5}, 5, 5, 4, 4 },
        { {1, 2, 3, 4, 5}, 5, 1, 0, 0 },
        { {INT_MIN, INT_MIN, 0, INT_MAX, INT_MAX}, 5, INT_MAX, 3, 4 },
        { {1, 3, 3, 3, 5, 7, 7, 9}, 8, 3, 1, 3 },
        { {1, 3, 5}, 3, 10, -1, -1 },
    };
    const int N = (int)(sizeof tc / sizeof tc[0]);
    int passed = 0;
    for (int i = 0; i < N; i++) {
        int f = 99, l = 99;
        search_range(tc[i].a, tc[i].n, tc[i].target, &f, &l);
        if (f == tc[i].first && l == tc[i].last)
            passed++;
        else
            printf("FAIL: test %d expected %d,%d got %d,%d\n", i + 1,
                   tc[i].first, tc[i].last, f, l);
    }
    printf("Passed %d/%d tests\n", passed, N);
    return 0;
}`,
    tests: 10,
    hints: [
      "Write a helper `size_t lower_bound(const int *a, size_t n, int x)` that returns the first index whose value is `>= x`, or `n` if none. Use a half-open range `lo = 0, hi = n` and `mid = lo + (hi - lo) / 2`; if `a[mid] < x` then `lo = mid + 1`, else `hi = mid`.",
      "`first = lower_bound(target)`. If that is `n` or `a[first] != target`, the target is absent: write -1 to both outputs.",
      "For the last index, do not search for `target + 1`: it overflows at `INT_MAX`. Write `upper_bound` (first index with value `> x`: change `<` to `<=`) and subtract 1."
    ],
    solution: String.raw`#include <stdio.h>
#include <stddef.h>
#include <limits.h>

/* first index with a[i] >= x, or n */
static size_t lower_bound(const int *a, size_t n, int x)
{
    size_t lo = 0, hi = n;
    while (lo < hi) {
        size_t mid = lo + (hi - lo) / 2;
        if (a[mid] < x) lo = mid + 1; else hi = mid;
    }
    return lo;
}

/* first index with a[i] > x, or n */
static size_t upper_bound(const int *a, size_t n, int x)
{
    size_t lo = 0, hi = n;
    while (lo < hi) {
        size_t mid = lo + (hi - lo) / 2;
        if (a[mid] <= x) lo = mid + 1; else hi = mid;
    }
    return lo;
}

void search_range(const int *a, size_t n, int target, int *first, int *last)
{
    size_t lo = lower_bound(a, n, target);
    if (lo == n || a[lo] != target) {
        *first = -1;                  /* absent: write both outputs */
        *last = -1;
        return;
    }
    *first = (int)lo;
    *last = (int)upper_bound(a, n, target) - 1;
}

int main(void)
{
    struct { int a[8]; size_t n; int target, first, last; } tc[] = {
        { {5, 7, 7, 8, 8, 10}, 6, 8, 3, 4 },
        { {5, 7, 7, 8, 8, 10}, 6, 6, -1, -1 },
        { {0}, 0, 0, -1, -1 },
        { {1}, 1, 1, 0, 0 },
        { {2, 2, 2, 2, 2}, 5, 2, 0, 4 },
        { {1, 2, 3, 4, 5}, 5, 5, 4, 4 },
        { {1, 2, 3, 4, 5}, 5, 1, 0, 0 },
        { {INT_MIN, INT_MIN, 0, INT_MAX, INT_MAX}, 5, INT_MAX, 3, 4 },
        { {1, 3, 3, 3, 5, 7, 7, 9}, 8, 3, 1, 3 },
        { {1, 3, 5}, 3, 10, -1, -1 },
    };
    const int N = (int)(sizeof tc / sizeof tc[0]);
    int passed = 0;
    for (int i = 0; i < N; i++) {
        int f = 99, l = 99;
        search_range(tc[i].a, tc[i].n, tc[i].target, &f, &l);
        if (f == tc[i].first && l == tc[i].last)
            passed++;
        else
            printf("FAIL: test %d expected %d,%d got %d,%d\n", i + 1,
                   tc[i].first, tc[i].last, f, l);
    }
    printf("Passed %d/%d tests\n", passed, N);
    return 0;
}`,
    complexity: "O(log n) time, O(1) space",
    explain: "Two binary searches find the two edges of the run of equal values. `lower_bound` stops at the first element not less than the target, `upper_bound` at the first element greater than it, so the run is `[lower, upper)`. Both use a half-open range, so the empty array and \"not found\" fall out naturally as the index `n`. The function has two answers, so it writes them through the `int *first` and `int *last` the caller supplies, and it writes **both** on every path: a caller should never be left reading a stale value. A seasoned programmer notices `mid = lo + (hi - lo) / 2`, which cannot overflow the way `(lo + hi) / 2` can. They also notice the `upper_bound` helper, which avoids the tempting `lower_bound(target + 1)`: that is undefined behaviour when the target is `INT_MAX`, exactly what test 8 checks."
  }
]);
