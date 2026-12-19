Dojo.problems("vars", [
  { id: "vars-1", title: "Number of 1 Bits", difficulty: "Easy",
    statement: "Given an unsigned 32-bit integer `n`, return the number of bits set to 1 in its binary representation (its **Hamming weight**). The input is a `uint32_t`, so values up to `4294967295` are allowed and there is no sign bit to worry about.",
    examples: [
      { input: "n = 11", output: "3", explain: "11 is 1011 in binary." },
      { input: "n = 128", output: "1", explain: "128 is 10000000 in binary." },
      { input: "n = 4294967295", output: "32", explain: "All 32 bits are set." }
    ],
    constraints: ["`0 <= n <= 2^32 - 1`", "`n` has type `uint32_t`"],
    starter: String.raw`#include <stdio.h>
#include <stdint.h>
#include <inttypes.h>

int hamming_weight(uint32_t n)
{
    /* TODO: count the 1 bits in n */
    (void)n;
    return -1;
}

int main(void)
{
    uint32_t in[]   = { 0, 1, 11, 128, 255, 0x80000000u, 0xAAAAAAAAu, 0xFFFFFFFFu };
    int      want[] = { 0, 1, 3,  1,   8,   1,           16,          32 };
    int n = (int)(sizeof in / sizeof in[0]);
    int pass = 0;

    for (int i = 0; i < n; i++) {
        int got = hamming_weight(in[i]);
        if (got == want[i])
            pass++;
        else
            printf("FAIL n=%" PRIu32 ": got %d, want %d\n", in[i], got, want[i]);
    }
    printf("Passed %d/%d tests\n", pass, n);
    return 0;
}`,
    tests: 8,
    hints: [
      "Look at the lowest bit with `n & 1u`, then shift `n` right by one. Stop when `n` is 0.",
      "Because `n` is unsigned, `n >> 1` always shifts in a 0, so the loop is guaranteed to end. With a negative signed value, right shift is implementation-defined.",
      "Faster trick: `n &= n - 1` clears the lowest set bit. Count how many times you can do it before `n` becomes 0."
    ],
    solution: String.raw`#include <stdio.h>
#include <stdint.h>
#include <inttypes.h>

int hamming_weight(uint32_t n)
{
    int count = 0;
    while (n != 0) {
        n &= n - 1;     /* clear the lowest set bit */
        count++;
    }
    return count;
}

int main(void)
{
    uint32_t in[]   = { 0, 1, 11, 128, 255, 0x80000000u, 0xAAAAAAAAu, 0xFFFFFFFFu };
    int      want[] = { 0, 1, 3,  1,   8,   1,           16,          32 };
    int n = (int)(sizeof in / sizeof in[0]);
    int pass = 0;

    for (int i = 0; i < n; i++) {
        int got = hamming_weight(in[i]);
        if (got == want[i])
            pass++;
        else
            printf("FAIL n=%" PRIu32 ": got %d, want %d\n", in[i], got, want[i]);
    }
    printf("Passed %d/%d tests\n", pass, n);
    return 0;
}`,
    complexity: "O(k) time where k is the number of set bits (at most 32), O(1) space",
    explain: "`n - 1` flips the lowest set bit to 0 and every bit below it to 1, so `n & (n - 1)` removes exactly one set bit per iteration. The loop runs once per 1 bit instead of once per bit position. The type is the whole point: on a `uint32_t`, `0 - 1` wraps to all ones (well defined) and shifts never drag in a sign bit, so the loop always terminates. A seasoned programmer also notices the literal suffixes in the tests (`0x80000000u`) and the `PRIu32` in the printf: on ARM `uint32_t` is `unsigned long`, so `%u` would be the wrong specifier there. In production you would call `__builtin_popcount`, which compiles to one instruction on many CPUs." },

  { id: "vars-2", title: "Add Digits", difficulty: "Easy",
    statement: "Given a non-negative integer `num` (a `uint32_t`), repeatedly add all its decimal digits until the result has only one digit, and return it. Try to solve it first with a loop using `/` and `%`, then find the **O(1)** formula.",
    examples: [
      { input: "num = 38", output: "2", explain: "3 + 8 = 11, then 1 + 1 = 2." },
      { input: "num = 0", output: "0" },
      { input: "num = 4294967295", output: "3", explain: "digit sum 57, then 12, then 3." }
    ],
    constraints: ["`0 <= num <= 2^32 - 1`"],
    starter: String.raw`#include <stdio.h>
#include <stdint.h>
#include <inttypes.h>

uint32_t add_digits(uint32_t num)
{
    /* TODO: reduce num to a single digit */
    (void)num;
    return 100;
}

int main(void)
{
    uint32_t in[]   = { 0, 5, 9, 10, 18, 38, 199, 999999999u, 4294967295u };
    uint32_t want[] = { 0, 5, 9, 1,  9,  2,  1,   9,          3 };
    int n = (int)(sizeof in / sizeof in[0]);
    int pass = 0;

    for (int i = 0; i < n; i++) {
        uint32_t got = add_digits(in[i]);
        if (got == want[i])
            pass++;
        else
            printf("FAIL num=%" PRIu32 ": got %" PRIu32 ", want %" PRIu32 "\n",
                   in[i], got, want[i]);
    }
    printf("Passed %d/%d tests\n", pass, n);
    return 0;
}`,
    tests: 9,
    hints: [
      "`num % 10` is the last digit and `num / 10` drops it. Sum the digits in an inner loop, and repeat while the sum is 10 or more.",
      "Every power of 10 leaves remainder 1 when divided by 9, so a number and its digit sum have the same remainder mod 9.",
      "So the answer is 0 for 0, and otherwise `1 + (num - 1) % 9`. Watch out: `num - 1` on 0 would wrap to 4294967295, which is why 0 is handled first."
    ],
    solution: String.raw`#include <stdio.h>
#include <stdint.h>
#include <inttypes.h>

uint32_t add_digits(uint32_t num)
{
    if (num == 0)
        return 0;               /* num - 1 would wrap */
    return 1 + (num - 1) % 9;
}

int main(void)
{
    uint32_t in[]   = { 0, 5, 9, 10, 18, 38, 199, 999999999u, 4294967295u };
    uint32_t want[] = { 0, 5, 9, 1,  9,  2,  1,   9,          3 };
    int n = (int)(sizeof in / sizeof in[0]);
    int pass = 0;

    for (int i = 0; i < n; i++) {
        uint32_t got = add_digits(in[i]);
        if (got == want[i])
            pass++;
        else
            printf("FAIL num=%" PRIu32 ": got %" PRIu32 ", want %" PRIu32 "\n",
                   in[i], got, want[i]);
    }
    printf("Passed %d/%d tests\n", pass, n);
    return 0;
}`,
    complexity: "O(1) time, O(1) space (the loop version is O(log n))",
    explain: "Since 10 leaves remainder 1 mod 9, so does every power of 10, so `num` and its digit sum are congruent mod 9. Repeating the digit sum keeps that remainder until one digit is left, which is the \"digital root\": 9 when the remainder is 0, else the remainder. `1 + (num - 1) % 9` produces exactly that range 1..9 for positive `num`. The seasoned detail is the `num == 0` guard: on an unsigned type `0 - 1` silently wraps to 4294967295 and would return 1 + (4294967294 % 9) = 4 instead of 0. The loop version is also correct and teaches `% 10` / `/ 10` digit extraction; on unsigned values there are no negative remainders to think about." },

  { id: "vars-3", title: "Reverse Integer", difficulty: "Medium",
    statement: "Given a signed 32-bit integer `x`, return `x` with its decimal digits reversed. If reversing makes the value go outside the range `[INT32_MIN, INT32_MAX]`, return `0`. **You may not use a 64-bit type** for the result: detect the overflow before it happens, because signed overflow is undefined behaviour.",
    examples: [
      { input: "x = 123", output: "321" },
      { input: "x = -120", output: "-21", explain: "Trailing zeros become leading zeros and disappear." },
      { input: "x = 1534236469", output: "0", explain: "9646324351 does not fit in 32 bits." }
    ],
    constraints: ["`-2^31 <= x <= 2^31 - 1`", "No `int64_t` / `long long` in the solution"],
    starter: String.raw`#include <stdio.h>
#include <stdint.h>
#include <inttypes.h>

int32_t reverse_int(int32_t x)
{
    /* TODO: reverse the digits, return 0 on overflow */
    (void)x;
    return -1;
}

int main(void)
{
    int32_t in[]   = { 123, -123, 120, 0, 7, 1534236469, INT32_MAX, INT32_MIN,
                       1463847412, -2147483412 };
    int32_t want[] = { 321, -321, 21,  0, 7, 0,          0,         0,
                       2147483641, -2143847412 };
    int n = (int)(sizeof in / sizeof in[0]);
    int pass = 0;

    for (int i = 0; i < n; i++) {
        int32_t got = reverse_int(in[i]);
        if (got == want[i])
            pass++;
        else
            printf("FAIL x=%" PRId32 ": got %" PRId32 ", want %" PRId32 "\n",
                   in[i], got, want[i]);
    }
    printf("Passed %d/%d tests\n", pass, n);
    return 0;
}`,
    tests: 10,
    hints: [
      "Pop the last digit with `d = x % 10; x /= 10;` and push it with `r = r * 10 + d;`. For negative `x`, `%` gives a negative digit, so the same code works for both signs.",
      "Before `r * 10 + d`, ask: is `r > INT32_MAX / 10`? Then the multiply overflows. If `r == INT32_MAX / 10`, it overflows only when `d > 7` (the last digit of 2147483647).",
      "The negative side is symmetric: `r < INT32_MIN / 10`, or `r == INT32_MIN / 10` and `d < -8`. Do not take `-x` at the start: `-INT32_MIN` itself overflows."
    ],
    solution: String.raw`#include <stdio.h>
#include <stdint.h>
#include <inttypes.h>

int32_t reverse_int(int32_t x)
{
    int32_t r = 0;
    while (x != 0) {
        int32_t d = x % 10;     /* same sign as x */
        x /= 10;
        if (r > INT32_MAX / 10 || (r == INT32_MAX / 10 && d > 7))
            return 0;
        if (r < INT32_MIN / 10 || (r == INT32_MIN / 10 && d < -8))
            return 0;
        r = r * 10 + d;
    }
    return r;
}

int main(void)
{
    int32_t in[]   = { 123, -123, 120, 0, 7, 1534236469, INT32_MAX, INT32_MIN,
                       1463847412, -2147483412 };
    int32_t want[] = { 321, -321, 21,  0, 7, 0,          0,         0,
                       2147483641, -2143847412 };
    int n = (int)(sizeof in / sizeof in[0]);
    int pass = 0;

    for (int i = 0; i < n; i++) {
        int32_t got = reverse_int(in[i]);
        if (got == want[i])
            pass++;
        else
            printf("FAIL x=%" PRId32 ": got %" PRId32 ", want %" PRId32 "\n",
                   in[i], got, want[i]);
    }
    printf("Passed %d/%d tests\n", pass, n);
    return 0;
}`,
    complexity: "O(log10 |x|) time (at most 10 iterations), O(1) space",
    explain: "The algorithm is pop-and-push with `% 10` and `/ 10`, but the real lesson is overflow. Signed overflow is undefined, so \"compute it, then see if it looks wrong\" is not allowed: the compiler may assume it never happens. Instead we compare `r` against `INT32_MAX / 10` (214748364) before multiplying. Because C99 division truncates toward zero, `x % 10` is negative for negative `x`, and the same loop builds a negative result without ever negating `x`, which matters because `-INT32_MIN` does not exist. The test list is chosen like a pro would: 0, a single digit, trailing zeros, both limits, and values that land exactly next to the limit (2147483641 fits, 9646324351 does not)." }
]);
