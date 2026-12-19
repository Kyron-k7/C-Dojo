Dojo.drills("pointers", {
  intro: "Almost every array problem on LeetCode is solved by a few pointers walking a buffer: two from the ends, a reader and a writer, or one that marks a result. If `*`, `&` and `p++` are automatic, you spend your time on the idea instead of on the syntax.",
  map: [
    { concept: "Two pointers walking toward each other",
      pattern: "Two pointers (converging)",
      problems: ["125. Valid Palindrome", "344. Reverse String", "167. Two Sum II - Input Array Is Sorted", "11. Container With Most Water"],
      move: "Set `int *l = a, *r = a + n - 1;` (after checking `n > 0`) and loop `while (l < r)`, moving whichever side the comparison tells you to." },
    { concept: "A read pointer and a write pointer in the same array",
      pattern: "In-place compaction (fast/slow index)",
      problems: ["26. Remove Duplicates from Sorted Array", "27. Remove Element", "283. Move Zeroes"],
      move: "Keep `int *w = a;`, walk `for (const int *r = a; r < a + n; r++)` and copy keepers with `*w++ = *r;`; the new length is `w - a`." },
    { concept: "`swap(int *x, int *y)`: changing two elements through their addresses",
      pattern: "In-place rearrangement",
      problems: ["75. Sort Colors", "31. Next Permutation", "189. Rotate Array"],
      move: "Pass element addresses, not values: `swap(&a[i], &a[j])` or `swap(lo++, hi--)`." },
    { concept: "Out-parameters: a pointer the caller gives you to store a result",
      pattern: "LeetCode's C signature `int *returnSize`",
      problems: ["1. Two Sum", "349. Intersection of Two Arrays", "977. Squares of a Sorted Array"],
      move: "Before you return the array, store its length through the pointer: `*returnSize = k;`." },
    { concept: "Pointer to pointer `int **`",
      pattern: "2D grid input `int **grid, int gridSize, int *gridColSize`",
      problems: ["200. Number of Islands", "48. Rotate Image", "54. Spiral Matrix"],
      move: "`grid[r]` is an `int *` to row `r`, so `grid[r][c]` is the cell and `gridColSize[r]` is that row's length." }
  ],
  drills: [
    { id: "pointers-d1",
      title: "Palindrome check with two pointers",
      minutes: 3,
      prompt: "Write `bool is_palindrome(const int *a, size_t n)` that returns `true` if the `n` ints read the same forwards and backwards. Use two `const int *` pointers, one from each end, and no indexes. Empty and one-element arrays are palindromes. Add a `main` that checks a few cases and prints `OK`. This is the core loop of 125. Valid Palindrome and 234. Palindrome Linked List (after copying values out).",
      solution: String.raw`#include <stdbool.h>
#include <stddef.h>
#include <stdio.h>

bool is_palindrome(const int *a, size_t n)
{
    if (n < 2)
        return true;
    const int *l = a;
    const int *r = a + n - 1;
    while (l < r)
        if (*l++ != *r--)
            return false;
    return true;
}

int main(void)
{
    int a[] = {1, 2, 3, 2, 1};
    int b[] = {1, 2, 2, 1};
    int c[] = {1, 2, 3};
    int d[] = {7};
    int ok = is_palindrome(a, 5) && is_palindrome(b, 4) && !is_palindrome(c, 3)
          && is_palindrome(d, 1) && is_palindrome(NULL, 0);
    puts(ok ? "OK" : "FAIL");
    return !ok;
}`,
      tip: "The reflex is `*l++ != *r--`: compare the two targets, then move both pointers, all in one expression. Guard `n < 2` first, because `a + n - 1` with `n == 0` points before the array, which is undefined even if you never read it." },
    { id: "pointers-d2",
      title: "Move zeroes to the end",
      minutes: 5,
      prompt: "Write `void move_zeroes(int *a, size_t n)` that moves every `0` to the end of the array **in place** while keeping the order of the non-zero values (LeetCode 283. Move Zeroes). Use a write pointer `w` and a read pointer `r`: copy each non-zero value down to `*w++`, then fill from `w` to the end with zeros. Add a `main` that checks it and prints `OK`.",
      solution: String.raw`#include <stddef.h>
#include <stdio.h>

void move_zeroes(int *a, size_t n)
{
    int *w = a;
    for (const int *r = a; r < a + n; r++)
        if (*r != 0)
            *w++ = *r;
    while (w < a + n)
        *w++ = 0;
}

static int same(const int *x, const int *y, size_t n)
{
    for (size_t i = 0; i < n; i++)
        if (x[i] != y[i])
            return 0;
    return 1;
}

int main(void)
{
    int a[] = {0, 1, 0, 3, 12};
    int wa[] = {1, 3, 12, 0, 0};
    int b[] = {0, 0, 0};
    int wb[] = {0, 0, 0};
    int c[] = {4, 5};
    int wc[] = {4, 5};
    move_zeroes(a, 5);
    move_zeroes(b, 3);
    move_zeroes(c, 2);
    move_zeroes(c, 0);                  /* empty range: no change */
    int ok = same(a, wa, 5) && same(b, wb, 3) && same(c, wc, 2);
    puts(ok ? "OK" : "FAIL");
    return !ok;
}`,
      tip: "Same read/write skeleton as 27. Remove Element and 26. Remove Duplicates; only the keep-condition and the tail fill change. Watch the precedence: `*w++ = 0` stores at `w` and then moves `w`, it never increments the value." },
    { id: "pointers-d3",
      title: "Two Sum on a sorted array with out-parameters",
      minutes: 7,
      prompt: "Write `bool two_sum_sorted(const int *a, size_t n, int target, size_t *i, size_t *j)`. The array is sorted ascending. Find two different positions whose values add up to `target`, store them in `*i` and `*j` (with `*i < *j`) and return `true`; otherwise return `false` and leave `*i` and `*j` alone. Use two converging `const int *` pointers and compute the indexes by pointer subtraction. This is 167. Two Sum II - Input Array Is Sorted. Add a `main` that checks it and prints `OK`.",
      solution: String.raw`#include <stdbool.h>
#include <stddef.h>
#include <stdio.h>

bool two_sum_sorted(const int *a, size_t n, int target, size_t *i, size_t *j)
{
    if (n < 2)
        return false;
    const int *l = a;
    const int *r = a + n - 1;
    while (l < r) {
        long long sum = (long long)*l + *r;
        if (sum == target) {
            *i = (size_t)(l - a);
            *j = (size_t)(r - a);
            return true;
        }
        if (sum < target)
            l++;
        else
            r--;
    }
    return false;
}

int main(void)
{
    int a[] = {2, 7, 11, 15};
    int b[] = {-3, -1, 0, 4, 9};
    size_t i = 99, j = 99;
    int ok = 1;
    ok &= two_sum_sorted(a, 4, 9, &i, &j) && i == 0 && j == 1;
    ok &= two_sum_sorted(b, 5, 3, &i, &j) && i == 1 && j == 3;
    i = j = 99;
    ok &= !two_sum_sorted(a, 4, 100, &i, &j) && i == 99 && j == 99;
    ok &= !two_sum_sorted(a, 1, 2, &i, &j);
    puts(ok ? "OK" : "FAIL");
    return !ok;
}`,
      tip: "Each step throws away one value that can never be part of the answer, which is why one pass is enough. A seasoned eye adds the sum in a wider type (`long long`; `long` is only 32 bits on Windows and on the STM32) so two big ints cannot overflow, and writes the out-parameters only on success." }
  ]
});
