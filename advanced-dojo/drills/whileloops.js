Dojo.drills("whileloops", {
  intro: "Use `while` when you loop until something happens: the number runs out of digits, the pointer hits `'\\0'`, the search range is empty, or two pointers meet. Digit problems, binary search and cycle detection are all `while` loops, and their bugs are almost always in the condition.",
  map: [
    { concept: "`while (n) { d = n % 10; n /= 10; }`",
      pattern: "Digit manipulation",
      problems: ["9. Palindrome Number", "7. Reverse Integer", "258. Add Digits", "202. Happy Number"],
      move: "Peel the last digit with `% 10` and drop it with `/ 10` until the number is 0." },
    { concept: "`do-while`: the body runs at least once",
      pattern: "Counting digits (0 has one digit)",
      problems: ["1295. Find Numbers with Even Number of Digits", "9. Palindrome Number"],
      move: "Write `do { d++; v /= 10; } while (v);` so that 0 counts as one digit without a special case." },
    { concept: "`while (*p)` walking to the terminator",
      pattern: "Pointer scan of a string",
      problems: ["58. Length of Last Word", "709. To Lower Case", "1108. Defanging an IP Address"],
      move: "Skip with `while (*p == ' ') p++;`, then consume with `while (*p && *p != ' ') p++;`." },
    { concept: "Loop until the range is empty",
      pattern: "Binary search",
      problems: ["704. Binary Search", "35. Search Insert Position", "69. Sqrt(x)"],
      move: "Write `while (lo < hi) { int mid = lo + (hi - lo) / 2; ... }` on a half-open `[lo, hi)` and shrink one side every pass." },
    { concept: "Loop until two values meet",
      pattern: "Fast and slow pointers",
      problems: ["202. Happy Number", "141. Linked List Cycle", "287. Find the Duplicate Number"],
      move: "Write `do { slow = f(slow); fast = f(f(fast)); } while (slow != fast);`." },
    { concept: "Loop until the bits run out",
      pattern: "Bit counting / halving",
      problems: ["191. Number of 1 Bits", "1342. Number of Steps to Reduce a Number to Zero"],
      move: "Write `while (n) { n &= n - 1; c++; }` for set bits, or `n >>= 1` to halve." }
  ],
  drills: [
    { id: "whileloops-d1",
      title: "Count digits with do-while",
      minutes: 3,
      prompt: "Write `int count_digits(int x)` that returns how many decimal digits `x` has, ignoring the sign: 0 has 1 digit, -305 has 3, and it must work for `INT_MIN`. Convert to an `unsigned` magnitude first, then use a `do-while`. Use it to count array elements with an even number of digits (LeetCode 1295 \"Find Numbers with Even Number of Digits\").",
      solution: String.raw`#include <stdio.h>
#include <limits.h>

int count_digits(int x)
{
    unsigned v = x < 0 ? 0u - (unsigned)x : (unsigned)x;
    int d = 0;
    do {
        d++;
        v /= 10;
    } while (v);
    return d;
}

int main(void)
{
    int a[] = {12, 345, 2, 6, 7896};
    int even = 0;
    for (int i = 0; i < 5; i++)
        even += count_digits(a[i]) % 2 == 0;
    int ok = count_digits(0) == 1 && count_digits(-305) == 3
          && count_digits(INT_MAX) == 10 && count_digits(INT_MIN) == 10
          && even == 2;
    if (ok)
        puts("OK");
    return 0;
}
`,
      tip: "Reflex: pick `do-while` when the first pass must always happen. `-x` overflows for `INT_MIN`; negating in `unsigned` arithmetic (`0u - (unsigned)x`) is always defined." },
    { id: "whileloops-d2",
      title: "Length of the last word with while (*p)",
      minutes: 5,
      prompt: "Write `int last_word_len(const char *s)` for LeetCode 58 \"Length of Last Word\": `s` holds words separated by any number of spaces, possibly with leading and trailing spaces. Return the length of the last word (0 if there is none). One forward pass with a `const char *p` and nested `while` loops: skip spaces, then measure a word. Do not call `strlen`.",
      solution: String.raw`#include <stdio.h>

int last_word_len(const char *s)
{
    const char *p = s;
    int last = 0;
    while (*p) {
        while (*p == ' ')
            p++;
        int len = 0;
        while (*p && *p != ' ') {
            p++;
            len++;
        }
        if (len > 0)
            last = len;
    }
    return last;
}

int main(void)
{
    int ok = last_word_len("Hello World") == 5
          && last_word_len("   fly me   to   the moon  ") == 4
          && last_word_len("luffy is still joyboy") == 6
          && last_word_len("") == 0
          && last_word_len("    ") == 0
          && last_word_len("a") == 1;
    if (ok)
        puts("OK");
    return 0;
}
`,
      tip: "Reflex: every inner `while` that advances `p` must also test `*p`, or it walks past the terminator. Only overwrite `last` when a word was actually found, so trailing spaces do not reset it." },
    { id: "whileloops-d3",
      title: "Lower bound binary search",
      minutes: 7,
      prompt: "Write `int lower_bound(const int *a, int n, int target)` that returns the first index `i` with `a[i] >= target` in a sorted array, or `n` if every element is smaller. Use a half-open range `lo = 0, hi = n` and `while (lo < hi)` with `mid = lo + (hi - lo) / 2`. This is exactly LeetCode 35 \"Search Insert Position\"; 704 \"Binary Search\" is `i < n && a[i] == target`.",
      solution: String.raw`#include <stdio.h>

int lower_bound(const int *a, int n, int target)
{
    int lo = 0, hi = n;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] < target)
            lo = mid + 1;
        else
            hi = mid;
    }
    return lo;
}

int main(void)
{
    int a[] = {1, 3, 5, 6};
    int b[] = {2, 2, 2, 4};
    int ok = lower_bound(a, 4, 5) == 2 && lower_bound(a, 4, 2) == 1
          && lower_bound(a, 4, 7) == 4 && lower_bound(a, 4, 0) == 0
          && lower_bound(b, 4, 2) == 0 && lower_bound(b, 4, 3) == 3
          && lower_bound(a, 0, 9) == 0;
    if (ok)
        puts("OK");
    return 0;
}
`,
      tip: "Reflex: with `[lo, hi)` the loop is `lo < hi`, the update is `hi = mid` (not `mid - 1`), and the answer is `lo`. Mixing the open and closed conventions is the bug that causes infinite loops." }
  ]
});
