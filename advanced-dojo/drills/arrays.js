Dojo.drills("arrays", {
  intro: "Arrays are the input to more LeetCode problems than any other structure, and in C every one of them arrives as a pointer plus a length. Prefix sums, counting tables and in-place reversal are the building blocks that turn many Easy and Medium array questions into ten lines.",
  map: [
    { concept: "Pointer plus length: the array never knows its own size",
      pattern: "Every LeetCode C signature",
      problems: ["1. Two Sum", "26. Remove Duplicates from Sorted Array", "27. Remove Element"],
      move: "The function gets `int *nums, int numsSize`; loop `for (int i = 0; i < numsSize; i++)` and never use `sizeof nums`." },
    { concept: "Half-open ranges and an extra slot: `pre[i]` = sum of the first `i` elements",
      pattern: "Prefix sums",
      problems: ["303. Range Sum Query - Immutable", "724. Find Pivot Index", "1480. Running Sum of 1d Array", "560. Subarray Sum Equals K"],
      move: "Make `pre` length `n + 1` with `pre[0] = 0`, so the sum of `a[l..r]` is `pre[r + 1] - pre[l]` with no special cases." },
    { concept: "Partial initialisers zero the rest: `int cnt[26] = {0};`",
      pattern: "Counting array (frequency table)",
      problems: ["242. Valid Anagram", "387. First Unique Character in a String", "383. Ransom Note", "1365. How Many Numbers Are Smaller Than the Current Number"],
      move: "Index by value: `cnt[c - 'a']++` for one string and `--` for the other, then check every count is 0." },
    { concept: "Reverse in place with two indexes",
      pattern: "In-place rearrangement",
      problems: ["189. Rotate Array", "344. Reverse String", "151. Reverse Words in a String"],
      move: "`for (int i = lo, j = hi - 1; i < j; i++, j--)` swap `a[i]` and `a[j]`; three reversals rotate an array." },
    { concept: "One pass with a running value",
      pattern: "Single scan (running max / Kadane)",
      problems: ["53. Maximum Subarray", "485. Max Consecutive Ones", "121. Best Time to Buy and Sell Stock"],
      move: "Keep `best` and `cur` in variables, update both per element, and start `best` at `a[0]` rather than 0." }
  ],
  drills: [
    { id: "arrays-d1",
      title: "Prefix sums with an extra slot",
      minutes: 4,
      prompt: "Write `void build_prefix(const int *a, int n, int *pre)` where `pre` has `n + 1` slots, `pre[0] = 0` and `pre[i + 1] = pre[i] + a[i]`, and `int range_sum(const int *pre, int l, int r)` that returns `a[l] + ... + a[r]` (inclusive) in O(1). This is LeetCode 303. Range Sum Query - Immutable and the first step of 724. Find Pivot Index and 560. Subarray Sum Equals K. In `main`, use `a = {-2,0,3,-5,2,-1}` and check `range_sum(0,2) == 1`, `(2,5) == -1`, `(0,5) == -3` and `(3,3) == -5`. Print `OK`.",
      solution: String.raw`#include <stdio.h>

void build_prefix(const int *a, int n, int *pre)
{
    pre[0] = 0;                          /* sum of the first 0 elements */
    for (int i = 0; i < n; i++)
        pre[i + 1] = pre[i] + a[i];
}

int range_sum(const int *pre, int l, int r)
{
    return pre[r + 1] - pre[l];          /* a[l..r] inclusive */
}

int main(void)
{
    const int a[] = { -2, 0, 3, -5, 2, -1 };
    enum { N = sizeof a / sizeof a[0] };
    int pre[N + 1];
    build_prefix(a, N, pre);

    int ok = range_sum(pre, 0, 2) == 1
          && range_sum(pre, 2, 5) == -1
          && range_sum(pre, 0, 5) == -3
          && range_sum(pre, 3, 3) == -5;
    if (ok)
        printf("OK\n");
    return ok ? 0 : 1;
}`,
      tip: "The extra slot is the whole trick: with `pre[0] = 0` a range starting at index 0 needs no `if`. Size the array `n + 1` and you will never write past the end; size it `n` and the last `pre[i + 1]` is an out-of-bounds write that C will not catch." },
    { id: "arrays-d2",
      title: "Anagram check with a counting array",
      minutes: 4,
      prompt: "Write `bool is_anagram(const char *s, const char *t)` for lowercase strings: count letters with `int cnt[26] = {0};`, `cnt[c - 'a']++` for `s` and `--` for `t`, and return true only if the lengths match and every count ends at 0 (LeetCode 242. Valid Anagram). In `main`, check \"anagram\"/\"nagaram\" is true, \"rat\"/\"car\" is false, \"ab\"/\"a\" is false and \"\"/\"\" is true. Print `OK`.",
      solution: String.raw`#include <stdio.h>
#include <stdbool.h>
#include <string.h>

bool is_anagram(const char *s, const char *t)
{
    if (strlen(s) != strlen(t))
        return false;
    int cnt[26] = {0};                   /* every count starts at 0 */
    for (; *s != '\0'; s++, t++) {
        cnt[*s - 'a']++;
        cnt[*t - 'a']--;
    }
    for (int i = 0; i < 26; i++)
        if (cnt[i] != 0)
            return false;
    return true;
}

int main(void)
{
    int ok = is_anagram("anagram", "nagaram")
          && !is_anagram("rat", "car")
          && !is_anagram("ab", "a")
          && is_anagram("", "");
    if (ok)
        printf("OK\n");
    return ok ? 0 : 1;
}`,
      tip: "`= {0}` zeroes all 26 slots; a bare `int cnt[26];` inside a function holds garbage and the test passes or fails at random. `c - 'a'` maps a letter to 0..25: the same move indexes a 128-entry table by `(unsigned char)c` when the input is any ASCII." },
    { id: "arrays-d3",
      title: "Rotate right by k with three reversals",
      minutes: 7,
      prompt: "Write `void rotate(int *a, int n, int k)` that rotates the array right by `k` steps in place with O(1) extra space (LeetCode 189. Rotate Array). Use a helper `static void reverse(int *a, int lo, int hi)` over the half-open range `[lo, hi)`: reduce `k %= n`, reverse all, reverse `[0, k)`, reverse `[k, n)`. Guard `n == 0`. In `main`, check `{1,2,3,4,5,6,7}` with k = 3 becomes `{5,6,7,1,2,3,4}`, `{-1,-100,3,99}` with k = 2 becomes `{3,99,-1,-100}`, and `{1,2}` with k = 5 becomes `{2,1}`. Print `OK`.",
      solution: String.raw`#include <stdio.h>

static void reverse(int *a, int lo, int hi)
{
    for (int i = lo, j = hi - 1; i < j; i++, j--) {
        int t = a[i];
        a[i] = a[j];
        a[j] = t;
    }
}

void rotate(int *a, int n, int k)
{
    if (n == 0)
        return;
    k %= n;                  /* k may be larger than n */
    reverse(a, 0, n);        /* 7 6 5 4 3 2 1 */
    reverse(a, 0, k);        /* 5 6 7 | 4 3 2 1 */
    reverse(a, k, n);        /* 5 6 7 | 1 2 3 4 */
}

static int same(const int *a, const int *b, int n)
{
    for (int i = 0; i < n; i++)
        if (a[i] != b[i])
            return 0;
    return 1;
}

int main(void)
{
    int a[] = { 1, 2, 3, 4, 5, 6, 7 };
    const int wa[] = { 5, 6, 7, 1, 2, 3, 4 };
    int b[] = { -1, -100, 3, 99 };
    const int wb[] = { 3, 99, -1, -100 };
    int c[] = { 1, 2 };
    const int wc[] = { 2, 1 };

    rotate(a, 7, 3);
    rotate(b, 4, 2);
    rotate(c, 2, 5);

    int ok = same(a, wa, 7) && same(b, wb, 4) && same(c, wc, 2);
    if (ok)
        printf("OK\n");
    return ok ? 0 : 1;
}`,
      tip: "Forgetting `k %= n` is the classic failure: with k = 5 and n = 2 the second reverse runs past the end of the array. Keep the helper half-open `[lo, hi)` so the three calls read as `0, n` then `0, k` then `k, n` with no `- 1` to get wrong." }
  ]
});
