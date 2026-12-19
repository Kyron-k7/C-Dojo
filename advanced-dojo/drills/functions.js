Dojo.drills("functions", {
  intro: "On LeetCode in C you are always handed a function signature: arrays arrive as a pointer plus a size, and arrays go back as a `malloc`'d pointer plus `*returnSize`. Reading and writing those signatures instantly, and splitting work into small pure helpers, is half the battle.",
  map: [
    { concept: "Array decay: a pointer plus a length",
      pattern: "LeetCode C input signature",
      problems: ["485. Max Consecutive Ones", "53. Maximum Subarray", "136. Single Number"],
      move: "Read `int f(int* nums, int numsSize)` as \"pointer to the first element, and the count\"; `sizeof nums` inside is just a pointer size." },
    { concept: "Out-parameters through a pointer",
      pattern: "Returning an array (`*returnSize`)",
      problems: ["1. Two Sum", "1929. Concatenation of Array", "977. Squares of a Sorted Array"],
      move: "`malloc` the result, set `*returnSize = count;`, and return the pointer; the caller frees it." },
    { concept: "Small pure helper functions",
      pattern: "Helper predicates and reducers",
      problems: ["1979. Find Greatest Common Divisor of Array", "1281. Subtract the Product and Sum of Digits of an Integer", "125. Valid Palindrome"],
      move: "Pull out `static int gcd(int a, int b)` or `static bool is_alnum_c(char c)` so the main loop reads like the problem statement." },
    { concept: "`static inline` min / max helpers",
      pattern: "Greedy running best",
      problems: ["121. Best Time to Buy and Sell Stock", "11. Container With Most Water"],
      move: "Define `static inline int max_i(int a, int b) { return a > b ? a : b; }` once and use it in every update." },
    { concept: "Each call gets its own frame (recursion teaser)",
      pattern: "Recursion",
      problems: ["509. Fibonacci Number", "70. Climbing Stairs", "104. Maximum Depth of Binary Tree"],
      move: "Write the base case first (`if (n < 2) return n;`), then the call on a smaller input." }
  ],
  drills: [
    { id: "functions-d1",
      title: "gcd helper, then reduce an array",
      minutes: 3,
      prompt: "Put prototypes at the top and definitions below `main`. Write a pure `int gcd(int a, int b)` (Euclid, `a, b >= 0`) and `int gcd_min_max(const int *a, int n)` that returns the gcd of the smallest and largest element of the array (`n >= 1`). This is LeetCode 1979 \"Find Greatest Common Divisor of Array\".",
      solution: String.raw`#include <stdio.h>

int gcd(int a, int b);
int gcd_min_max(const int *a, int n);

int main(void)
{
    int a[] = {2, 5, 6, 9, 10};
    int b[] = {7, 5, 6, 8, 3};
    int c[] = {3, 3};
    int ok = gcd(12, 18) == 6 && gcd(7, 0) == 7 && gcd(0, 5) == 5
          && gcd_min_max(a, 5) == 2 && gcd_min_max(b, 5) == 1
          && gcd_min_max(c, 2) == 3;
    if (ok)
        puts("OK");
    return 0;
}

int gcd(int a, int b)
{
    while (b != 0) {
        int t = a % b;
        a = b;
        b = t;
    }
    return a;
}

int gcd_min_max(const int *a, int n)
{
    int lo = a[0], hi = a[0];
    for (int i = 1; i < n; i++) {
        if (a[i] < lo) lo = a[i];
        if (a[i] > hi) hi = a[i];
    }
    return gcd(lo, hi);
}
`,
      tip: "Reflex: prototype first, then use, then define. `a` and `b` inside `gcd` are copies, so mutating them is safe and does not touch the caller's values." },
    { id: "functions-d2",
      title: "Return a new array with returnSize",
      minutes: 4,
      prompt: "Write the LeetCode-style function `int *get_concatenation(const int *nums, int numsSize, int *returnSize)` for LeetCode 1929 \"Concatenation of Array\": return a newly `malloc`'d array of length `2 * numsSize` holding `nums` followed by `nums` again, and store that length in `*returnSize`. Return NULL (and set `*returnSize = 0`) if `malloc` fails. In `main`, check the result and `free` it.",
      solution: String.raw`#include <stdio.h>
#include <stdlib.h>

int *get_concatenation(const int *nums, int numsSize, int *returnSize)
{
    int *out = malloc(2 * (size_t)numsSize * sizeof *out);
    if (out == NULL) {
        *returnSize = 0;
        return NULL;
    }
    for (int i = 0; i < numsSize; i++) {
        out[i] = nums[i];
        out[i + numsSize] = nums[i];
    }
    *returnSize = 2 * numsSize;
    return out;
}

int main(void)
{
    int a[] = {1, 2, 1};
    int want[] = {1, 2, 1, 1, 2, 1};
    int n = -1;
    int *r = get_concatenation(a, 3, &n);
    int ok = r != NULL && n == 6;
    for (int i = 0; ok && i < 6; i++)
        if (r[i] != want[i])
            ok = 0;
    free(r);
    if (ok)
        puts("OK");
    return 0;
}
`,
      tip: "Reflex: two outputs means one goes through the return value and one through a pointer parameter. Forgetting to set `*returnSize` is the number one reason a correct C answer fails on LeetCode." },
    { id: "functions-d3",
      title: "Squares of a sorted array",
      minutes: 8,
      prompt: "Write `int *sorted_squares(const int *a, int n, int *returnSize)` for LeetCode 977 \"Squares of a Sorted Array\": `a` is sorted ascending, has `n >= 1` elements and may contain negatives; return a new `malloc`'d array of the squares in ascending order, in O(n). Use a `static inline int sq(int x)` helper and two indices at the ends of `a`, filling the result from the back with the larger square each time. Free the result in `main`.",
      solution: String.raw`#include <stdio.h>
#include <stdlib.h>

static inline int sq(int x)
{
    return x * x;
}

int *sorted_squares(const int *a, int n, int *returnSize)
{
    int *out = malloc((size_t)n * sizeof *out);
    if (out == NULL) {
        *returnSize = 0;
        return NULL;
    }
    int l = 0, r = n - 1;
    for (int w = n - 1; w >= 0; w--) {
        if (sq(a[l]) > sq(a[r]))
            out[w] = sq(a[l++]);
        else
            out[w] = sq(a[r--]);
    }
    *returnSize = n;
    return out;
}

int main(void)
{
    int a[] = {-4, -1, 0, 3, 10};
    int wa[] = {0, 1, 9, 16, 100};
    int b[] = {-7, -3, 2, 3, 11};
    int wb[] = {4, 9, 9, 49, 121};
    int ok = 1, n = 0;

    int *r = sorted_squares(a, 5, &n);
    if (r == NULL || n != 5) ok = 0;
    for (int i = 0; ok && i < 5; i++) if (r[i] != wa[i]) ok = 0;
    free(r);

    r = sorted_squares(b, 5, &n);
    if (r == NULL || n != 5) ok = 0;
    for (int i = 0; ok && i < 5; i++) if (r[i] != wb[i]) ok = 0;
    free(r);

    if (ok)
        puts("OK");
    return 0;
}
`,
      tip: "Reflex: the largest square is always at one of the two ends, so fill the output from the back. Write `a[l++]` only inside the branch that consumes it; a stray `++` in the comparison skips elements." }
  ]
});
