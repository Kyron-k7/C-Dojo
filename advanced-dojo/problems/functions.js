Dojo.problems("functions", [
  { id: "functions-1", title: "Climbing stairs", difficulty: "Easy",
    statement: "You are climbing a staircase with `n` steps. Each move you climb either **1** or **2** steps. Write `int climb_stairs(int n)` that returns the number of distinct ways to reach the top. Solve it **iteratively** with a small pure function: no recursion, no globals, O(1) extra space.",
    examples: [
      { input: "n = 2", output: "2", explain: "1+1 or 2" },
      { input: "n = 3", output: "3", explain: "1+1+1, 1+2, 2+1" },
      { input: "n = 5", output: "8" }
    ],
    constraints: ["`1 <= n <= 45`", "The answer fits in an `int`"],
    starter: String.raw`#include <stdio.h>

int climb_stairs(int n)
{
    /* TODO: ways(n) = ways(n-1) + ways(n-2); keep only the last two values */
    (void)n;
    return 0;
}

int main(void)
{
    const int in[]  = {1, 2, 3, 4, 5, 10, 20, 45};
    const int out[] = {1, 2, 3, 5, 8, 89, 10946, 1836311903};
    const int N = (int)(sizeof in / sizeof in[0]);
    int passed = 0;
    for (int i = 0; i < N; i++) {
        int got = climb_stairs(in[i]);
        if (got == out[i])
            passed++;
        else
            printf("FAIL: n=%d expected %d got %d\n", in[i], out[i], got);
    }
    printf("Passed %d/%d tests\n", passed, N);
    return 0;
}`,
    tests: 8,
    hints: [
      "To stand on step `n`, your last move came from step `n-1` (a 1-step) or step `n-2` (a 2-step). So `ways(n) = ways(n-1) + ways(n-2)`.",
      "`ways(1) = 1`, `ways(2) = 2`. You never need older values than the last two, so keep two ints `a` and `b` and slide them forward.",
      "A naive recursive version recomputes the same values exponentially many times; `n = 45` would take seconds. The loop is O(n)."
    ],
    solution: String.raw`#include <stdio.h>

int climb_stairs(int n)
{
    if (n <= 2)
        return n;
    int a = 1, b = 2;           /* ways(i-2), ways(i-1) */
    for (int i = 3; i <= n; i++) {
        int c = a + b;
        a = b;
        b = c;
    }
    return b;
}

int main(void)
{
    const int in[]  = {1, 2, 3, 4, 5, 10, 20, 45};
    const int out[] = {1, 2, 3, 5, 8, 89, 10946, 1836311903};
    const int N = (int)(sizeof in / sizeof in[0]);
    int passed = 0;
    for (int i = 0; i < N; i++) {
        int got = climb_stairs(in[i]);
        if (got == out[i])
            passed++;
        else
            printf("FAIL: n=%d expected %d got %d\n", in[i], out[i], got);
    }
    printf("Passed %d/%d tests\n", passed, N);
    return 0;
}`,
    complexity: "O(n) time, O(1) space",
    explain: "The count follows the Fibonacci recurrence because the last move is either a 1-step or a 2-step, and those two cases never overlap. Sliding two locals forward turns an exponential recursion into a straight loop. Notice the function is pure: same input, same output, no side effects, so it is trivially testable from a table in `main`. A seasoned programmer also checks the range: `ways(45)` is 1836311903, just under `INT_MAX` (2147483647), and `ways(46)` would overflow `int`, which is exactly why the constraint stops at 45."
  },
  { id: "functions-2", title: "Excel sheet column number", difficulty: "Easy",
    statement: "Spreadsheet columns are named `A`, `B`, ..., `Z`, `AA`, `AB`, ..., `AZ`, `BA`, ... Given a column title `s` made of uppercase letters, return its column number. Write `int title_to_number(const char *s)`, and build it from two small pure helpers: `static int letter_value(char c)` (maps `A`..`Z` to 1..26) and `static inline int push_digit(int acc, int d)` (appends one base-26 digit to the running number).",
    examples: [
      { input: "s = \"A\"", output: "1" },
      { input: "s = \"AB\"", output: "28", explain: "1 * 26 + 2" },
      { input: "s = \"ZY\"", output: "701", explain: "26 * 26 + 25" }
    ],
    constraints: ["`1 <= strlen(s) <= 7`", "`s` holds only `A`..`Z`", "The answer fits in an `int` (`\"FXSHRXW\"` is `INT_MAX`)"],
    starter: String.raw`#include <stdio.h>

static int letter_value(char c)
{
    /* TODO: 'A' -> 1, 'B' -> 2, ... 'Z' -> 26 */
    (void)c;
    return 0;
}

static inline int push_digit(int acc, int d)
{
    /* TODO: shift acc one base-26 place left and add d */
    (void)acc;
    return d;
}

int title_to_number(const char *s)
{
    /* TODO: walk the string, combining the two helpers */
    (void)s;
    (void)letter_value;
    (void)push_digit;
    return 0;
}

int main(void)
{
    const char *in[] = {"A", "Z", "AA", "AB", "AZ", "BA", "ZY", "ZZZ", "FXSHRXW"};
    const int out[]  = {1, 26, 27, 28, 52, 53, 701, 18278, 2147483647};
    const int N = (int)(sizeof in / sizeof in[0]);
    int passed = 0;
    for (int i = 0; i < N; i++) {
        int got = title_to_number(in[i]);
        if (got == out[i])
            passed++;
        else
            printf("FAIL: s=%s expected %d got %d\n", in[i], out[i], got);
    }
    printf("Passed %d/%d tests\n", passed, N);
    return 0;
}`,
    tests: 9,
    hints: [
      "Letters are consecutive in ASCII, so `letter_value` is just `c - 'A' + 1`.",
      "Read the title like a decimal number, but in base 26 with digits 1..26: `acc = acc * 26 + d` for each letter from left to right. That is `push_digit`.",
      "`title_to_number` is then a short loop: `int n = 0; for (; *s; s++) n = push_digit(n, letter_value(*s)); return n;`"
    ],
    solution: String.raw`#include <stdio.h>

static int letter_value(char c)
{
    return c - 'A' + 1;
}

static inline int push_digit(int acc, int d)
{
    return acc * 26 + d;
}

int title_to_number(const char *s)
{
    int n = 0;
    for (; *s != '\0'; s++)
        n = push_digit(n, letter_value(*s));
    return n;
}

int main(void)
{
    const char *in[] = {"A", "Z", "AA", "AB", "AZ", "BA", "ZY", "ZZZ", "FXSHRXW"};
    const int out[]  = {1, 26, 27, 28, 52, 53, 701, 18278, 2147483647};
    const int N = (int)(sizeof in / sizeof in[0]);
    int passed = 0;
    for (int i = 0; i < N; i++) {
        int got = title_to_number(in[i]);
        if (got == out[i])
            passed++;
        else
            printf("FAIL: s=%s expected %d got %d\n", in[i], out[i], got);
    }
    printf("Passed %d/%d tests\n", passed, N);
    return 0;
}`,
    complexity: "O(L) time for a title of length L, O(1) space",
    explain: "A column title is a base-26 number whose digits run from 1 to 26 instead of 0 to 25. There is no zero digit, which is why `Z` is 26 and `AA` is 27. Horner's rule reads it left to right: multiply what you have by the base, then add the next digit. Splitting that into `letter_value` and `push_digit` makes each piece a one-line pure function you can check by eye, and `title_to_number` reads like the algorithm. Note that `s` arrives as `const char *` and is advanced as a local copy: moving the pointer inside the function does not move the caller's. A seasoned programmer checks the range: `FXSHRXW` lands exactly on `INT_MAX`, and the value before the last step is far below it, so plain `int` is safe here, while an eighth letter would overflow."
  },
  { id: "functions-3", title: "Maximum subarray", difficulty: "Medium",
    statement: "Given an array `a` of `n` integers, find the contiguous non-empty subarray with the **largest sum** and return that sum. Write `long long max_subarray(const int *a, size_t n)` in O(n) time, using a `static inline` helper `max_ll` for the comparisons. Note how the array arrives: as a `const int *` plus a length.",
    examples: [
      { input: "a = [-2, 1, -3, 4, -1, 2, 1, -5, 4]", output: "6", explain: "[4, -1, 2, 1] sums to 6" },
      { input: "a = [5, 4, -1, 7, 8]", output: "23" },
      { input: "a = [-3, -1, -2]", output: "-1", explain: "All negative: pick the single largest" }
    ],
    constraints: ["`1 <= n <= 10^5`", "`-10^4 <= a[i] <= 10^4`"],
    starter: String.raw`#include <stdio.h>
#include <stddef.h>

static inline long long max_ll(long long x, long long y)
{
    /* TODO: return the larger of x and y */
    (void)y;
    return x;
}

long long max_subarray(const int *a, size_t n)
{
    /* TODO: Kadane's algorithm using max_ll */
    (void)n;
    return max_ll(a[0], a[0]);
}

#define LEN(x) (sizeof (x) / sizeof (x)[0])

int main(void)
{
    static const int t1[] = {-2, 1, -3, 4, -1, 2, 1, -5, 4};
    static const int t2[] = {5, 4, -1, 7, 8};
    static const int t3[] = {-3, -1, -2};
    static const int t4[] = {7};
    static const int t5[] = {-5};
    static const int t6[] = {1, -1, 1, -1, 1};
    static const int t7[] = {-1, 3, -1, 3, -10, 5};
    static const int t8[] = {2, -1, 2, -1, 2};
    struct { const int *a; size_t n; long long want; } tc[] = {
        {t1, LEN(t1), 6}, {t2, LEN(t2), 23}, {t3, LEN(t3), -1}, {t4, LEN(t4), 7},
        {t5, LEN(t5), -5}, {t6, LEN(t6), 1}, {t7, LEN(t7), 5}, {t8, LEN(t8), 4},
    };
    const int N = (int)LEN(tc);
    int passed = 0;
    for (int i = 0; i < N; i++) {
        long long got = max_subarray(tc[i].a, tc[i].n);
        if (got == tc[i].want)
            passed++;
        else
            printf("FAIL: test %d expected %lld got %lld\n", i + 1, tc[i].want, got);
    }
    printf("Passed %d/%d tests\n", passed, N);
    return 0;
}`,
    tests: 8,
    hints: [
      "Walk left to right and keep `cur` = the best sum of a subarray that **ends at** the current element.",
      "At element `x`, either extend the previous run or start fresh: `cur = max_ll(x, cur + x)`. Then `best = max_ll(best, cur)`.",
      "Start both `cur` and `best` at `a[0]`, not at 0, or an all-negative array returns 0, which is not the sum of any non-empty subarray."
    ],
    solution: String.raw`#include <stdio.h>
#include <stddef.h>

static inline long long max_ll(long long x, long long y)
{
    return x > y ? x : y;
}

long long max_subarray(const int *a, size_t n)
{
    long long cur = a[0];
    long long best = a[0];
    for (size_t i = 1; i < n; i++) {
        cur = max_ll(a[i], cur + a[i]);   /* extend or restart */
        best = max_ll(best, cur);
    }
    return best;
}

#define LEN(x) (sizeof (x) / sizeof (x)[0])

int main(void)
{
    static const int t1[] = {-2, 1, -3, 4, -1, 2, 1, -5, 4};
    static const int t2[] = {5, 4, -1, 7, 8};
    static const int t3[] = {-3, -1, -2};
    static const int t4[] = {7};
    static const int t5[] = {-5};
    static const int t6[] = {1, -1, 1, -1, 1};
    static const int t7[] = {-1, 3, -1, 3, -10, 5};
    static const int t8[] = {2, -1, 2, -1, 2};
    struct { const int *a; size_t n; long long want; } tc[] = {
        {t1, LEN(t1), 6}, {t2, LEN(t2), 23}, {t3, LEN(t3), -1}, {t4, LEN(t4), 7},
        {t5, LEN(t5), -5}, {t6, LEN(t6), 1}, {t7, LEN(t7), 5}, {t8, LEN(t8), 4},
    };
    const int N = (int)LEN(tc);
    int passed = 0;
    for (int i = 0; i < N; i++) {
        long long got = max_subarray(tc[i].a, tc[i].n);
        if (got == tc[i].want)
            passed++;
        else
            printf("FAIL: test %d expected %lld got %lld\n", i + 1, tc[i].want, got);
    }
    printf("Passed %d/%d tests\n", passed, N);
    return 0;
}`,
    complexity: "O(n) time, O(1) space",
    explain: "Kadane's algorithm: the best subarray ending at position `i` is either `a[i]` alone or the best one ending at `i-1` extended by `a[i]`; the global answer is the best of those. A run with a negative sum can only hurt what follows, so restarting is right. The helper is `static inline` rather than a `MAX(x, y)` macro, so `cur + a[i]` is evaluated once and its type is checked. A seasoned programmer notices three details: the `const int *` says the function never changes the caller's array, the length travels with the pointer because `sizeof` cannot recover it after decay, and the running sum is `long long` because 10^5 values of 10^4 can reach 10^9, uncomfortably close to `INT_MAX`."
  }
]);
