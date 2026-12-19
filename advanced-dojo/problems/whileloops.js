Dojo.problems("whileloops", [
  { id: "whileloops-1", title: "Palindrome number", difficulty: "Easy",
    statement: "Given an integer `x`, return `true` if its decimal digits read the same forwards and backwards. **Do not convert it to a string**, and do not build a value that could overflow `int`.",
    examples: [
      { input: "x = 121", output: "true" },
      { input: "x = -121", output: "false", explain: "Read backwards it is `121-`." },
      { input: "x = 10", output: "false", explain: "Read backwards it is `01`." }
    ],
    constraints: ["`-2^31 <= x <= 2^31 - 1`"],
    starter: String.raw`#include <stdio.h>
#include <stdbool.h>
#include <limits.h>

bool is_palindrome_number(int x)
{
    /* TODO: reverse only the lower half of the digits */
    (void)x;
    return false;
}

int main(void)
{
    struct { int x; bool want; } cases[] = {
        { 121, true }, { -121, false }, { 10, false }, { 0, true },
        { 7, true }, { 1221, true }, { 12321, true }, { 123, false },
        { INT_MAX, false }, { 1000021, false }, { 1000000001, true },
    };
    int n = (int)(sizeof cases / sizeof cases[0]);
    int passed = 0;
    for (int i = 0; i < n; i++) {
        bool got = is_palindrome_number(cases[i].x);
        if (got == cases[i].want)
            passed++;
        else
            printf("FAIL: %d -> %s\n", cases[i].x, got ? "true" : "false");
    }
    printf("Passed %d/%d tests\n", passed, n);
    return 0;
}`,
    tests: 11,
    hints: [
      "Negative numbers are never palindromes. Neither is a number ending in 0, except 0 itself (it would need a leading 0).",
      "Peel digits off the end with `x % 10` and `x /= 10`, and push them onto `rev = rev * 10 + digit`. Keep going `while (x > rev)`: when that stops, you have processed half the digits.",
      "Then it is a palindrome if `x == rev` (even digit count) or `x == rev / 10` (odd count: the middle digit ended up in `rev`)."
    ],
    solution: String.raw`#include <stdio.h>
#include <stdbool.h>
#include <limits.h>

bool is_palindrome_number(int x)
{
    if (x < 0 || (x % 10 == 0 && x != 0))
        return false;

    int rev = 0;
    while (x > rev) {                 /* stop at the middle */
        rev = rev * 10 + x % 10;
        x /= 10;
    }
    return x == rev || x == rev / 10;
}

int main(void)
{
    struct { int x; bool want; } cases[] = {
        { 121, true }, { -121, false }, { 10, false }, { 0, true },
        { 7, true }, { 1221, true }, { 12321, true }, { 123, false },
        { INT_MAX, false }, { 1000021, false }, { 1000000001, true },
    };
    int n = (int)(sizeof cases / sizeof cases[0]);
    int passed = 0;
    for (int i = 0; i < n; i++) {
        bool got = is_palindrome_number(cases[i].x);
        if (got == cases[i].want)
            passed++;
        else
            printf("FAIL: %d -> %s\n", cases[i].x, got ? "true" : "false");
    }
    printf("Passed %d/%d tests\n", passed, n);
    return 0;
}`,
    complexity: "O(log10 x) time, O(1) space",
    explain: "A `while` fits because the number of digits is not known up front: the loop runs until the condition `x > rev` turns false, which happens exactly at the middle of the digits. Reversing the whole number would be simpler to write, but the reverse of a large `int` such as 2147483647 (7463847412) does not fit in an `int`, and signed overflow is undefined. Reversing only half keeps `rev` no bigger than `x`, so it can never overflow. The early exit for trailing zeros matters for correctness, not just speed: for `10`, the loop would end with `x == 0` and `rev == 1`, and `x == rev / 10` would wrongly say true, because the trailing 0 has nowhere to match. The two-way final test handles odd and even digit counts without a branch on length." },

  { id: "whileloops-2", title: "Happy number", difficulty: "Easy",
    statement: "Start with a positive integer `n` and repeatedly replace it with the **sum of the squares of its digits**. If this process reaches 1, `n` is happy; otherwise it loops forever in a cycle that does not include 1. Return `true` if `n` is happy. Use O(1) extra memory: no table of seen values.",
    examples: [
      { input: "n = 19", output: "true", explain: "1 + 81 = 82, 64 + 4 = 68, 36 + 64 = 100, 1 + 0 + 0 = 1" },
      { input: "n = 2", output: "false", explain: "2 -> 4 -> 16 -> 37 -> 58 -> 89 -> 145 -> 42 -> 20 -> 4 -> ... a cycle without 1." }
    ],
    constraints: ["`1 <= n <= 2^31 - 1`"],
    starter: String.raw`#include <stdio.h>
#include <stdbool.h>
#include <limits.h>

bool is_happy(int n)
{
    /* TODO: digit-square step in a while loop, then detect a cycle
             with a slow and a fast runner */
    (void)n;
    return false;
}

int main(void)
{
    struct { int n; bool want; } cases[] = {
        { 19, true }, { 2, false }, { 1, true }, { 7, true },
        { 4, false }, { 100, true }, { 1111111, true }, { 116, false },
        { INT_MAX, false }, { 999999999, false },
    };
    int total = (int)(sizeof cases / sizeof cases[0]);
    int passed = 0;
    for (int i = 0; i < total; i++) {
        bool got = is_happy(cases[i].n);
        if (got == cases[i].want)
            passed++;
        else
            printf("FAIL: %d -> %s\n", cases[i].n, got ? "true" : "false");
    }
    printf("Passed %d/%d tests\n", passed, total);
    return 0;
}`,
    tests: 10,
    hints: [
      "Write `static int next(int n)`: `int s = 0; while (n > 0) { int d = n % 10; s += d * d; n /= 10; } return s;`. The biggest possible sum for an `int` is 10 * 81 = 810, so nothing overflows.",
      "The sequence either reaches 1 (and stays there: next(1) == 1) or enters a cycle. That is the same shape as a linked list that may loop.",
      "Floyd's cycle detection: `slow = n; fast = next(n);` then `while (fast != 1 && slow != fast) { slow = next(slow); fast = next(next(fast)); }`. Return `fast == 1`."
    ],
    solution: String.raw`#include <stdio.h>
#include <stdbool.h>
#include <limits.h>

static int next(int n)
{
    int s = 0;
    while (n > 0) {
        int d = n % 10;
        s += d * d;
        n /= 10;
    }
    return s;
}

bool is_happy(int n)
{
    int slow = n;
    int fast = next(n);
    while (fast != 1 && slow != fast) {
        slow = next(slow);            /* one step  */
        fast = next(next(fast));      /* two steps */
    }
    return fast == 1;
}

int main(void)
{
    struct { int n; bool want; } cases[] = {
        { 19, true }, { 2, false }, { 1, true }, { 7, true },
        { 4, false }, { 100, true }, { 1111111, true }, { 116, false },
        { INT_MAX, false }, { 999999999, false },
    };
    int total = (int)(sizeof cases / sizeof cases[0]);
    int passed = 0;
    for (int i = 0; i < total; i++) {
        bool got = is_happy(cases[i].n);
        if (got == cases[i].want)
            passed++;
        else
            printf("FAIL: %d -> %s\n", cases[i].n, got ? "true" : "false");
    }
    printf("Passed %d/%d tests\n", passed, total);
    return 0;
}`,
    complexity: "O(log n) time per step, a bounded number of steps; O(1) space",
    explain: "Two `while` loops with different stop conditions. The inner one in `next` runs until the digits are used up (`n > 0`), the digit-peeling idiom. The outer one cannot simply run `while (n != 1)`, because unhappy numbers never reach 1 and the loop would never end: exactly the \"name what makes the condition false\" check from the lesson. Floyd's trick gives it a guaranteed exit: the fast runner moves two steps for each one of the slow runner, so inside a cycle it must eventually land on the slow one. If 1 is reached first, `fast` sticks there because `next(1) == 1`. A seasoned programmer also checks the numbers: after one step every value is at most 810, so the cycle is small and no `int` ever overflows, even for `INT_MAX`." },

  { id: "whileloops-3", title: "Integer square root", difficulty: "Medium",
    statement: "Given a non-negative integer `x`, return the **floor of its square root**: the largest `r` with `r * r <= x`. Do not use `sqrt`, floating point or `long long`. Use binary search with a `while (lo <= hi)` loop, in O(log x) steps.",
    examples: [
      { input: "x = 8", output: "2", explain: "The square root is 2.828..., rounded down to 2." },
      { input: "x = 16", output: "4" },
      { input: "x = 2147483647", output: "46340" }
    ],
    constraints: ["`0 <= x <= 2^31 - 1`"],
    starter: String.raw`#include <stdio.h>
#include <limits.h>

int my_sqrt(int x)
{
    /* TODO: binary search for the largest r with r * r <= x,
             without ever computing an r * r that overflows */
    (void)x;
    return 0;
}

int main(void)
{
    struct { int x; int want; } cases[] = {
        { 0, 0 }, { 1, 1 }, { 4, 2 }, { 8, 2 }, { 15, 3 }, { 16, 4 },
        { 99, 9 }, { 2147395599, 46339 }, { 2147395600, 46340 }, { INT_MAX, 46340 },
    };
    int total = (int)(sizeof cases / sizeof cases[0]);
    int passed = 0;
    for (int i = 0; i < total; i++) {
        int got = my_sqrt(cases[i].x);
        if (got == cases[i].want)
            passed++;
        else
            printf("FAIL: x=%d -> %d, expected %d\n", cases[i].x, got, cases[i].want);
    }
    printf("Passed %d/%d tests\n", passed, total);
    return 0;
}`,
    tests: 10,
    hints: [
      "Answer for 0 and 1 is `x` itself. Otherwise search `lo = 1`, `hi = x / 2` (for x >= 2 the root is at most x / 2). Keep `ans` = the best value found so far.",
      "Take `mid = lo + (hi - lo) / 2`: `(lo + hi) / 2` can overflow when both are large.",
      "Test `mid <= x / mid` instead of `mid * mid <= x`; it means the same for positive integers and never overflows. If true, `ans = mid; lo = mid + 1;` else `hi = mid - 1;`. The loop ends when `lo > hi`."
    ],
    solution: String.raw`#include <stdio.h>
#include <limits.h>

int my_sqrt(int x)
{
    if (x < 2)
        return x;

    int lo = 1, hi = x / 2, ans = 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;   /* no lo + hi overflow */
        if (mid <= x / mid) {           /* mid * mid <= x, overflow-free */
            ans = mid;
            lo = mid + 1;               /* maybe something larger works */
        } else {
            hi = mid - 1;
        }
    }
    return ans;
}

int main(void)
{
    struct { int x; int want; } cases[] = {
        { 0, 0 }, { 1, 1 }, { 4, 2 }, { 8, 2 }, { 15, 3 }, { 16, 4 },
        { 99, 9 }, { 2147395599, 46339 }, { 2147395600, 46340 }, { INT_MAX, 46340 },
    };
    int total = (int)(sizeof cases / sizeof cases[0]);
    int passed = 0;
    for (int i = 0; i < total; i++) {
        int got = my_sqrt(cases[i].x);
        if (got == cases[i].want)
            passed++;
        else
            printf("FAIL: x=%d -> %d, expected %d\n", cases[i].x, got, cases[i].want);
    }
    printf("Passed %d/%d tests\n", passed, total);
    return 0;
}`,
    complexity: "O(log x) time, O(1) space",
    explain: "Binary search is a `while` loop whose condition is \"the range `[lo, hi]` is not empty\". Every pass halves the range, so at most about 31 passes for any `int`. The invariant: `ans` always satisfies `ans * ans <= x`, and every value above `hi` is too big. When the range empties, `ans` is the largest good value. Three overflow traps make this a Medium. `(lo + hi) / 2` overflows for large values, so use `lo + (hi - lo) / 2`. `mid * mid` overflows for any `mid` above 46340, so compare `mid <= x / mid` (integer division rounds down, which keeps the test exact). And `mid` is never 0 because `lo` starts at 1, so the division is safe. The test `2147395600` is 46340 squared, the largest perfect square that fits in an `int`, right at the edge." }
]);
