Dojo.problems("forloops", [
  { id: "forloops-1", title: "Two sum (brute force)", difficulty: "Easy",
    statement: "Given an array `a` of `n` integers and a `target`, find indices `i < j` with `a[i] + a[j] == target`. If there are several, return the pair with the **smallest `i`**, and for that `i` the smallest `j`. Return 1 and store the indices through `i_out` and `j_out`, or return 0 if no pair exists. Write the O(n^2) nested-loop version, then read the explanation for how to beat it.",
    examples: [
      { input: "a = [2, 7, 11, 15], target = 9", output: "1, i = 0, j = 1", explain: "2 + 7 = 9" },
      { input: "a = [3, 2, 4], target = 6", output: "1, i = 1, j = 2", explain: "`3 + 3` is not allowed: `i` and `j` must differ." },
      { input: "a = [1, 2, 3], target = 7", output: "0" }
    ],
    constraints: ["`0 <= n <= 10^4`", "`-10^9 <= a[i], target <= 10^9`"],
    starter: String.raw`#include <stdio.h>
#include <stddef.h>

int two_sum(const int *a, size_t n, int target, size_t *i_out, size_t *j_out)
{
    /* TODO: every pair i < j, first match wins */
    (void)a;
    (void)n;
    (void)target;
    (void)i_out;
    (void)j_out;
    return -1;
}

int main(void)
{
    struct { int a[6]; size_t n; int target; int found; size_t i, j; } cases[] = {
        { {2, 7, 11, 15}, 4, 9, 1, 0, 1 },
        { {3, 2, 4}, 3, 6, 1, 1, 2 },
        { {3, 3}, 2, 6, 1, 0, 1 },
        { {1, 2, 3}, 3, 7, 0, 0, 0 },
        { {-3, 4, 3, 90}, 4, 0, 1, 0, 2 },
        { {5}, 1, 5, 0, 0, 0 },
        { {0}, 0, 0, 0, 0, 0 },
        { {0, 4, 3, 0}, 4, 0, 1, 0, 3 },
        { {1, 5, 1, 5}, 4, 10, 1, 1, 3 },
        { {1000000000, -1000000000, 7}, 3, 7, 0, 0, 0 },
    };
    int total = (int)(sizeof cases / sizeof cases[0]);
    int passed = 0;
    for (int t = 0; t < total; t++) {
        size_t i = 99, j = 99;
        int got = two_sum(cases[t].a, cases[t].n, cases[t].target, &i, &j);
        int ok = (got == cases[t].found) &&
                 (!got || (i == cases[t].i && j == cases[t].j));
        if (ok)
            passed++;
        else
            printf("FAIL: case %d -> %d (%zu, %zu)\n", t, got, i, j);
    }
    printf("Passed %d/%d tests\n", passed, total);
    return 0;
}`,
    tests: 10,
    hints: [
      "Outer loop `for (size_t i = 0; i < n; i++)`, inner loop `for (size_t j = i + 1; j < n; j++)`. Starting `j` at `i + 1` visits each pair once and never pairs an element with itself.",
      "Do not write the outer bound as `i < n - 1`: with `n == 0` and a `size_t`, `n - 1` is huge. `i < n` is already correct because the inner loop simply runs zero times for the last `i`.",
      "`a[i] + a[j]` can overflow `int` (try 10^9 + 10^9). Compare `(long long)a[i] + a[j] == target`."
    ],
    solution: String.raw`#include <stdio.h>
#include <stddef.h>

int two_sum(const int *a, size_t n, int target, size_t *i_out, size_t *j_out)
{
    for (size_t i = 0; i < n; i++) {
        for (size_t j = i + 1; j < n; j++) {
            if ((long long)a[i] + a[j] == target) {
                *i_out = i;
                *j_out = j;
                return 1;
            }
        }
    }
    return 0;
}

int main(void)
{
    struct { int a[6]; size_t n; int target; int found; size_t i, j; } cases[] = {
        { {2, 7, 11, 15}, 4, 9, 1, 0, 1 },
        { {3, 2, 4}, 3, 6, 1, 1, 2 },
        { {3, 3}, 2, 6, 1, 0, 1 },
        { {1, 2, 3}, 3, 7, 0, 0, 0 },
        { {-3, 4, 3, 90}, 4, 0, 1, 0, 2 },
        { {5}, 1, 5, 0, 0, 0 },
        { {0}, 0, 0, 0, 0, 0 },
        { {0, 4, 3, 0}, 4, 0, 1, 0, 3 },
        { {1, 5, 1, 5}, 4, 10, 1, 1, 3 },
        { {1000000000, -1000000000, 7}, 3, 7, 0, 0, 0 },
    };
    int total = (int)(sizeof cases / sizeof cases[0]);
    int passed = 0;
    for (int t = 0; t < total; t++) {
        size_t i = 99, j = 99;
        int got = two_sum(cases[t].a, cases[t].n, cases[t].target, &i, &j);
        int ok = (got == cases[t].found) &&
                 (!got || (i == cases[t].i && j == cases[t].j));
        if (ok)
            passed++;
        else
            printf("FAIL: case %d -> %d (%zu, %zu)\n", t, got, i, j);
    }
    printf("Passed %d/%d tests\n", passed, total);
    return 0;
}`,
    complexity: "O(n^2) time, O(1) space",
    explain: "The nested loop is the pair triangle from the lesson: n(n-1)/2 checks, and the first hit is automatically the smallest `i` then smallest `j`, because that is the order the loops visit pairs. Three things a seasoned programmer checks: the inner loop starts at `i + 1` (no element paired with itself, no pair checked twice); the bound is `i < n`, not `i < n - 1`, which would wrap when `n` is a zero `size_t`; and the sum is done in `long long`, since `int + int` can overflow and signed overflow is undefined. To beat O(n^2): sort a copy of (value, index) pairs and walk two pointers inward in O(n log n), or use a hash table of seen values for O(n) expected time. The brute force is still the right answer for tiny n, like the handful of entries in a firmware lookup table." },

  { id: "forloops-2", title: "Pascal's triangle row", difficulty: "Easy",
    statement: "Given `k`, fill `row[0..k]` with row `k` of Pascal's triangle (row 0 is `[1]`, row 1 is `[1, 1]`). Each inner value is the sum of the two values above it. Use **only the `row` array itself**, no second buffer, and `long long` values.",
    examples: [
      { input: "k = 3", output: "[1, 3, 3, 1]" },
      { input: "k = 0", output: "[1]" },
      { input: "k = 4", output: "[1, 4, 6, 4, 1]" }
    ],
    constraints: ["`0 <= k <= 60`", "`row` has room for at least `k + 1` values"],
    starter: String.raw`#include <stdio.h>

void pascal_row(int k, long long *row)
{
    /* TODO: build rows 0..k inside row[] itself */
    (void)k;
    (void)row;
}

static int check(int k, const long long *want, int wn, long long mid, long long sum)
{
    long long row[61] = {0};
    pascal_row(k, row);
    for (int i = 0; i < wn; i++)
        if (row[i] != want[i]) return 0;
    if (mid && row[k / 2] != mid) return 0;
    if (sum) {
        long long s = 0;
        for (int i = 0; i <= k; i++) s += row[i];
        if (s != sum) return 0;
    }
    return 1;
}

int main(void)
{
    static const long long r0[] = {1}, r1[] = {1, 1}, r3[] = {1, 3, 3, 1},
        r4[] = {1, 4, 6, 4, 1}, r6[] = {1, 6, 15, 20, 15, 6, 1};
    int ok[7];
    ok[0] = check(0, r0, 1, 0, 0);
    ok[1] = check(1, r1, 2, 0, 0);
    ok[2] = check(3, r3, 4, 0, 0);
    ok[3] = check(4, r4, 5, 0, 0);
    ok[4] = check(6, r6, 7, 0, 0);
    ok[5] = check(10, r0, 1, 252, 1024);
    ok[6] = check(60, r0, 1, 118264581564861424LL, 1LL << 60);
    int passed = 0;
    for (int i = 0; i < 7; i++) {
        if (ok[i]) passed++;
        else printf("FAIL: test %d\n", i);
    }
    printf("Passed %d/7 tests\n", passed);
    return 0;
}`,
    tests: 7,
    hints: [
      "Start with `row[0] = 1`. To turn row `i - 1` into row `i`, set `row[i] = 1` and update the inner values.",
      "If you update the inner values left to right, `row[j] += row[j - 1]` reads a value you already overwrote in this pass. Go **right to left** instead: `for (int j = i - 1; j > 0; j--)`.",
      "Row 60's middle value is about 1.2 * 10^17, which is why the values are `long long`."
    ],
    solution: String.raw`#include <stdio.h>

void pascal_row(int k, long long *row)
{
    row[0] = 1;
    for (int i = 1; i <= k; i++) {
        row[i] = 1;
        for (int j = i - 1; j > 0; j--)     /* right to left */
            row[j] += row[j - 1];
    }
}

static int check(int k, const long long *want, int wn, long long mid, long long sum)
{
    long long row[61] = {0};
    pascal_row(k, row);
    for (int i = 0; i < wn; i++)
        if (row[i] != want[i]) return 0;
    if (mid && row[k / 2] != mid) return 0;
    if (sum) {
        long long s = 0;
        for (int i = 0; i <= k; i++) s += row[i];
        if (s != sum) return 0;
    }
    return 1;
}

int main(void)
{
    static const long long r0[] = {1}, r1[] = {1, 1}, r3[] = {1, 3, 3, 1},
        r4[] = {1, 4, 6, 4, 1}, r6[] = {1, 6, 15, 20, 15, 6, 1};
    int ok[7];
    ok[0] = check(0, r0, 1, 0, 0);
    ok[1] = check(1, r1, 2, 0, 0);
    ok[2] = check(3, r3, 4, 0, 0);
    ok[3] = check(4, r4, 5, 0, 0);
    ok[4] = check(6, r6, 7, 0, 0);
    ok[5] = check(10, r0, 1, 252, 1024);
    ok[6] = check(60, r0, 1, 118264581564861424LL, 1LL << 60);
    int passed = 0;
    for (int i = 0; i < 7; i++) {
        if (ok[i]) passed++;
        else printf("FAIL: test %d\n", i);
    }
    printf("Passed %d/7 tests\n", passed);
    return 0;
}`,
    complexity: "O(k^2) time, O(1) extra space",
    explain: "Row `i` comes from row `i - 1` by `new[j] = old[j - 1] + old[j]`. With a single array, `row[j] += row[j - 1]` is right only if `row[j - 1]` still holds the old value. Walking `j` downward guarantees that: you change `row[j]` before you ever touch `row[j - 1]`. A left-to-right loop would read values from the new row and give wrong numbers from row 2 on. This \"iterate backwards so you do not overwrite what you still need\" trick shows up again in `memmove`, in-place array inserts and the 0/1 knapsack. The nested loops do 1 + 2 + ... + k steps, so O(k^2), and the type matters: row 60 needs 57 bits, so `int` would overflow long before that." },

  { id: "forloops-3", title: "Count primes (sieve)", difficulty: "Medium",
    statement: "Return the number of prime numbers **strictly less than** `n`. Use the Sieve of Eratosthenes: an array of flags where nested `for` loops cross out the multiples of each prime. Allocate the flags with `malloc` and free them.",
    examples: [
      { input: "n = 10", output: "4", explain: "2, 3, 5, 7" },
      { input: "n = 0", output: "0" },
      { input: "n = 1000000", output: "78498" }
    ],
    constraints: ["`0 <= n <= 5 * 10^6`"],
    starter: String.raw`#include <stdio.h>
#include <stdlib.h>
#include <string.h>

int count_primes(int n)
{
    /* TODO: flags[0..n-1], cross out multiples starting at i * i */
    (void)n;
    return 0;
}

int main(void)
{
    struct { int n; int want; } cases[] = {
        { 10, 4 }, { 0, 0 }, { 1, 0 }, { 2, 0 }, { 3, 1 },
        { 100, 25 }, { 1000, 168 }, { 1000000, 78498 }, { 5000000, 348513 },
    };
    int total = (int)(sizeof cases / sizeof cases[0]);
    int passed = 0;
    for (int t = 0; t < total; t++) {
        int got = count_primes(cases[t].n);
        if (got == cases[t].want)
            passed++;
        else
            printf("FAIL: n=%d -> %d, expected %d\n", cases[t].n, got, cases[t].want);
    }
    printf("Passed %d/%d tests\n", passed, total);
    return 0;
}`,
    tests: 9,
    hints: [
      "Handle `n < 3` up front (no primes below 2). Then `char *composite = calloc(n, 1)` gives `n` zeroed flags; check for `NULL`.",
      "Outer loop: `for (int i = 2; i <= (n - 1) / i; i++)`, i.e. `i * i < n` written without multiplying. If `i` is not crossed out, inner loop `for (int j = i * i; j < n; j += i) composite[j] = 1;`.",
      "Start crossing at `i * i`: smaller multiples like `2 * i` were already crossed out by smaller primes. Count the zeros from 2 to `n - 1`, then `free`."
    ],
    solution: String.raw`#include <stdio.h>
#include <stdlib.h>
#include <string.h>

int count_primes(int n)
{
    if (n < 3)
        return 0;

    char *composite = calloc((size_t)n, 1);
    if (composite == NULL)
        return -1;

    for (int i = 2; i <= (n - 1) / i; i++) {       /* i * i <= n - 1 */
        if (composite[i])
            continue;
        for (int j = i * i; j < n; j += i)
            composite[j] = 1;
    }

    int count = 0;
    for (int i = 2; i < n; i++)
        if (!composite[i])
            count++;

    free(composite);
    return count;
}

int main(void)
{
    struct { int n; int want; } cases[] = {
        { 10, 4 }, { 0, 0 }, { 1, 0 }, { 2, 0 }, { 3, 1 },
        { 100, 25 }, { 1000, 168 }, { 1000000, 78498 }, { 5000000, 348513 },
    };
    int total = (int)(sizeof cases / sizeof cases[0]);
    int passed = 0;
    for (int t = 0; t < total; t++) {
        int got = count_primes(cases[t].n);
        if (got == cases[t].want)
            passed++;
        else
            printf("FAIL: n=%d -> %d, expected %d\n", cases[t].n, got, cases[t].want);
    }
    printf("Passed %d/%d tests\n", passed, total);
    return 0;
}`,
    complexity: "O(n log log n) time, O(n) space",
    explain: "The sieve trades memory for speed. Trial division of every number costs about n * sqrt(n); the sieve's nested loops cross out each composite once per prime factor, which sums to n log log n, nearly linear. Three loop details matter. The outer loop stops at sqrt(n), because a composite below n always has a factor at most sqrt(n). The inner loop starts at `i * i` and steps by `i` (a `for` with a non-1 step). And the outer test is written `i <= (n - 1) / i` rather than `i * i < n`: same meaning, but it can never overflow `int`, a habit worth having even when `n` is small. `continue` skips crossed-out `i` values while still running `i++`. On a microcontroller you would pack the flags as bits (`n / 8` bytes) or sieve in fixed-size segments to fit in RAM." }
]);
