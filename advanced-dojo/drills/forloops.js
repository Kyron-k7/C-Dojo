Dojo.drills("forloops", {
  intro: "Most array problems are one well-shaped `for` header away from solved: a half-open forward pass, a safe countdown, two indices moving together, or a window that slides. Getting the header right without thinking is what makes you fast on prefix sums, sliding windows and right-to-left scans.",
  map: [
    { concept: "Half-open range `for (i = 1; i < n; i++)` reading `a[i - 1]`",
      pattern: "Prefix sums",
      problems: ["1480. Running Sum of 1d Array", "303. Range Sum Query - Immutable", "724. Find Pivot Index"],
      move: "Build in place with `for (int i = 1; i < n; i++) a[i] += a[i - 1];`, then a range sum is `p[r] - p[l - 1]`." },
    { concept: "Nested loops with `j = i + 1`",
      pattern: "Brute-force pairs",
      problems: ["1. Two Sum", "1512. Number of Good Pairs"],
      move: "Write `for (i = 0; i < n; i++) for (j = i + 1; j < n; j++)` to visit each unordered pair once, O(n^2)." },
    { concept: "The comma operator for two indices in one header",
      pattern: "Two pointers",
      problems: ["344. Reverse String", "167. Two Sum II - Input Array Is Sorted", "11. Container With Most Water"],
      move: "Use `for (int i = 0, j = n - 1; i < j; i++, j--)` (or move only one side inside the body)." },
    { concept: "Counting down safely with `for (size_t i = n; i-- > 0; )`",
      pattern: "Right-to-left scan",
      problems: ["66. Plus One", "88. Merge Sorted Array"],
      move: "Start from the end so carries or merged elements land in slots you have already read." },
    { concept: "One loop where the body adds the new element and drops the old one",
      pattern: "Fixed-size sliding window",
      problems: ["643. Maximum Average Subarray I", "1456. Maximum Number of Vowels in a Substring of Given Length"],
      move: "Inside `for (i = k; i < n; i++)` do `sum += a[i] - a[i - k];` and update the best." },
    { concept: "`break` on the first hit",
      pattern: "Linear search with early exit",
      problems: ["217. Contains Duplicate", "1. Two Sum"],
      move: "Return or `break` as soon as the answer is known; the loop's step does not run after `break`." }
  ],
  drills: [
    { id: "forloops-d1",
      title: "Running sum in place",
      minutes: 2,
      prompt: "Write `void running_sum(int *a, int n)` that replaces each `a[i]` with `a[0] + ... + a[i]`, in place, with one `for` loop starting at `i = 1`. It must do nothing for `n == 0` or `n == 1`. This is LeetCode 1480 \"Running Sum of 1d Array\" and the first step of 303 and 724.",
      solution: String.raw`#include <stdio.h>

void running_sum(int *a, int n)
{
    for (int i = 1; i < n; i++)
        a[i] += a[i - 1];
}

int main(void)
{
    int a[] = {1, 2, 3, 4};
    int b[] = {3, 1, 2, 10, 1};
    int want_a[] = {1, 3, 6, 10};
    int want_b[] = {3, 4, 6, 16, 17};
    int ok = 1;
    running_sum(a, 4);
    running_sum(b, 5);
    running_sum(b, 0);
    for (int i = 0; i < 4; i++) if (a[i] != want_a[i]) ok = 0;
    for (int i = 0; i < 5; i++) if (b[i] != want_b[i]) ok = 0;
    if (ok)
        puts("OK");
    return 0;
}
`,
      tip: "Reflex: when the body reads `a[i - 1]`, start at 1 and the empty and single-element cases handle themselves. No special `if` needed." },
    { id: "forloops-d2",
      title: "Plus one with an unsigned countdown",
      minutes: 6,
      prompt: "Digits of a non-negative number are in `const int *d` (most significant first, `n >= 1`). Write `size_t plus_one(const int *d, size_t n, int *out)` that writes the digits of the number plus one into `out` (which has room for `n + 1` digits) and returns how many digits it wrote. Walk from the last digit with `for (size_t i = n; i-- > 0; )` and a carry. LeetCode 66 \"Plus One\".",
      solution: String.raw`#include <stdio.h>
#include <stddef.h>

size_t plus_one(const int *d, size_t n, int *out)
{
    int carry = 1;
    for (size_t i = n; i-- > 0; ) {
        int s = d[i] + carry;
        out[i + 1] = s % 10;
        carry = s / 10;
    }
    if (carry) {
        out[0] = 1;
        return n + 1;
    }
    for (size_t i = 0; i < n; i++)
        out[i] = out[i + 1];
    return n;
}

static int same(const int *a, const int *b, size_t n)
{
    for (size_t i = 0; i < n; i++)
        if (a[i] != b[i])
            return 0;
    return 1;
}

int main(void)
{
    int a[] = {1, 2, 3}, wa[] = {1, 2, 4};
    int b[] = {9, 9, 9}, wb[] = {1, 0, 0, 0};
    int c[] = {0},       wc[] = {1};
    int e[] = {4, 9},    we[] = {5, 0};
    int out[8];
    int ok = 1;
    if (plus_one(a, 3, out) != 3 || !same(out, wa, 3)) ok = 0;
    if (plus_one(b, 3, out) != 4 || !same(out, wb, 4)) ok = 0;
    if (plus_one(c, 1, out) != 1 || !same(out, wc, 1)) ok = 0;
    if (plus_one(e, 2, out) != 2 || !same(out, we, 2)) ok = 0;
    if (ok)
        puts("OK");
    return 0;
}
`,
      tip: "Reflex: `i-- > 0` tests the old value then steps, so the body sees `n-1` down to 0 and the loop ends cleanly at 0. `for (size_t i = n - 1; i >= 0; i--)` never ends." },
    { id: "forloops-d3",
      title: "Best sum of a sliding window of size k",
      minutes: 7,
      prompt: "Write `long max_window_sum(const int *a, int n, int k)` that returns the largest sum of any `k` consecutive elements (`1 <= k <= n`). Sum the first `k` in one loop, then slide with a second loop `for (int i = k; i < n; i++)` that adds `a[i]` and subtracts `a[i - k]`. O(n), no nested loop. This is LeetCode 643 \"Maximum Average Subarray I\" (divide by `k` at the end).",
      solution: String.raw`#include <stdio.h>

long max_window_sum(const int *a, int n, int k)
{
    long sum = 0;
    for (int i = 0; i < k; i++)
        sum += a[i];
    long best = sum;
    for (int i = k; i < n; i++) {
        sum += a[i] - a[i - k];
        if (sum > best)
            best = sum;
    }
    return best;
}

int main(void)
{
    int a[] = {1, 12, -5, -6, 50, 3};
    int b[] = {-3, -1, -2};
    int c[] = {5};
    int ok = max_window_sum(a, 6, 4) == 51
          && max_window_sum(a, 6, 1) == 50
          && max_window_sum(a, 6, 6) == 55
          && max_window_sum(b, 3, 2) == -3
          && max_window_sum(c, 1, 1) == 5;
    if (ok)
        puts("OK");
    return 0;
}
`,
      tip: "Reflex: initialise `best` from the first window, not 0, or all-negative inputs give a wrong answer. The element leaving the window is always `a[i - k]`." }
  ]
});
