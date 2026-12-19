Dojo.drills("bitmasks", {
  intro: "LeetCode has a whole Bit Manipulation tag, and most of it comes down to a handful of one-liners: `x & (x - 1)`, XOR cancelling, `(x >> i) & 1u`, and an integer used as a set. You already write these for registers; the drills make them reflexes for puzzles too.",
  map: [
    { concept: "`x & (x - 1)` clears the lowest set bit",
      pattern: "Bit tricks",
      problems: ["191. Number of 1 Bits", "231. Power of Two", "338. Counting Bits"],
      move: "`while (x) { x &= x - 1u; count++; }` loops once per 1 bit, and `x && !(x & (x - 1u))` tests for a power of two." },
    { concept: "XOR toggles: `a ^ a == 0` and `a ^ 0 == a`",
      pattern: "XOR cancellation",
      problems: ["136. Single Number", "268. Missing Number", "389. Find the Difference"],
      move: "XOR everything together; every value that appears twice cancels and the odd one out is left." },
    { concept: "Testing one bit with `(x >> i) & 1u` or `x & (1u << i)`",
      pattern: "Bitmask as a set (subset enumeration)",
      problems: ["78. Subsets", "1863. Sum of All Subset XOR Totals", "1286. Iterator for Combination"],
      move: "`for (unsigned m = 0; m < (1u << n); m++)` visits every subset; element `i` is in it when `m & (1u << i)`." },
    { concept: "Building a mask of present items with `|=`",
      pattern: "Letter sets",
      problems: ["318. Maximum Product of Word Lengths", "1684. Count the Number of Consistent Strings", "1832. Check if the Sentence Is Pangram"],
      move: "`mask |= 1u << (c - 'a');` for each letter; two words share no letter when `(m1 & m2) == 0`." },
    { concept: "Comparing bits with XOR, then counting",
      pattern: "Bit difference",
      problems: ["461. Hamming Distance", "693. Binary Number with Alternating Bits", "476. Number Complement"],
      move: "`a ^ b` has a 1 exactly where `a` and `b` differ; count those bits or check their pattern." }
  ],
  drills: [
    { id: "bitmasks-d1",
      title: "Power of two and Kernighan's bit count",
      minutes: 3,
      prompt: "Write `bool is_pow2(uint32_t x)` (LeetCode 231. Power of Two) and `int count_bits(uint32_t x)` that loops once per set bit using `x &= x - 1u` (LeetCode 191. Number of 1 Bits). In `main`, check `is_pow2` for 0 (false), 1, 64, 0x80000000 (true) and 6, 0xFFFFFFFF (false), and `count_bits` for 0, 7, 0x80000000 and 0xFFFFFFFF. Print `OK`.",
      solution: String.raw`#include <stdio.h>
#include <stdbool.h>
#include <stdint.h>

bool is_pow2(uint32_t x)
{
    return x != 0 && (x & (x - 1u)) == 0;   /* exactly one bit set */
}

int count_bits(uint32_t x)
{
    int c = 0;
    while (x != 0) {
        x &= x - 1u;            /* drop the lowest 1 bit */
        c++;
    }
    return c;
}

int main(void)
{
    int ok = !is_pow2(0) && is_pow2(1) && is_pow2(64) && is_pow2(0x80000000u)
          && !is_pow2(6) && !is_pow2(0xFFFFFFFFu)
          && count_bits(0) == 0 && count_bits(7) == 3
          && count_bits(0x80000000u) == 1 && count_bits(0xFFFFFFFFu) == 32;
    if (ok)
        printf("OK\n");
    return ok ? 0 : 1;
}`,
      tip: "Note the parentheses in `(x & (x - 1u)) == 0`: without them `==` binds first and you test `x & ((x - 1) == 0)`. And `x != 0` must come first, because 0 also has no bits in common with 0 - 1." },
    { id: "bitmasks-d2",
      title: "XOR cancellation: single and missing number",
      minutes: 4,
      prompt: "Write `int single_number(const int *a, int n)` that returns the one value appearing once when every other value appears twice (LeetCode 136. Single Number), and `int missing_number(const int *a, int n)` that returns the one value missing from `0..n` given `n` distinct values (LeetCode 268. Missing Number). Use XOR only: no sorting, no extra arrays. In `main`, check `{4,1,2,1,2}` gives 4, `{-3,7,-3}` gives 7, `{3,0,1}` is missing 2, `{0,1}` is missing 2 and `{9,6,4,2,3,5,7,0,1}` is missing 8. Print `OK`.",
      solution: String.raw`#include <stdio.h>

int single_number(const int *a, int n)
{
    int x = 0;
    for (int i = 0; i < n; i++)
        x ^= a[i];               /* pairs cancel to 0 */
    return x;
}

int missing_number(const int *a, int n)
{
    int x = n;                   /* the index loop only covers 0..n-1 */
    for (int i = 0; i < n; i++)
        x ^= i ^ a[i];
    return x;
}

int main(void)
{
    const int a[] = { 4, 1, 2, 1, 2 };
    const int b[] = { -3, 7, -3 };
    const int c[] = { 3, 0, 1 };
    const int d[] = { 0, 1 };
    const int e[] = { 9, 6, 4, 2, 3, 5, 7, 0, 1 };
    int ok = single_number(a, 5) == 4
          && single_number(b, 3) == 7
          && missing_number(c, 3) == 2
          && missing_number(d, 2) == 2
          && missing_number(e, 9) == 8;
    if (ok)
        printf("OK\n");
    return ok ? 0 : 1;
}`,
      tip: "The trick for 268 is to XOR the indexes and the values together, so each present number cancels its own index. Starting `x` at `n` is the easy-to-forget part. Unlike `sum(0..n) - sum(a)`, XOR cannot overflow." },
    { id: "bitmasks-d3",
      title: "Enumerate subsets with a mask",
      minutes: 7,
      prompt: "Write `int count_subsets_with_sum(const int *a, int n, int target)` for `n <= 20` that tries every subset by looping `unsigned mask` from 0 to `(1u << n) - 1`, adds `a[i]` when `mask & (1u << i)`, and counts subsets whose sum equals `target`. This is the enumeration behind LeetCode 78. Subsets and 1863. Sum of All Subset XOR Totals. In `main`, check on `{1,2,3,4,5}` that target 5 gives 3, target 0 gives 1 (the empty set) and target 15 gives 1, and on `{2,2,2}` that target 4 gives 3. Print `OK`.",
      solution: String.raw`#include <stdio.h>

int count_subsets_with_sum(const int *a, int n, int target)
{
    int count = 0;
    for (unsigned mask = 0; mask < (1u << n); mask++) {
        int sum = 0;
        for (int i = 0; i < n; i++)
            if (mask & (1u << i))   /* is element i in this subset? */
                sum += a[i];
        if (sum == target)
            count++;
    }
    return count;
}

int main(void)
{
    const int a[] = { 1, 2, 3, 4, 5 };
    const int b[] = { 2, 2, 2 };
    int ok = count_subsets_with_sum(a, 5, 5) == 3    /* {5} {1,4} {2,3} */
          && count_subsets_with_sum(a, 5, 0) == 1    /* {} */
          && count_subsets_with_sum(a, 5, 15) == 1
          && count_subsets_with_sum(b, 3, 4) == 3;
    if (ok)
        printf("OK\n");
    return ok ? 0 : 1;
}`,
      tip: "Write `1u << n`, not `1 << n`: with `n` near 31 the signed shift is undefined. Recognise the constraint: \"n <= 15\" or \"n <= 20\" in a problem statement is a hint that 2^n subset masks are the intended solution." }
  ]
});
