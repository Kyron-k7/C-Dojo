Dojo.drills("vars", {
  intro: "Types decide whether a correct algorithm passes or fails on the last, biggest test case. Reading a constraint and instantly picking `int`, `long long` or `uint32_t`, writing the safe midpoint, and checking overflow before it happens are the habits that stop \"wrong answer on test 1032\".",
  map: [
    { concept: "Overflow: check against `INT_MAX` before the operation, not after",
      pattern: "Overflow-safe integer math",
      problems: ["7. Reverse Integer", "8. String to Integer (atoi)", "29. Divide Two Integers"],
      move: "Before `x = x * 10 + d;` test `if (x > (INT_MAX - d) / 10)` and bail out." },
    { concept: "The safe midpoint `lo + (hi - lo) / 2`",
      pattern: "Binary search",
      problems: ["704. Binary Search", "69. Sqrt(x)", "278. First Bad Version", "35. Search Insert Position"],
      move: "Write `int mid = lo + (hi - lo) / 2;` every time, so `lo + hi` never exceeds `INT_MAX`." },
    { concept: "A 64-bit accumulator when values reach 2^31 - 1",
      pattern: "Sums and products of large values",
      problems: ["1. Two Sum", "18. 4Sum", "152. Maximum Product Subarray", "69. Sqrt(x)"],
      move: "Cast before the operation: `(long long)a * b` or `long long total += nums[i];`, never `(long long)(a * b)`." },
    { concept: "Integer `/` and `%` by 10 peel off decimal digits",
      pattern: "Digit manipulation",
      problems: ["9. Palindrome Number", "258. Add Digits", "1295. Find Numbers with Even Number of Digits", "202. Happy Number"],
      move: "`while (x != 0) { d = x % 10; x /= 10; }`, remembering that both truncate toward zero for negative `x`." },
    { concept: "Bytes and bits: `sizeof x * CHAR_BIT` is the bit width",
      pattern: "Bit length and masks",
      problems: ["476. Number Complement", "1009. Complement of Base 10 Integer", "190. Reverse Bits"],
      move: "Loop `for (int i = 0; i < (int)(sizeof x * CHAR_BIT); i++)` over a `uint32_t`, or shift right until 0 to find how many bits a value needs." }
  ],
  drills: [
    { id: "vars-d1",
      title: "Count decimal digits and binary bits",
      minutes: 4,
      prompt: "Write `int count_digits(int x)` that returns how many decimal digits `x` has (0 has 1 digit, the sign is not a digit) using only `/ 10` and no negation, so it works for `INT_MIN`. Then write `int bit_length(uint32_t x)` that returns how many bits are needed to write `x` in binary (0 needs 0) using `>>= 1`. Same loop, base 10 vs base 2. They feed LeetCode 1295. Find Numbers with Even Number of Digits, 9. Palindrome Number and 476. Number Complement. In `main`, check digits of 0, 7, -7, 12345, `INT_MAX` and `INT_MIN`, and bit lengths of 0, 1, 5, 255, 256 and `UINT32_MAX` (which must equal `sizeof(uint32_t) * CHAR_BIT`). Print `OK`.",
      solution: String.raw`#include <stdio.h>
#include <stdint.h>
#include <limits.h>

int count_digits(int x)
{
    int d = 1;
    while (x / 10 != 0) {       /* truncates toward zero, also for x < 0 */
        x /= 10;
        d++;
    }
    return d;
}

int bit_length(uint32_t x)
{
    int b = 0;
    while (x != 0) {
        x >>= 1;
        b++;
    }
    return b;
}

int main(void)
{
    int ok = count_digits(0) == 1 && count_digits(7) == 1
          && count_digits(-7) == 1 && count_digits(12345) == 5
          && count_digits(INT_MAX) == 10 && count_digits(INT_MIN) == 10
          && bit_length(0) == 0 && bit_length(1) == 1
          && bit_length(5) == 3 && bit_length(255) == 8
          && bit_length(256) == 9
          && bit_length(UINT32_MAX) == (int)(sizeof(uint32_t) * CHAR_BIT);
    if (ok)
        printf("OK\n");
    return ok ? 0 : 1;
}`,
      tip: "The tempting `if (x < 0) x = -x;` is undefined for `INT_MIN`, because +2147483648 does not fit in 32 bits. Dividing a negative number toward zero avoids the negation entirely. For 476, the mask of `bit_length(x)` ones is `(1u << len) - 1u`, with len 32 handled separately." },
    { id: "vars-d2",
      title: "Overflow-safe add and digit append",
      minutes: 6,
      prompt: "Write `bool add_ok(int a, int b, int *out)` that stores `a + b` in `*out` and returns true, or returns false without adding if the sum would overflow. Check against `INT_MAX - b` or `INT_MIN - b` first. Then write `bool push_digit(int x, int d, int *out)` for `x >= 0` and `d` in 0..9 that computes `x * 10 + d` only if it fits in an `int`: this is the inner step of LeetCode 8. String to Integer (atoi) and 7. Reverse Integer. In `main`, check `add_ok(INT_MAX, 1)` and `add_ok(INT_MIN, -1)` fail, `add_ok(INT_MAX, INT_MIN)` gives -1 and `add_ok(2, 3)` gives 5; check `push_digit(214748364, 7)` gives `INT_MAX`, while `(214748364, 8)` and `(214748365, 0)` fail. Print `OK`.",
      solution: String.raw`#include <stdio.h>
#include <stdbool.h>
#include <limits.h>

bool add_ok(int a, int b, int *out)
{
    if ((b > 0 && a > INT_MAX - b) || (b < 0 && a < INT_MIN - b))
        return false;            /* would overflow: never compute it */
    *out = a + b;
    return true;
}

bool push_digit(int x, int d, int *out)
{
    if (x > (INT_MAX - d) / 10)
        return false;            /* x * 10 + d would pass INT_MAX */
    *out = x * 10 + d;
    return true;
}

int main(void)
{
    int r = 0;
    int ok = !add_ok(INT_MAX, 1, &r)
          && !add_ok(INT_MIN, -1, &r)
          && add_ok(INT_MAX, INT_MIN, &r) && r == -1
          && add_ok(2, 3, &r) && r == 5
          && push_digit(214748364, 7, &r) && r == INT_MAX
          && !push_digit(214748364, 8, &r)
          && !push_digit(214748365, 0, &r)
          && push_digit(0, 5, &r) && r == 5;
    if (ok)
        printf("OK\n");
    return ok ? 0 : 1;
}`,
      tip: "`INT_MAX - b` cannot overflow when `b > 0`, and `INT_MIN - b` cannot when `b < 0`: that is why the check splits on the sign of `b`. The broken version `if (a + b < a)` already did the undefined add, and the optimiser is allowed to delete the test." },
    { id: "vars-d3",
      title: "Integer square root with a safe midpoint",
      minutes: 7,
      prompt: "Write `int my_sqrt(int x)` for `x >= 0` that returns the floor of the square root using binary search on `[0, x]` (LeetCode 69. Sqrt(x)). Use `mid = lo + (hi - lo) / 2` and compare `(long long)mid * mid <= x` so the square cannot overflow. In `main`, check 0 gives 0, 1 gives 1, 4 gives 2, 8 gives 2, 2147395599 gives 46339 and `INT_MAX` gives 46340. Print `OK`.",
      solution: String.raw`#include <stdio.h>
#include <limits.h>

int my_sqrt(int x)
{
    int lo = 0, hi = x, ans = 0;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;          /* lo + hi could pass INT_MAX */
        if ((long long)mid * mid <= x) {       /* 64-bit product */
            ans = mid;
            lo = mid + 1;
        } else {
            hi = mid - 1;
        }
    }
    return ans;
}

int main(void)
{
    int ok = my_sqrt(0) == 0
          && my_sqrt(1) == 1
          && my_sqrt(4) == 2
          && my_sqrt(8) == 2
          && my_sqrt(2147395599) == 46339
          && my_sqrt(INT_MAX) == 46340;
    if (ok)
        printf("OK\n");
    return ok ? 0 : 1;
}`,
      tip: "Both overflow habits from the lesson meet here: with `x = INT_MAX`, `(lo + hi) / 2` overflows on the first step and `mid * mid` in `int` overflows soon after. The cast must be on an operand, `(long long)mid * mid`; `(long long)(mid * mid)` casts the already-broken result. Same code solves 367. Valid Perfect Square." }
  ]
});
