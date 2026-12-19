Dojo.problems("arrptr", [
  { id: "arrptr-1", title: "Squares of a sorted array", difficulty: "Easy",
    statement: "Given an array `a` of `n` ints sorted in ascending order (it may contain negatives), write the **squares** of every element into `out` (also length `n`), sorted ascending. Solve it in one pass with **two pointers** into `a` (`lo` at the front, `hi` at the back) and a write pointer that moves **backwards** from `out + n`. Do not sort.",
    examples: [
      { input: "a = [-4,-1,0,3,10]", output: "[0,1,9,16,100]" },
      { input: "a = [-7,-3,2,3,11]", output: "[4,9,9,49,121]", explain: "The biggest square is always at one of the two ends of `a`." }
    ],
    constraints: ["`0 <= n <= 10^4`", "`-10^4 <= a[i] <= 10^4`", "`a` is sorted ascending", "`out` has room for `n` ints and does not overlap `a`"],
    starter: String.raw`#include <stdio.h>
#include <string.h>

/* Write the squares of a[0..n) into out[0..n), sorted ascending. */
void sorted_squares(const int *a, size_t n, int *out)
{
    /* TODO: lo = a, hi = a + n - 1, w = out + n; fill from the back */
    (void)a; (void)n; (void)out;
}

static int passed = 0, total = 0;

static void check(const char *name, const int *a, size_t n, const int *want)
{
    int out[16];
    memset(out, 0x7f, sizeof out);       /* junk, so "did nothing" fails */
    sorted_squares(a, n, out);
    total++;
    if (memcmp(out, want, n * sizeof *out) == 0 && (n > 0 || out[0] == 0x7f7f7f7f))
        passed++;
    else
        printf("FAIL %s\n", name);
}

int main(void)
{
    int a1[] = {-4, -1, 0, 3, 10},  w1[] = {0, 1, 9, 16, 100};
    int a2[] = {-7, -3, 2, 3, 11},  w2[] = {4, 9, 9, 49, 121};
    int a3[] = {1, 2, 3},           w3[] = {1, 4, 9};
    int a4[] = {-3, -2, -1},        w4[] = {1, 4, 9};
    int a5[] = {-5},                w5[] = {25};
    int a6[] = {-2, -2, 2, 2},      w6[] = {4, 4, 4, 4};
    int a7[] = {-10000, 0, 10000},  w7[] = {0, 100000000, 100000000};
    int w8[] = {0};

    check("mixed", a1, 5, w1);
    check("ties", a2, 5, w2);
    check("all positive", a3, 3, w3);
    check("all negative", a4, 3, w4);
    check("single", a5, 1, w5);
    check("mirror pairs", a6, 4, w6);
    check("extremes", a7, 3, w7);
    check("empty", NULL, 0, w8);

    printf("Passed %d/%d tests\n", passed, total);
    return 0;
}`,
    tests: 8,
    hints: [
      "The largest square is `a[0]*a[0]` or `a[n-1]*a[n-1]`: the two ends. So fill `out` from the **back**.",
      "Keep `const int *lo = a, *hi = a + n - 1;` and `int *w = out + n;`. While `lo <= hi`, compare `*lo * *lo` with `*hi * *hi`, write the bigger one to `*--w`, and move that pointer inward.",
      "Guard `n == 0` first: `a + n - 1` would point before the array, which is undefined behaviour even if you never dereference it."
    ],
    solution: String.raw`#include <stdio.h>
#include <string.h>

/* Write the squares of a[0..n) into out[0..n), sorted ascending. */
void sorted_squares(const int *a, size_t n, int *out)
{
    if (n == 0)
        return;

    const int *lo = a;
    const int *hi = a + n - 1;
    int *w = out + n;                 /* one past the end: valid to hold */

    while (lo <= hi) {
        int sl = *lo * *lo;
        int sh = *hi * *hi;
        if (sl > sh) {
            *--w = sl;
            lo++;
        } else {
            *--w = sh;
            hi--;
        }
    }
}

static int passed = 0, total = 0;

static void check(const char *name, const int *a, size_t n, const int *want)
{
    int out[16];
    memset(out, 0x7f, sizeof out);       /* junk, so "did nothing" fails */
    sorted_squares(a, n, out);
    total++;
    if (memcmp(out, want, n * sizeof *out) == 0 && (n > 0 || out[0] == 0x7f7f7f7f))
        passed++;
    else
        printf("FAIL %s\n", name);
}

int main(void)
{
    int a1[] = {-4, -1, 0, 3, 10},  w1[] = {0, 1, 9, 16, 100};
    int a2[] = {-7, -3, 2, 3, 11},  w2[] = {4, 9, 9, 49, 121};
    int a3[] = {1, 2, 3},           w3[] = {1, 4, 9};
    int a4[] = {-3, -2, -1},        w4[] = {1, 4, 9};
    int a5[] = {-5},                w5[] = {25};
    int a6[] = {-2, -2, 2, 2},      w6[] = {4, 4, 4, 4};
    int a7[] = {-10000, 0, 10000},  w7[] = {0, 100000000, 100000000};
    int w8[] = {0};

    check("mixed", a1, 5, w1);
    check("ties", a2, 5, w2);
    check("all positive", a3, 3, w3);
    check("all negative", a4, 3, w4);
    check("single", a5, 1, w5);
    check("mirror pairs", a6, 4, w6);
    check("extremes", a7, 3, w7);
    check("empty", NULL, 0, w8);

    printf("Passed %d/%d tests\n", passed, total);
    return 0;
}`,
    complexity: "O(n) time, O(1) extra space",
    explain: "Squaring breaks the order only for negatives, and the biggest absolute values sit at the two ends. So the next-largest square is always `*lo` or `*hi`; write it at the back of `out` and step that pointer inward. When `lo` passes `hi`, every element has been written exactly once. Read `*--w = sl;` as: step `w` back one int, then store there. Starting `w` at `out + n` is legal: a pointer one past the end may be formed and compared, just not dereferenced. A seasoned reader spots the `n == 0` guard: `a + n - 1` would be one **before** the array, which is undefined behaviour, and with `size_t n` the expression `n - 1` would also wrap. Squares up to 10^8 still fit in a 32-bit `int`." },

  { id: "arrptr-2", title: "Rotate an array right by k", difficulty: "Medium",
    statement: "Rotate `a` (length `n`) to the **right** by `k` steps, in place, with O(1) extra memory. Use the **reverse trick**: write a helper `reverse(int *lo, int *hi)` that reverses the elements from `lo` to `hi` inclusive by swapping and moving the two pointers toward each other, then call it three times. `k` may be larger than `n`.",
    examples: [
      { input: "a = [1,2,3,4,5,6,7], k = 3", output: "[5,6,7,1,2,3,4]" },
      { input: "a = [-1,-100,3,99], k = 2", output: "[3,99,-1,-100]" },
      { input: "a = [1,2,3], k = 10", output: "[3,1,2]", explain: "Rotating by 10 is the same as rotating by 10 % 3 = 1." }
    ],
    constraints: ["`0 <= n <= 10^5`", "`0 <= k <= 10^9`", "O(1) extra space"],
    starter: String.raw`#include <stdio.h>
#include <string.h>

/* Rotate a[0..n) right by k steps, in place. */
void rotate(int *a, size_t n, size_t k)
{
    /* TODO: k %= n; reverse all, reverse first k, reverse the rest */
    (void)a; (void)n; (void)k;
}

static int passed = 0, total = 0;

static void check(const char *name, int *a, size_t n, size_t k, const int *want)
{
    rotate(a, n, k);
    total++;
    if (n == 0 || memcmp(a, want, n * sizeof *a) == 0)
        passed++;
    else
        printf("FAIL %s\n", name);
}

int main(void)
{
    int a1[] = {1, 2, 3, 4, 5, 6, 7}, w1[] = {5, 6, 7, 1, 2, 3, 4};
    int a2[] = {-1, -100, 3, 99},     w2[] = {3, 99, -1, -100};
    int a3[] = {1, 2, 3},             w3[] = {3, 1, 2};
    int a4[] = {1, 2, 3, 4},          w4[] = {1, 2, 3, 4};
    int a5[] = {1, 2, 3, 4},          w5[] = {2, 3, 4, 1};
    int a6[] = {42},                  w6[] = {42};
    int a7[] = {1, 2},                w7[] = {2, 1};
    int a8[] = {9, 8, 7, 6, 5},       w8[] = {9, 8, 7, 6, 5};

    check("k = 3", a1, 7, 3, w1);
    check("negatives", a2, 4, 2, w2);
    check("k > n", a3, 3, 10, w3);
    check("k == n", a4, 4, 4, w4);
    check("k = n - 1", a5, 4, 3, w5);
    check("single", a6, 1, 5, w6);
    check("pair", a7, 2, 1, w7);
    check("k = 0", a8, 5, 0, w8);
    check("empty", NULL, 0, 3, NULL);

    printf("Passed %d/%d tests\n", passed, total);
    return 0;
}`,
    tests: 9,
    hints: [
      "Rotating right by `k` moves the last `k` elements to the front. Reverse the whole array, then the first `k`, then the last `n - k`.",
      "`reverse(int *lo, int *hi)`: `while (lo < hi) { int t = *lo; *lo++ = *hi; *hi-- = t; }`.",
      "Return early when `n == 0` (you cannot take `k % 0`) and when `k % n == 0`. Then `a + k - 1` and `a + n - 1` are always inside the array."
    ],
    solution: String.raw`#include <stdio.h>
#include <string.h>

/* Reverse lo..hi inclusive. */
static void reverse(int *lo, int *hi)
{
    while (lo < hi) {
        int t = *lo;
        *lo++ = *hi;
        *hi-- = t;
    }
}

/* Rotate a[0..n) right by k steps, in place. */
void rotate(int *a, size_t n, size_t k)
{
    if (n == 0)
        return;
    k %= n;
    if (k == 0)
        return;

    reverse(a, a + n - 1);        /* 7 6 5 4 3 2 1 */
    reverse(a, a + k - 1);        /* 5 6 7 | 4 3 2 1 */
    reverse(a + k, a + n - 1);    /* 5 6 7 | 1 2 3 4 */
}

static int passed = 0, total = 0;

static void check(const char *name, int *a, size_t n, size_t k, const int *want)
{
    rotate(a, n, k);
    total++;
    if (n == 0 || memcmp(a, want, n * sizeof *a) == 0)
        passed++;
    else
        printf("FAIL %s\n", name);
}

int main(void)
{
    int a1[] = {1, 2, 3, 4, 5, 6, 7}, w1[] = {5, 6, 7, 1, 2, 3, 4};
    int a2[] = {-1, -100, 3, 99},     w2[] = {3, 99, -1, -100};
    int a3[] = {1, 2, 3},             w3[] = {3, 1, 2};
    int a4[] = {1, 2, 3, 4},          w4[] = {1, 2, 3, 4};
    int a5[] = {1, 2, 3, 4},          w5[] = {2, 3, 4, 1};
    int a6[] = {42},                  w6[] = {42};
    int a7[] = {1, 2},                w7[] = {2, 1};
    int a8[] = {9, 8, 7, 6, 5},       w8[] = {9, 8, 7, 6, 5};

    check("k = 3", a1, 7, 3, w1);
    check("negatives", a2, 4, 2, w2);
    check("k > n", a3, 3, 10, w3);
    check("k == n", a4, 4, 4, w4);
    check("k = n - 1", a5, 4, 3, w5);
    check("single", a6, 1, 5, w6);
    check("pair", a7, 2, 1, w7);
    check("k = 0", a8, 5, 0, w8);
    check("empty", NULL, 0, 3, NULL);

    printf("Passed %d/%d tests\n", passed, total);
    return 0;
}`,
    complexity: "O(n) time, O(1) extra space",
    explain: "Think of the array as two blocks, A (first `n - k`) and B (last `k`). We want B A. Reversing everything gives rev(B) rev(A); reversing each block again undoes the inner reversal and leaves B A. Every element is swapped at most twice. The helper takes two pointers to the **first and last** elements, not a pointer and a length, and `*lo++ = *hi;` reads as: store into `*lo`, then step `lo`. A seasoned reader checks the edges before the arithmetic: `k % 0` is undefined behaviour, so `n == 0` returns first; reducing `k %= n` handles huge `k`; and when `k == 0`, `a + k - 1` would point before the array, so that case returns too. The loop condition `lo < hi` (not `!=`) also stops cleanly on both odd and even lengths." },

  { id: "arrptr-3", title: "Search in a rotated sorted array", difficulty: "Medium",
    statement: "An ascending array of **distinct** ints was rotated at an unknown pivot, for example `[0,1,2,4,5,6,7]` became `[4,5,6,7,0,1,2]`. Given the rotated array `a` of length `n` and a `target`, return the **index** of `target`, or `-1` if it is not there. Your algorithm must run in **O(log n)**: a binary search over `a[lo..hi]`.",
    examples: [
      { input: "a = [4,5,6,7,0,1,2], target = 0", output: "4" },
      { input: "a = [4,5,6,7,0,1,2], target = 3", output: "-1" },
      { input: "a = [1], target = 0", output: "-1" }
    ],
    constraints: ["`0 <= n <= 5000`", "All values are distinct", "`-10^4 <= a[i], target <= 10^4`", "`a` is an ascending array, possibly rotated"],
    starter: String.raw`#include <stdio.h>

/* Return the index of target in the rotated array a[0..n), or -1. */
int search(const int *a, int n, int target)
{
    /* TODO: binary search; one half of a[lo..hi] is always sorted */
    (void)a; (void)n; (void)target;
    return -1;
}

static int passed = 0, total = 0;

static void check(const char *name, const int *a, int n, int target, int want)
{
    int got = search(a, n, target);
    total++;
    if (got == want)
        passed++;
    else
        printf("FAIL %s: got %d, want %d\n", name, got, want);
}

int main(void)
{
    int r[] = {4, 5, 6, 7, 0, 1, 2};
    int s[] = {1, 3, 5, 7, 9};
    int one[] = {1};
    int two[] = {3, 1};
    int tail[] = {5, 1, 3};

    check("in right half", r, 7, 0, 4);
    check("missing", r, 7, 3, -1);
    check("first element", r, 7, 4, 0);
    check("last element", r, 7, 2, 6);
    check("left half", r, 7, 6, 2);
    check("not rotated", s, 5, 9, 4);
    check("single miss", one, 1, 0, -1);
    check("pair", two, 2, 1, 1);
    check("small rotation", tail, 3, 5, 0);
    check("empty", NULL, 0, 5, -1);

    printf("Passed %d/%d tests\n", passed, total);
    return 0;
}`,
    tests: 10,
    hints: [
      "Use `lo`, `hi` and `mid = lo + (hi - lo) / 2`. At any `mid`, at least one of `a[lo..mid]` and `a[mid..hi]` is sorted. Test `a[lo] <= a[mid]` to find out which.",
      "If the left half is sorted and `a[lo] <= target < a[mid]`, the target can only be on the left: `hi = mid - 1`. Otherwise go right. Mirror this when the right half is sorted.",
      "Use the inclusive form `while (lo <= hi)`. The `<=` in `a[lo] <= a[mid]` matters when `lo == mid` (two elements left)."
    ],
    solution: String.raw`#include <stdio.h>

/* Return the index of target in the rotated array a[0..n), or -1. */
int search(const int *a, int n, int target)
{
    int lo = 0, hi = n - 1;

    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] == target)
            return mid;

        if (a[lo] <= a[mid]) {                    /* left half sorted */
            if (a[lo] <= target && target < a[mid])
                hi = mid - 1;
            else
                lo = mid + 1;
        } else {                                  /* right half sorted */
            if (a[mid] < target && target <= a[hi])
                lo = mid + 1;
            else
                hi = mid - 1;
        }
    }
    return -1;
}

static int passed = 0, total = 0;

static void check(const char *name, const int *a, int n, int target, int want)
{
    int got = search(a, n, target);
    total++;
    if (got == want)
        passed++;
    else
        printf("FAIL %s: got %d, want %d\n", name, got, want);
}

int main(void)
{
    int r[] = {4, 5, 6, 7, 0, 1, 2};
    int s[] = {1, 3, 5, 7, 9};
    int one[] = {1};
    int two[] = {3, 1};
    int tail[] = {5, 1, 3};

    check("in right half", r, 7, 0, 4);
    check("missing", r, 7, 3, -1);
    check("first element", r, 7, 4, 0);
    check("last element", r, 7, 2, 6);
    check("left half", r, 7, 6, 2);
    check("not rotated", s, 5, 9, 4);
    check("single miss", one, 1, 0, -1);
    check("pair", two, 2, 1, 1);
    check("small rotation", tail, 3, 5, 0);
    check("empty", NULL, 0, 5, -1);

    printf("Passed %d/%d tests\n", passed, total);
    return 0;
}`,
    complexity: "O(log n) time, O(1) space",
    explain: "A rotated sorted array is two sorted runs. Cut it anywhere and at least one side of the cut is fully sorted; the test `a[lo] <= a[mid]` tells you which. On the sorted side you can check with two comparisons whether the target could be there, so each step discards half the range, exactly like normal binary search. A seasoned reader checks the details: `mid = lo + (hi - lo) / 2` never overflows, the bounds are inclusive so the loop is `lo <= hi`, and the range tests use `<=` on the edge that is still a candidate and `<` on `a[mid]`, which was already ruled out. The comparison `a[lo] <= a[mid]` needs `<=`: with two elements left, `lo == mid` and the one-element left half counts as sorted. Using `int` indexes here is deliberate: `hi = mid - 1` can go to -1, which an unsigned `size_t` would wrap into a huge number. With `n == 0`, `hi` starts at -1 and the loop never runs." }
]);
