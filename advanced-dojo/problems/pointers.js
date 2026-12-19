Dojo.problems("pointers", [
  { id: "pointers-1", title: "Reverse an array in place", difficulty: "Easy",
    statement: "Write `void reverse_array(int *a, size_t n)` that reverses the `n` ints at `a` **in place**. Use two pointers, `lo` starting at the first element and `hi` at the last, and a helper `void swap(int *x, int *y)`. No index variables, no second array.",
    examples: [
      { input: "a = [1, 2, 3, 4, 5]", output: "[5, 4, 3, 2, 1]" },
      { input: "a = [7, 8]", output: "[8, 7]" },
      { input: "a = []", output: "[]", explain: "n = 0: nothing to do, and do not form a pointer before the array" }
    ],
    constraints: ["`0 <= n <= 10^5`", "`a` may be NULL only when `n == 0`"],
    starter: String.raw`#include <stdio.h>
#include <stddef.h>

static void swap(int *x, int *y)
{
    /* TODO: exchange the ints x and y point to */
    (void)x; (void)y;
}

void reverse_array(int *a, size_t n)
{
    /* TODO: lo = a, hi = a + n - 1; swap and move them toward each other */
    (void)a; (void)n;
    (void)swap;
}

static int same(const int *x, const int *y, size_t n)
{
    for (size_t i = 0; i < n; i++)
        if (x[i] != y[i]) return 0;
    return 1;
}

int main(void)
{
    struct { int in[6]; size_t n; int want[6]; } tc[] = {
        { {1, 2, 3, 4, 5}, 5, {5, 4, 3, 2, 1} },
        { {7, 8}, 2, {8, 7} },
        { {42}, 1, {42} },
        { {0}, 0, {0} },
        { {1, 2, 3, 4, 5, 6}, 6, {6, 5, 4, 3, 2, 1} },
        { {-1, 0, -1}, 3, {-1, 0, -1} },
        { {3, 3, 1, 2}, 4, {2, 1, 3, 3} },
    };
    const int N = (int)(sizeof tc / sizeof tc[0]);
    int passed = 0;
    for (int i = 0; i < N; i++) {
        reverse_array(tc[i].in, tc[i].n);
        if (same(tc[i].in, tc[i].want, tc[i].n))
            passed++;
        else
            printf("FAIL: test %d\n", i + 1);
    }
    printf("Passed %d/%d tests\n", passed, N);
    return 0;
}`,
    tests: 7,
    hints: [
      "`swap` is the classic: `int tmp = *x; *x = *y; *y = tmp;`. It works because it receives the addresses of the two ints, not copies.",
      "Handle `n < 2` first and return. Then `int *lo = a; int *hi = a + n - 1;` and loop `while (lo < hi) swap(lo++, hi--);`.",
      "Why the early return? With `n == 0`, `a + n - 1` would point before the array, which is undefined even if you never dereference it."
    ],
    solution: String.raw`#include <stdio.h>
#include <stddef.h>

static void swap(int *x, int *y)
{
    int tmp = *x;
    *x = *y;
    *y = tmp;
}

void reverse_array(int *a, size_t n)
{
    if (n < 2)
        return;
    int *lo = a;
    int *hi = a + n - 1;
    while (lo < hi)
        swap(lo++, hi--);
}

static int same(const int *x, const int *y, size_t n)
{
    for (size_t i = 0; i < n; i++)
        if (x[i] != y[i]) return 0;
    return 1;
}

int main(void)
{
    struct { int in[6]; size_t n; int want[6]; } tc[] = {
        { {1, 2, 3, 4, 5}, 5, {5, 4, 3, 2, 1} },
        { {7, 8}, 2, {8, 7} },
        { {42}, 1, {42} },
        { {0}, 0, {0} },
        { {1, 2, 3, 4, 5, 6}, 6, {6, 5, 4, 3, 2, 1} },
        { {-1, 0, -1}, 3, {-1, 0, -1} },
        { {3, 3, 1, 2}, 4, {2, 1, 3, 3} },
    };
    const int N = (int)(sizeof tc / sizeof tc[0]);
    int passed = 0;
    for (int i = 0; i < N; i++) {
        reverse_array(tc[i].in, tc[i].n);
        if (same(tc[i].in, tc[i].want, tc[i].n))
            passed++;
        else
            printf("FAIL: test %d\n", i + 1);
    }
    printf("Passed %d/%d tests\n", passed, N);
    return 0;
}`,
    complexity: "O(n) time, O(1) space",
    explain: "Two pointers walk toward each other and swap what they point at; when they meet or cross, every pair has been exchanged exactly once. Read `swap(lo++, hi--)` carefully: the current addresses are passed, then both pointers move, which is the idiom pros use for this loop. `swap` must take `int *` because a function only ever gets copies; given the addresses, it changes the caller's ints. The seasoned detail is the `n < 2` guard: for an empty array, `a + n - 1` is a pointer to before the array, and merely computing it is undefined behaviour. Comparing `lo < hi` is fine because both point into the same array."
  },
  { id: "pointers-2", title: "Remove element in place", difficulty: "Easy",
    statement: "Given an array `a` of `n` ints and a value `val`, remove every occurrence of `val` **in place**, keeping the order of the other elements. Return the new length `k`; the first `k` elements of `a` must hold the kept values. Write `size_t remove_element(int *a, size_t n, int val)` with a **read pointer** and a **write pointer**, and compute `k` by pointer subtraction.",
    examples: [
      { input: "a = [3, 2, 2, 3], val = 3", output: "k = 2, a = [2, 2, ...]" },
      { input: "a = [0, 1, 2, 2, 3, 0, 4, 2], val = 2", output: "k = 5, a = [0, 1, 3, 0, 4, ...]" },
      { input: "a = [1, 1, 1], val = 1", output: "k = 0" }
    ],
    constraints: ["`0 <= n <= 10^5`", "Elements after position `k` may hold anything"],
    starter: String.raw`#include <stdio.h>
#include <stddef.h>

size_t remove_element(int *a, size_t n, int val)
{
    /* TODO: int *w = a; walk int *r from a to a + n; copy kept values to *w++ */
    (void)a; (void)val;
    return n;
}

static int same(const int *x, const int *y, size_t n)
{
    for (size_t i = 0; i < n; i++)
        if (x[i] != y[i]) return 0;
    return 1;
}

int main(void)
{
    struct { int a[8]; size_t n; int val; size_t k; int want[8]; } tc[] = {
        { {3, 2, 2, 3}, 4, 3, 2, {2, 2} },
        { {0, 1, 2, 2, 3, 0, 4, 2}, 8, 2, 5, {0, 1, 3, 0, 4} },
        { {1, 1, 1}, 3, 1, 0, {0} },
        { {4, 5, 6}, 3, 9, 3, {4, 5, 6} },
        { {0}, 0, 1, 0, {0} },
        { {7}, 1, 7, 0, {0} },
        { {5, 1, 5, 2, 5, 3, 5}, 7, 5, 3, {1, 2, 3} },
        { {-1, 2, -1}, 3, 2, 2, {-1, -1} },
    };
    const int N = (int)(sizeof tc / sizeof tc[0]);
    int passed = 0;
    for (int i = 0; i < N; i++) {
        size_t k = remove_element(tc[i].a, tc[i].n, tc[i].val);
        if (k == tc[i].k && same(tc[i].a, tc[i].want, k))
            passed++;
        else
            printf("FAIL: test %d expected k=%zu got k=%zu\n", i + 1, tc[i].k, k);
    }
    printf("Passed %d/%d tests\n", passed, N);
    return 0;
}`,
    tests: 8,
    hints: [
      "Keep two pointers into the same array: `r` reads every element, `w` marks where the next kept element goes. `w` never gets ahead of `r`.",
      "Loop `for (const int *r = a; r < a + n; r++)` and when `*r != val` do `*w++ = *r;`.",
      "The new length is how far `w` moved: `return (size_t)(w - a);`. Subtracting two pointers into the same array gives a count of elements, not bytes."
    ],
    solution: String.raw`#include <stdio.h>
#include <stddef.h>

size_t remove_element(int *a, size_t n, int val)
{
    int *w = a;                         /* next slot to write */
    for (const int *r = a; r < a + n; r++)
        if (*r != val)
            *w++ = *r;                  /* keep it */
    return (size_t)(w - a);
}

static int same(const int *x, const int *y, size_t n)
{
    for (size_t i = 0; i < n; i++)
        if (x[i] != y[i]) return 0;
    return 1;
}

int main(void)
{
    struct { int a[8]; size_t n; int val; size_t k; int want[8]; } tc[] = {
        { {3, 2, 2, 3}, 4, 3, 2, {2, 2} },
        { {0, 1, 2, 2, 3, 0, 4, 2}, 8, 2, 5, {0, 1, 3, 0, 4} },
        { {1, 1, 1}, 3, 1, 0, {0} },
        { {4, 5, 6}, 3, 9, 3, {4, 5, 6} },
        { {0}, 0, 1, 0, {0} },
        { {7}, 1, 7, 0, {0} },
        { {5, 1, 5, 2, 5, 3, 5}, 7, 5, 3, {1, 2, 3} },
        { {-1, 2, -1}, 3, 2, 2, {-1, -1} },
    };
    const int N = (int)(sizeof tc / sizeof tc[0]);
    int passed = 0;
    for (int i = 0; i < N; i++) {
        size_t k = remove_element(tc[i].a, tc[i].n, tc[i].val);
        if (k == tc[i].k && same(tc[i].a, tc[i].want, k))
            passed++;
        else
            printf("FAIL: test %d expected k=%zu got k=%zu\n", i + 1, tc[i].k, k);
    }
    printf("Passed %d/%d tests\n", passed, N);
    return 0;
}`,
    complexity: "O(n) time, O(1) space",
    explain: "The read/write pointer pattern compacts an array in one pass: every element is read once, and kept elements are copied down to the write position, which is always at or behind the read position, so nothing unread is overwritten. Read `*w++ = *r;` as \"store at `w`, then advance `w`\": postfix `++` binds to the pointer, not to the int. Pointer subtraction `w - a` gives the number of elements between them, scaled automatically by `sizeof(int)`, and has type `ptrdiff_t`, hence the cast. A seasoned programmer notices that `r` is declared `const int *` because it only reads, that `a + n` (one past the end) is a legal pointer to compare against but not to dereference, and that this same loop is how you filter a receive buffer on an MCU without a second buffer."
  },
  { id: "pointers-3", title: "Sort colors (Dutch national flag)", difficulty: "Medium",
    statement: "An array holds only the values `0`, `1` and `2` (red, white, blue). Sort it **in place in one pass** so all 0s come first, then 1s, then 2s. Write `void sort_colors(int *a, size_t n)` with three pointers `lo`, `mid` and `hi`, and a `swap(int *x, int *y)` helper. No counting pass, no library sort.",
    examples: [
      { input: "a = [2, 0, 2, 1, 1, 0]", output: "[0, 0, 1, 1, 2, 2]" },
      { input: "a = [2, 0, 1]", output: "[0, 1, 2]" },
      { input: "a = [1]", output: "[1]" }
    ],
    constraints: ["`0 <= n <= 10^5`", "`a[i]` is 0, 1 or 2"],
    starter: String.raw`#include <stdio.h>
#include <stddef.h>

static void swap(int *x, int *y)
{
    int t = *x; *x = *y; *y = t;
}

void sort_colors(int *a, size_t n)
{
    /* TODO: lo = a, mid = a, hi = a + n (one past the end); classify *mid */
    (void)a; (void)n;
    (void)swap;
}

static int same(const int *x, const int *y, size_t n)
{
    for (size_t i = 0; i < n; i++)
        if (x[i] != y[i]) return 0;
    return 1;
}

int main(void)
{
    struct { int a[10]; size_t n; int want[10]; } tc[] = {
        { {2, 0, 2, 1, 1, 0}, 6, {0, 0, 1, 1, 2, 2} },
        { {2, 0, 1}, 3, {0, 1, 2} },
        { {1}, 1, {1} },
        { {0}, 0, {0} },
        { {2, 2, 2}, 3, {2, 2, 2} },
        { {0, 0, 1, 1}, 4, {0, 0, 1, 1} },
        { {2, 1, 0}, 3, {0, 1, 2} },
        { {1, 2, 0, 1, 2, 0, 1, 2, 0, 1}, 10, {0, 0, 0, 1, 1, 1, 1, 2, 2, 2} },
        { {2, 0}, 2, {0, 2} },
    };
    const int N = (int)(sizeof tc / sizeof tc[0]);
    int passed = 0;
    for (int i = 0; i < N; i++) {
        sort_colors(tc[i].a, tc[i].n);
        if (same(tc[i].a, tc[i].want, tc[i].n))
            passed++;
        else
            printf("FAIL: test %d\n", i + 1);
    }
    printf("Passed %d/%d tests\n", passed, N);
    return 0;
}`,
    tests: 9,
    hints: [
      "Invariant: everything before `lo` is 0, from `lo` up to before `mid` is 1, after `hi` is 2, and `mid..hi` is still unknown.",
      "If `*mid == 0`: `swap(lo++, mid++)`. If `*mid == 1`: `mid++`. If `*mid == 2`: swap it with the last unknown element and do **not** advance `mid`, because the value swapped in is still unclassified.",
      "Make `hi` one past the end: `int *hi = a + n;`, loop `while (mid < hi)`, and for a 2 do `swap(mid, --hi)`. An inclusive `hi = a + n - 1` would step to before the array for an all-2 or empty input, which is undefined."
    ],
    solution: String.raw`#include <stdio.h>
#include <stddef.h>

static void swap(int *x, int *y)
{
    int t = *x; *x = *y; *y = t;
}

void sort_colors(int *a, size_t n)
{
    int *lo = a;            /* [a, lo)    are 0 */
    int *mid = a;           /* [lo, mid)  are 1 */
    int *hi = a + n;        /* [hi, a+n)  are 2; [mid, hi) unknown */
    while (mid < hi) {
        if (*mid == 0)
            swap(lo++, mid++);
        else if (*mid == 1)
            mid++;
        else
            swap(mid, --hi);  /* new *mid is unknown: do not advance */
    }
}

static int same(const int *x, const int *y, size_t n)
{
    for (size_t i = 0; i < n; i++)
        if (x[i] != y[i]) return 0;
    return 1;
}

int main(void)
{
    struct { int a[10]; size_t n; int want[10]; } tc[] = {
        { {2, 0, 2, 1, 1, 0}, 6, {0, 0, 1, 1, 2, 2} },
        { {2, 0, 1}, 3, {0, 1, 2} },
        { {1}, 1, {1} },
        { {0}, 0, {0} },
        { {2, 2, 2}, 3, {2, 2, 2} },
        { {0, 0, 1, 1}, 4, {0, 0, 1, 1} },
        { {2, 1, 0}, 3, {0, 1, 2} },
        { {1, 2, 0, 1, 2, 0, 1, 2, 0, 1}, 10, {0, 0, 0, 1, 1, 1, 1, 2, 2, 2} },
        { {2, 0}, 2, {0, 2} },
    };
    const int N = (int)(sizeof tc / sizeof tc[0]);
    int passed = 0;
    for (int i = 0; i < N; i++) {
        sort_colors(tc[i].a, tc[i].n);
        if (same(tc[i].a, tc[i].want, tc[i].n))
            passed++;
        else
            printf("FAIL: test %d\n", i + 1);
    }
    printf("Passed %d/%d tests\n", passed, N);
    return 0;
}`,
    complexity: "O(n) time, one pass, O(1) space",
    explain: "Dijkstra's Dutch national flag partition keeps four regions marked by three pointers and shrinks the unknown region `[mid, hi)` by one on every step. A 0 is swapped down to `lo`; the value that comes back from `lo` is known to be a 1 (or `lo == mid`), so both pointers advance. A 2 is swapped up to the end, but the value that comes back is unclassified, so `mid` stays put: that asymmetry is the bug most people write first. A seasoned programmer uses a half-open range with `hi` one past the end. That way `hi` never has to point before the array, which with an all-2 array would happen to an inclusive `hi` and is undefined, and the empty array needs no special case."
  }
]);
