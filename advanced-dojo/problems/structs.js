Dojo.problems("structs", [
  { id: "structs-1", title: "Check if points make a straight line", difficulty: "Easy",
    statement: "You get `n` points as an array of `struct point { int x, y; }`. Return `true` if they all lie on **one straight line**. Write `bool on_one_line(const struct point *p, size_t n)`. Do it without division or floating point: compare slopes with a **cross product**.",
    examples: [
      { input: "p = [(1,2), (2,3), (3,4), (4,5)]", output: "true" },
      { input: "p = [(1,1), (2,2), (3,4)]", output: "false" },
      { input: "p = [(0,0), (0,1), (0,-1)]", output: "true", explain: "A vertical line: the slope is infinite, which is why we avoid dividing" }
    ],
    constraints: ["`2 <= n <= 1000`", "`-10^4 <= x, y <= 10^4`", "All points are distinct"],
    starter: String.raw`#include <stdio.h>
#include <stdbool.h>
#include <stddef.h>

struct point { int x, y; };

bool on_one_line(const struct point *p, size_t n)
{
    /* TODO: compare every point against the line through p[0] and p[1] */
    (void)p; (void)n;
    return true;
}

int main(void)
{
    struct { struct point p[6]; size_t n; bool want; } tc[] = {
        { {{1,2},{2,3},{3,4},{4,5},{5,6},{6,7}}, 6, true },
        { {{1,1},{2,2},{3,4},{4,5},{5,6},{7,7}}, 6, false },
        { {{0,0},{0,1},{0,-1}}, 3, true },
        { {{1,1},{5,1}}, 2, true },
        { {{-3,-6},{0,0},{2,4},{10,20}}, 4, true },
        { {{0,0},{1,1},{2,2},{3,3},{4,5}}, 5, false },
        { {{2,1},{4,2},{6,3}}, 3, true },
        { {{-10000,-10000},{10000,10000},{0,1}}, 3, false },
    };
    const int N = (int)(sizeof tc / sizeof tc[0]);
    int passed = 0;
    for (int i = 0; i < N; i++) {
        bool got = on_one_line(tc[i].p, tc[i].n);
        if (got == tc[i].want)
            passed++;
        else
            printf("FAIL: test %d expected %d got %d\n", i + 1, tc[i].want, got);
    }
    printf("Passed %d/%d tests\n", passed, N);
    return 0;
}`,
    tests: 8,
    hints: [
      "Point `q` is on the line through `a` and `b` when the slopes match: `(q.y - a.y) / (q.x - a.x) == (b.y - a.y) / (b.x - a.x)`. Cross-multiply to remove the division.",
      "So check `(q.x - a.x) * (b.y - a.y) == (q.y - a.y) * (b.x - a.x)` for every `q` from index 2 on. Read members through the pointer: `p[i].x`, or keep `const struct point *a = &p[0];` and use `a->x`.",
      "Differences reach 2 * 10^4 and their product 4 * 10^8, close to `INT_MAX`. Do the multiplication in `long long` to be safe."
    ],
    solution: String.raw`#include <stdio.h>
#include <stdbool.h>
#include <stddef.h>

struct point { int x, y; };

bool on_one_line(const struct point *p, size_t n)
{
    const struct point *a = &p[0];
    const struct point *b = &p[1];
    long long dx = (long long)b->x - a->x;
    long long dy = (long long)b->y - a->y;
    for (size_t i = 2; i < n; i++) {
        long long qx = (long long)p[i].x - a->x;
        long long qy = (long long)p[i].y - a->y;
        if (qx * dy != qy * dx)
            return false;
    }
    return true;
}

int main(void)
{
    struct { struct point p[6]; size_t n; bool want; } tc[] = {
        { {{1,2},{2,3},{3,4},{4,5},{5,6},{6,7}}, 6, true },
        { {{1,1},{2,2},{3,4},{4,5},{5,6},{7,7}}, 6, false },
        { {{0,0},{0,1},{0,-1}}, 3, true },
        { {{1,1},{5,1}}, 2, true },
        { {{-3,-6},{0,0},{2,4},{10,20}}, 4, true },
        { {{0,0},{1,1},{2,2},{3,3},{4,5}}, 5, false },
        { {{2,1},{4,2},{6,3}}, 3, true },
        { {{-10000,-10000},{10000,10000},{0,1}}, 3, false },
    };
    const int N = (int)(sizeof tc / sizeof tc[0]);
    int passed = 0;
    for (int i = 0; i < N; i++) {
        bool got = on_one_line(tc[i].p, tc[i].n);
        if (got == tc[i].want)
            passed++;
        else
            printf("FAIL: test %d expected %d got %d\n", i + 1, tc[i].want, got);
    }
    printf("Passed %d/%d tests\n", passed, N);
    return 0;
}`,
    complexity: "O(n) time, O(1) space",
    explain: "Two points fix a line; every other point must be collinear with them. The cross product `qx * dy - qy * dx` is zero exactly when the vectors `a->q` and `a->b` are parallel, which handles vertical lines that would make a slope division blow up. The struct makes the code read like the maths: `p[i].x` on an element, `a->x` through a pointer, and `const struct point *` in the signature says the function only reads the caller's points without copying them. A seasoned programmer spots the overflow risk at once: the cast to `long long` must happen **before** the subtraction and multiplication, or the int arithmetic has already overflowed."
  },
  { id: "structs-2", title: "Merge intervals", difficulty: "Medium",
    statement: "You get `n` intervals as an array of `struct interval { int start, end; }`, in any order. Merge all **overlapping** intervals (touching ones like `[1,4]` and `[4,5]` count as overlapping) and write the result back into the same array, sorted by start. Return the new count. Write `size_t merge_intervals(struct interval *iv, size_t n)`, using `qsort` with a comparator on the struct.",
    examples: [
      { input: "[[1,3], [2,6], [8,10], [15,18]]", output: "[[1,6], [8,10], [15,18]], count 3" },
      { input: "[[1,4], [4,5]]", output: "[[1,5]], count 1" },
      { input: "[[8,9], [1,2], [5,6], [2,4]]", output: "[[1,4], [5,6], [8,9]], count 3", explain: "Unsorted input: sort by start first" }
    ],
    constraints: ["`0 <= n <= 10^4`", "`0 <= start <= end <= 10^4`"],
    starter: String.raw`#include <stdio.h>
#include <stdlib.h>
#include <stddef.h>

struct interval { int start, end; };

static int by_start(const void *pa, const void *pb)
{
    /* TODO: compare the start members of the two intervals */
    (void)pa; (void)pb;
    return 0;
}

size_t merge_intervals(struct interval *iv, size_t n)
{
    /* TODO: qsort by start, then merge into iv[0..k) */
    (void)by_start;
    (void)iv;
    return n;
}

int main(void)
{
    struct { struct interval in[5]; size_t n; struct interval want[5]; size_t k; } tc[] = {
        { {{1,3},{2,6},{8,10},{15,18}}, 4, {{1,6},{8,10},{15,18}}, 3 },
        { {{1,4},{4,5}}, 2, {{1,5}}, 1 },
        { {{1,4},{0,4}}, 2, {{0,4}}, 1 },
        { {{5,7}}, 1, {{5,7}}, 1 },
        { {{0,0}}, 0, {{0,0}}, 0 },
        { {{1,10},{2,3},{4,5}}, 3, {{1,10}}, 1 },
        { {{8,9},{1,2},{5,6},{2,4}}, 4, {{1,4},{5,6},{8,9}}, 3 },
        { {{1,4},{0,0}}, 2, {{0,0},{1,4}}, 2 },
        { {{2,3},{4,6},{5,5},{1,1},{6,7}}, 5, {{1,1},{2,3},{4,7}}, 3 },
    };
    const int N = (int)(sizeof tc / sizeof tc[0]);
    int passed = 0;
    for (int i = 0; i < N; i++) {
        size_t k = merge_intervals(tc[i].in, tc[i].n);
        int ok = (k == tc[i].k);
        for (size_t j = 0; ok && j < k; j++)
            ok = tc[i].in[j].start == tc[i].want[j].start &&
                 tc[i].in[j].end == tc[i].want[j].end;
        if (ok)
            passed++;
        else
            printf("FAIL: test %d expected count %zu got %zu\n", i + 1, tc[i].k, k);
    }
    printf("Passed %d/%d tests\n", passed, N);
    return 0;
}`,
    tests: 9,
    hints: [
      "`qsort` hands your comparator `const void *`. Convert: `const struct interval *a = pa, *b = pb;` then return `(a->start > b->start) - (a->start < b->start)`.",
      "After sorting, keep a write index `k` (the last merged interval is `iv[k - 1]`). For each next interval: if its `start <= iv[k - 1].end`, extend `iv[k - 1].end` to the larger end; otherwise copy it to `iv[k++]`.",
      "Remember `[1,10]` swallows `[2,3]`: when extending, take the **max** of the two ends, not just the new end. And handle `n == 0` before touching `iv[0]`."
    ],
    solution: String.raw`#include <stdio.h>
#include <stdlib.h>
#include <stddef.h>

struct interval { int start, end; };

static int by_start(const void *pa, const void *pb)
{
    const struct interval *a = pa, *b = pb;
    return (a->start > b->start) - (a->start < b->start);
}

size_t merge_intervals(struct interval *iv, size_t n)
{
    if (n == 0)
        return 0;
    qsort(iv, n, sizeof iv[0], by_start);
    size_t k = 1;                          /* iv[0..k) is merged */
    for (size_t i = 1; i < n; i++) {
        struct interval *last = &iv[k - 1];
        if (iv[i].start <= last->end) {
            if (iv[i].end > last->end)
                last->end = iv[i].end;     /* overlap: extend */
        } else {
            iv[k++] = iv[i];               /* gap: struct copy */
        }
    }
    return k;
}

int main(void)
{
    struct { struct interval in[5]; size_t n; struct interval want[5]; size_t k; } tc[] = {
        { {{1,3},{2,6},{8,10},{15,18}}, 4, {{1,6},{8,10},{15,18}}, 3 },
        { {{1,4},{4,5}}, 2, {{1,5}}, 1 },
        { {{1,4},{0,4}}, 2, {{0,4}}, 1 },
        { {{5,7}}, 1, {{5,7}}, 1 },
        { {{0,0}}, 0, {{0,0}}, 0 },
        { {{1,10},{2,3},{4,5}}, 3, {{1,10}}, 1 },
        { {{8,9},{1,2},{5,6},{2,4}}, 4, {{1,4},{5,6},{8,9}}, 3 },
        { {{1,4},{0,0}}, 2, {{0,0},{1,4}}, 2 },
        { {{2,3},{4,6},{5,5},{1,1},{6,7}}, 5, {{1,1},{2,3},{4,7}}, 3 },
    };
    const int N = (int)(sizeof tc / sizeof tc[0]);
    int passed = 0;
    for (int i = 0; i < N; i++) {
        size_t k = merge_intervals(tc[i].in, tc[i].n);
        int ok = (k == tc[i].k);
        for (size_t j = 0; ok && j < k; j++)
            ok = tc[i].in[j].start == tc[i].want[j].start &&
                 tc[i].in[j].end == tc[i].want[j].end;
        if (ok)
            passed++;
        else
            printf("FAIL: test %d expected count %zu got %zu\n", i + 1, tc[i].k, k);
    }
    printf("Passed %d/%d tests\n", passed, N);
    return 0;
}`,
    complexity: "O(n log n) time for the sort, O(1) extra space",
    explain: "Once the intervals are sorted by start, any interval that overlaps the merged run must overlap its **last** member, so one left-to-right pass is enough. The struct is what makes this clean: `qsort` moves whole `struct interval` objects of `sizeof iv[0]` bytes, `iv[k++] = iv[i]` copies both members in one assignment, and `struct interval *last = &iv[k - 1]` lets you write `last->end` to change the array element itself rather than a copy. A seasoned programmer notices the comparator: `return a->start - b->start;` is a common shortcut that overflows for large values of opposite sign, so the `(x > y) - (x < y)` idiom is the safe habit, and the max when extending catches intervals that are fully contained."
  },
  { id: "structs-3", title: "K closest points to the origin", difficulty: "Medium",
    statement: "You get `n` points as `struct point { int x, y; }` and an integer `k`. Rearrange the array so its first `k` elements are the `k` points **closest to the origin** `(0, 0)`, ordered by distance; break ties by smaller `x`, then smaller `y`. Write `void k_closest(struct point *pts, size_t n, size_t k)`. Compare squared distances (no `sqrt`) inside a `qsort` comparator.",
    examples: [
      { input: "pts = [(1,3), (-2,2)], k = 1", output: "[(-2,2)]", explain: "squared distances 10 and 8" },
      { input: "pts = [(3,3), (5,-1), (-2,4)], k = 2", output: "[(3,3), (-2,4)]", explain: "18, 26, 20" },
      { input: "pts = [(1,1), (-1,-1), (1,-1), (-1,1)], k = 2", output: "[(-1,-1), (-1,1)]", explain: "all at distance 2: tie broken by x, then y" }
    ],
    constraints: ["`1 <= k <= n <= 10^4`", "`-10^4 <= x, y <= 10^4`"],
    starter: String.raw`#include <stdio.h>
#include <stdlib.h>
#include <stddef.h>

struct point { int x, y; };

static long long dist2(const struct point *p)
{
    /* TODO: squared distance from the origin, in long long */
    (void)p;
    return 0;
}

static int by_dist(const void *pa, const void *pb)
{
    /* TODO: compare by dist2, then x, then y */
    (void)pa; (void)pb;
    (void)dist2;
    return 0;
}

void k_closest(struct point *pts, size_t n, size_t k)
{
    /* TODO: sort with by_dist; the first k elements are the answer */
    (void)by_dist;
    (void)pts; (void)n; (void)k;
}

int main(void)
{
    struct { struct point p[5]; size_t n, k; struct point want[5]; } tc[] = {
        { {{1,3},{-2,2}}, 2, 1, {{-2,2}} },
        { {{3,3},{5,-1},{-2,4}}, 3, 2, {{3,3},{-2,4}} },
        { {{0,1},{1,0}}, 2, 2, {{0,1},{1,0}} },
        { {{1,1},{-1,-1},{1,-1},{-1,1}}, 4, 2, {{-1,-1},{-1,1}} },
        { {{10000,10000},{-10000,-10000},{0,0}}, 3, 1, {{0,0}} },
        { {{2,2}}, 1, 1, {{2,2}} },
        { {{5,0},{0,4},{3,3},{1,-1}}, 4, 3, {{1,-1},{0,4},{3,3}} },
        { {{-10000,10000},{10000,-10000},{3,4},{-4,-3},{0,-5}}, 5, 5,
          {{-4,-3},{0,-5},{3,4},{-10000,10000},{10000,-10000}} },
    };
    const int N = (int)(sizeof tc / sizeof tc[0]);
    int passed = 0;
    for (int i = 0; i < N; i++) {
        k_closest(tc[i].p, tc[i].n, tc[i].k);
        int ok = 1;
        for (size_t j = 0; ok && j < tc[i].k; j++)
            ok = tc[i].p[j].x == tc[i].want[j].x && tc[i].p[j].y == tc[i].want[j].y;
        if (ok)
            passed++;
        else
            printf("FAIL: test %d\n", i + 1);
    }
    printf("Passed %d/%d tests\n", passed, N);
    return 0;
}`,
    tests: 8,
    hints: [
      "`dist2` is `(long long)p->x * p->x + (long long)p->y * p->y`. Cast before multiplying: `10000 * 10000 * 2` is 2 * 10^8, fine, but the habit protects you when ranges grow.",
      "In the comparator, convert the `const void *` arguments to `const struct point *`, compute both distances, and return the first non-equal comparison among distance, `x`, `y`.",
      "Use `(a > b) - (a < b)` for each comparison, never `a - b`: distances are `long long` and the comparator must return an `int`."
    ],
    solution: String.raw`#include <stdio.h>
#include <stdlib.h>
#include <stddef.h>

struct point { int x, y; };

static long long dist2(const struct point *p)
{
    return (long long)p->x * p->x + (long long)p->y * p->y;
}

static int cmp_ll(long long a, long long b)
{
    return (a > b) - (a < b);
}

static int by_dist(const void *pa, const void *pb)
{
    const struct point *a = pa, *b = pb;
    int c = cmp_ll(dist2(a), dist2(b));
    if (c == 0) c = cmp_ll(a->x, b->x);
    if (c == 0) c = cmp_ll(a->y, b->y);
    return c;
}

void k_closest(struct point *pts, size_t n, size_t k)
{
    (void)k;                 /* a full sort places the k closest first */
    qsort(pts, n, sizeof pts[0], by_dist);
}

int main(void)
{
    struct { struct point p[5]; size_t n, k; struct point want[5]; } tc[] = {
        { {{1,3},{-2,2}}, 2, 1, {{-2,2}} },
        { {{3,3},{5,-1},{-2,4}}, 3, 2, {{3,3},{-2,4}} },
        { {{0,1},{1,0}}, 2, 2, {{0,1},{1,0}} },
        { {{1,1},{-1,-1},{1,-1},{-1,1}}, 4, 2, {{-1,-1},{-1,1}} },
        { {{10000,10000},{-10000,-10000},{0,0}}, 3, 1, {{0,0}} },
        { {{2,2}}, 1, 1, {{2,2}} },
        { {{5,0},{0,4},{3,3},{1,-1}}, 4, 3, {{1,-1},{0,4},{3,3}} },
        { {{-10000,10000},{10000,-10000},{3,4},{-4,-3},{0,-5}}, 5, 5,
          {{-4,-3},{0,-5},{3,4},{-10000,10000},{10000,-10000}} },
    };
    const int N = (int)(sizeof tc / sizeof tc[0]);
    int passed = 0;
    for (int i = 0; i < N; i++) {
        k_closest(tc[i].p, tc[i].n, tc[i].k);
        int ok = 1;
        for (size_t j = 0; ok && j < tc[i].k; j++)
            ok = tc[i].p[j].x == tc[i].want[j].x && tc[i].p[j].y == tc[i].want[j].y;
        if (ok)
            passed++;
        else
            printf("FAIL: test %d\n", i + 1);
    }
    printf("Passed %d/%d tests\n", passed, N);
    return 0;
}`,
    complexity: "O(n log n) time, O(1) extra space (O(n) average with quickselect)",
    explain: "Squared distance preserves the order of real distances, so there is no need for `sqrt` or floating point. `qsort` is generic: it only knows the element size, `sizeof pts[0]`, and calls your comparator with two `const void *`. Converting them to `const struct point *` and reading `a->x` is the standard pattern for sorting any array of structs. A complete ordering (distance, then `x`, then `y`) makes the output deterministic, which matters because `qsort` is not stable. A seasoned programmer would point out two upgrades: a quickselect partition finds the k closest in O(n) average without sorting the rest, and `cmp_ll` as a tiny helper keeps the comparator free of the overflow-prone `return a - b;` shortcut."
  }
]);
