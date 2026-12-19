Dojo.problems("arrays", [
  { id: "arrays-1", title: "Remove Duplicates from Sorted Array", difficulty: "Easy",
    statement: "Given an integer array `a` of length `n` sorted in non-decreasing order, remove the duplicates **in place** so each unique value appears once, keeping the original order. Return `k`, the number of unique values. The first `k` elements of `a` must hold them; what is left beyond index `k - 1` does not matter. Use O(1) extra memory: no second array.",
    examples: [
      { input: "a = [1,1,2]", output: "k = 2, a = [1,2,_]" },
      { input: "a = [0,0,1,1,1,2,2,3,3,4]", output: "k = 5, a = [0,1,2,3,4,_,_,_,_,_]" },
      { input: "a = [] (n = 0)", output: "k = 0", explain: "An empty array must not be read at all." }
    ],
    constraints: ["`0 <= n <= 3 * 10^4`", "`a` is sorted in non-decreasing order", "values fit in `int`"],
    starter: String.raw`#include <stdio.h>
#include <limits.h>

#define LEN(a) ((int)(sizeof(a) / sizeof((a)[0])))

int remove_duplicates(int a[], int n)
{
    /* TODO: compact the unique values to the front, return their count */
    (void)a;
    (void)n;
    return -1;
}

static int same(const int a[], const int b[], int n)
{
    for (int i = 0; i < n; i++)
        if (a[i] != b[i])
            return 0;
    return 1;
}

static int run(const char *name, int a[], int n, const int want[], int k_want)
{
    int k = remove_duplicates(a, n);
    if (k == k_want && same(a, want, k))
        return 1;
    printf("FAIL %s: got k=%d, want k=%d (or wrong values)\n", name, k, k_want);
    return 0;
}

int main(void)
{
    int t1[] = {1, 1, 2};                        const int w1[] = {1, 2};
    int t2[] = {0, 0, 1, 1, 1, 2, 2, 3, 3, 4};   const int w2[] = {0, 1, 2, 3, 4};
    int t3[1] = {0};                             const int w3[1] = {0};
    int t4[] = {7};                              const int w4[] = {7};
    int t5[] = {5, 5, 5, 5};                     const int w5[] = {5};
    int t6[] = {1, 2, 3, 4};                     const int w6[] = {1, 2, 3, 4};
    int t7[] = {-3, -3, -1, 0, 0, 2};            const int w7[] = {-3, -1, 0, 2};
    int t8[] = {INT_MIN, INT_MIN, 0, INT_MAX, INT_MAX};
    const int w8[] = {INT_MIN, 0, INT_MAX};
    int pass = 0, total = 8;

    pass += run("basic",      t1, LEN(t1), w1, LEN(w1));
    pass += run("long",       t2, LEN(t2), w2, LEN(w2));
    pass += run("empty",      t3, 0,       w3, 0);
    pass += run("single",     t4, LEN(t4), w4, LEN(w4));
    pass += run("all same",   t5, LEN(t5), w5, LEN(w5));
    pass += run("no dups",    t6, LEN(t6), w6, LEN(w6));
    pass += run("negatives",  t7, LEN(t7), w7, LEN(w7));
    pass += run("int limits", t8, LEN(t8), w8, LEN(w8));
    printf("Passed %d/%d tests\n", pass, total);
    return 0;
}`,
    tests: 8,
    hints: [
      "Use two indexes: a **read** index `i` that visits every element, and a **write** index `k` that marks where the next unique value goes.",
      "Because the array is sorted, a value is new exactly when it differs from the last value you kept, `a[k - 1]`.",
      "Handle `n == 0` first so you never touch `a[0]`. Then start with `k = 1` (the first element is always kept) and `i = 1`."
    ],
    solution: String.raw`#include <stdio.h>
#include <limits.h>

#define LEN(a) ((int)(sizeof(a) / sizeof((a)[0])))

int remove_duplicates(int a[], int n)
{
    if (n == 0)
        return 0;
    int k = 1;                      /* a[0 .. k-1] holds the unique values */
    for (int i = 1; i < n; i++)
        if (a[i] != a[k - 1])
            a[k++] = a[i];
    return k;
}

static int same(const int a[], const int b[], int n)
{
    for (int i = 0; i < n; i++)
        if (a[i] != b[i])
            return 0;
    return 1;
}

static int run(const char *name, int a[], int n, const int want[], int k_want)
{
    int k = remove_duplicates(a, n);
    if (k == k_want && same(a, want, k))
        return 1;
    printf("FAIL %s: got k=%d, want k=%d (or wrong values)\n", name, k, k_want);
    return 0;
}

int main(void)
{
    int t1[] = {1, 1, 2};                        const int w1[] = {1, 2};
    int t2[] = {0, 0, 1, 1, 1, 2, 2, 3, 3, 4};   const int w2[] = {0, 1, 2, 3, 4};
    int t3[1] = {0};                             const int w3[1] = {0};
    int t4[] = {7};                              const int w4[] = {7};
    int t5[] = {5, 5, 5, 5};                     const int w5[] = {5};
    int t6[] = {1, 2, 3, 4};                     const int w6[] = {1, 2, 3, 4};
    int t7[] = {-3, -3, -1, 0, 0, 2};            const int w7[] = {-3, -1, 0, 2};
    int t8[] = {INT_MIN, INT_MIN, 0, INT_MAX, INT_MAX};
    const int w8[] = {INT_MIN, 0, INT_MAX};
    int pass = 0, total = 8;

    pass += run("basic",      t1, LEN(t1), w1, LEN(w1));
    pass += run("long",       t2, LEN(t2), w2, LEN(w2));
    pass += run("empty",      t3, 0,       w3, 0);
    pass += run("single",     t4, LEN(t4), w4, LEN(w4));
    pass += run("all same",   t5, LEN(t5), w5, LEN(w5));
    pass += run("no dups",    t6, LEN(t6), w6, LEN(w6));
    pass += run("negatives",  t7, LEN(t7), w7, LEN(w7));
    pass += run("int limits", t8, LEN(t8), w8, LEN(w8));
    printf("Passed %d/%d tests\n", pass, total);
    return 0;
}`,
    complexity: "O(n) time, O(1) space",
    explain: "This is the read/write two-index pattern. `a[0 .. k-1]` is always the finished, duplicate-free prefix, and `i` scans ahead. Since the input is sorted, equal values are adjacent, so comparing with the last kept value `a[k - 1]` is enough. The write index never passes the read index (`k <= i`), so overwriting is safe: we only ever write to slots we have already read. A seasoned programmer notices three things: the `n == 0` guard (otherwise `k = 1` would claim one element exists), comparing with `a[k - 1]` rather than `a[i - 1]` (both work here, but `a[k - 1]` generalises to \"keep at most two copies\"), and that `a[k++] = a[i]` reads as \"store, then advance the write index\"." },

  { id: "arrays-2", title: "Best Time to Buy and Sell Stock", difficulty: "Easy",
    statement: "You are given an array `prices` where `prices[i]` is the price of a stock on day `i`. Choose one day to buy and a **later** day to sell. Return the maximum profit you can make. If no profit is possible, return `0`. Solve it in a single pass over the array.",
    examples: [
      { input: "prices = [7,1,5,3,6,4]", output: "5", explain: "Buy at 1 (day 1), sell at 6 (day 4)." },
      { input: "prices = [7,6,4,3,1]", output: "0", explain: "Prices only fall, so never trade." },
      { input: "prices = [2,4,1]", output: "2", explain: "The minimum (1) comes too late to help." }
    ],
    constraints: ["`1 <= n <= 10^5`", "`0 <= prices[i] <= 10^4`"],
    starter: String.raw`#include <stdio.h>

#define LEN(a) ((int)(sizeof(a) / sizeof((a)[0])))

int max_profit(const int prices[], int n)
{
    /* TODO: one pass, track the cheapest price so far */
    (void)prices;
    (void)n;
    return -1;
}

static int run(const char *name, const int p[], int n, int want)
{
    int got = max_profit(p, n);
    if (got == want)
        return 1;
    printf("FAIL %s: got %d, want %d\n", name, got, want);
    return 0;
}

int main(void)
{
    const int t1[] = {7, 1, 5, 3, 6, 4};
    const int t2[] = {7, 6, 4, 3, 1};
    const int t3[] = {5};
    const int t4[] = {2, 4, 1};
    const int t5[] = {3, 3, 3};
    const int t6[] = {1, 2};
    const int t7[] = {2, 1, 2, 1, 0, 1, 2};
    const int t8[] = {10000, 0, 10000};
    int pass = 0, total = 8;

    pass += run("example",   t1, LEN(t1), 5);
    pass += run("falling",   t2, LEN(t2), 0);
    pass += run("one day",   t3, LEN(t3), 0);
    pass += run("late min",  t4, LEN(t4), 2);
    pass += run("flat",      t5, LEN(t5), 0);
    pass += run("two days",  t6, LEN(t6), 1);
    pass += run("new low",   t7, LEN(t7), 2);
    pass += run("max range", t8, LEN(t8), 10000);
    printf("Passed %d/%d tests\n", pass, total);
    return 0;
}`,
    tests: 8,
    hints: [
      "The brute force tries every pair `(buy, sell)` with `buy < sell`: O(n^2). You can do better.",
      "For each day treated as the **sell** day, the best buy day is simply the cheapest day before it. Keep that minimum in a variable as you scan.",
      "On each day: update `best = max(best, prices[i] - min_so_far)`, then `min_so_far = min(min_so_far, prices[i])`. Start `best` at 0 so a falling market returns 0."
    ],
    solution: String.raw`#include <stdio.h>

#define LEN(a) ((int)(sizeof(a) / sizeof((a)[0])))

int max_profit(const int prices[], int n)
{
    int min_so_far = prices[0];
    int best = 0;
    for (int i = 1; i < n; i++) {
        int profit = prices[i] - min_so_far;
        if (profit > best)
            best = profit;
        if (prices[i] < min_so_far)
            min_so_far = prices[i];
    }
    return best;
}

static int run(const char *name, const int p[], int n, int want)
{
    int got = max_profit(p, n);
    if (got == want)
        return 1;
    printf("FAIL %s: got %d, want %d\n", name, got, want);
    return 0;
}

int main(void)
{
    const int t1[] = {7, 1, 5, 3, 6, 4};
    const int t2[] = {7, 6, 4, 3, 1};
    const int t3[] = {5};
    const int t4[] = {2, 4, 1};
    const int t5[] = {3, 3, 3};
    const int t6[] = {1, 2};
    const int t7[] = {2, 1, 2, 1, 0, 1, 2};
    const int t8[] = {10000, 0, 10000};
    int pass = 0, total = 8;

    pass += run("example",   t1, LEN(t1), 5);
    pass += run("falling",   t2, LEN(t2), 0);
    pass += run("one day",   t3, LEN(t3), 0);
    pass += run("late min",  t4, LEN(t4), 2);
    pass += run("flat",      t5, LEN(t5), 0);
    pass += run("two days",  t6, LEN(t6), 1);
    pass += run("new low",   t7, LEN(t7), 2);
    pass += run("max range", t8, LEN(t8), 10000);
    printf("Passed %d/%d tests\n", pass, total);
    return 0;
}`,
    complexity: "O(n) time, O(1) space",
    explain: "Fix the sell day and the best buy day is the minimum of everything before it, so one running minimum turns the O(n^2) pair search into a single scan. The order of the two updates inside the loop matters: compute the profit against the minimum of the **earlier** days first, then fold today's price into the minimum. Swapping them would let you buy and sell on the same day, which is harmless here (profit 0) but is exactly the kind of ordering detail that breaks variants of this problem. Initialising `best` to 0 encodes \"you may choose not to trade\", and starting `min_so_far` at `prices[0]` (allowed because `n >= 1`) avoids inventing a sentinel like 99999. With prices up to 10^4, the difference always fits in an `int`." },

  { id: "arrays-3", title: "Product of Array Except Self", difficulty: "Medium",
    statement: "Given an integer array `a` of length `n`, fill `out` so that `out[i]` equals the product of every element of `a` **except** `a[i]`. You must not use division (zeros make it unreliable anyway) and must run in O(n) time. Apart from `out` itself, use only O(1) extra memory. Every product is guaranteed to fit in an `int`.",
    examples: [
      { input: "a = [1,2,3,4]", output: "[24,12,8,6]" },
      { input: "a = [-1,1,0,-3,3]", output: "[0,0,9,0,0]", explain: "Only position 2 skips the zero." },
      { input: "a = [2,3]", output: "[3,2]" }
    ],
    constraints: ["`2 <= n <= 10^5`", "`-30 <= a[i] <= 30`", "all prefix and suffix products fit in `int`"],
    starter: String.raw`#include <stdio.h>

#define LEN(a) ((int)(sizeof(a) / sizeof((a)[0])))
#define CAP 16

void product_except_self(const int a[], int n, int out[])
{
    /* TODO: two passes, no division */
    (void)a;
    (void)n;
    (void)out;
}

static int run(const char *name, const int a[], int n, const int want[])
{
    int out[CAP];
    for (int i = 0; i < CAP; i++)
        out[i] = 12345;                 /* sentinel: catches missed slots */
    product_except_self(a, n, out);
    for (int i = 0; i < n; i++) {
        if (out[i] != want[i]) {
            printf("FAIL %s: out[%d]=%d, want %d\n", name, i, out[i], want[i]);
            return 0;
        }
    }
    return 1;
}

int main(void)
{
    const int t1[] = {1, 2, 3, 4};        const int w1[] = {24, 12, 8, 6};
    const int t2[] = {-1, 1, 0, -3, 3};   const int w2[] = {0, 0, 9, 0, 0};
    const int t3[] = {2, 3};              const int w3[] = {3, 2};
    const int t4[] = {0, 0};              const int w4[] = {0, 0};
    const int t5[] = {5, 0, 2};           const int w5[] = {0, 10, 0};
    const int t6[] = {1, 1, 1, 1, 1};     const int w6[] = {1, 1, 1, 1, 1};
    const int t7[] = {-2, -3, 4};         const int w7[] = {-12, -8, 6};
    int pass = 0, total = 7;

    pass += run("example",   t1, LEN(t1), w1);
    pass += run("one zero",  t2, LEN(t2), w2);
    pass += run("pair",      t3, LEN(t3), w3);
    pass += run("two zeros", t4, LEN(t4), w4);
    pass += run("mid zero",  t5, LEN(t5), w5);
    pass += run("ones",      t6, LEN(t6), w6);
    pass += run("negatives", t7, LEN(t7), w7);
    printf("Passed %d/%d tests\n", pass, total);
    return 0;
}`,
    tests: 7,
    hints: [
      "`out[i]` = (product of everything left of `i`) * (product of everything right of `i`).",
      "Pass 1, left to right: write the running **prefix** product into `out[i]` before multiplying `a[i]` into it. So `out[0] = 1`.",
      "Pass 2, right to left: keep a running **suffix** product in one `int`, multiply it into `out[i]`, then multiply `a[i]` into the suffix."
    ],
    solution: String.raw`#include <stdio.h>

#define LEN(a) ((int)(sizeof(a) / sizeof((a)[0])))
#define CAP 16

void product_except_self(const int a[], int n, int out[])
{
    int prefix = 1;
    for (int i = 0; i < n; i++) {       /* out[i] = a[0] * ... * a[i-1] */
        out[i] = prefix;
        prefix *= a[i];
    }
    int suffix = 1;
    for (int i = n - 1; i >= 0; i--) {  /* times a[i+1] * ... * a[n-1] */
        out[i] *= suffix;
        suffix *= a[i];
    }
}

static int run(const char *name, const int a[], int n, const int want[])
{
    int out[CAP];
    for (int i = 0; i < CAP; i++)
        out[i] = 12345;                 /* sentinel: catches missed slots */
    product_except_self(a, n, out);
    for (int i = 0; i < n; i++) {
        if (out[i] != want[i]) {
            printf("FAIL %s: out[%d]=%d, want %d\n", name, i, out[i], want[i]);
            return 0;
        }
    }
    return 1;
}

int main(void)
{
    const int t1[] = {1, 2, 3, 4};        const int w1[] = {24, 12, 8, 6};
    const int t2[] = {-1, 1, 0, -3, 3};   const int w2[] = {0, 0, 9, 0, 0};
    const int t3[] = {2, 3};              const int w3[] = {3, 2};
    const int t4[] = {0, 0};              const int w4[] = {0, 0};
    const int t5[] = {5, 0, 2};           const int w5[] = {0, 10, 0};
    const int t6[] = {1, 1, 1, 1, 1};     const int w6[] = {1, 1, 1, 1, 1};
    const int t7[] = {-2, -3, 4};         const int w7[] = {-12, -8, 6};
    int pass = 0, total = 7;

    pass += run("example",   t1, LEN(t1), w1);
    pass += run("one zero",  t2, LEN(t2), w2);
    pass += run("pair",      t3, LEN(t3), w3);
    pass += run("two zeros", t4, LEN(t4), w4);
    pass += run("mid zero",  t5, LEN(t5), w5);
    pass += run("ones",      t6, LEN(t6), w6);
    pass += run("negatives", t7, LEN(t7), w7);
    printf("Passed %d/%d tests\n", pass, total);
    return 0;
}`,
    complexity: "O(n) time, O(1) extra space (the output array does not count)",
    explain: "Split each answer into a left part and a right part. The first pass stores the prefix product of `a[0..i-1]` directly in `out[i]`; the second pass walks backwards with a single running suffix and multiplies it in. Writing `out[i]` **before** updating the running product is the off-by-one that makes \"except self\" work. Using `out` as the prefix storage is what removes the O(n) extra array a first attempt usually needs. The seasoned reader notices why division is banned: `total / a[i]` divides by zero when `a[i]` is 0, and is wrong when there are two zeros. Also note the backwards loop uses a signed `int i` with `i >= 0`; with `size_t` that condition would always be true and the loop would never end." }
]);
