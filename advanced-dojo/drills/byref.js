Dojo.drills("byref", {
  intro: "LeetCode's C signatures are built on pass-by-address: `int *returnSize`, `int **returnColumnSizes`, `struct ListNode **`, and the recursive helpers that update a best-so-far through an `int *`. Read those signatures in two seconds and you start coding instead of decoding.",
  map: [
    { concept: "Out-parameter for a second result",
      pattern: "Returned array plus `int *returnSize`",
      problems: ["1. Two Sum", "349. Intersection of Two Arrays", "448. Find All Numbers Disappeared in an Array"],
      move: "Return the malloc'd array and, on every path, store its length with `*returnSize = k;`." },
    { concept: "Pointer to pointer: the function hands back a pointer",
      pattern: "Jagged 2D result with `int **returnColumnSizes`",
      problems: ["118. Pascal's Triangle", "78. Subsets", "46. Permutations"],
      move: "Allocate the sizes array and give it to the caller with `*returnColumnSizes = malloc(rows * sizeof **returnColumnSizes);`." },
    { concept: "Changing the caller's pointer through `T **`",
      pattern: "Linked-list edits that may remove the head",
      problems: ["203. Remove Linked List Elements", "19. Remove Nth Node From End of List", "83. Remove Duplicates from Sorted List"],
      move: "Walk `struct ListNode **pp = &head;` and unlink with `*pp = (*pp)->next;`, so the head needs no special case." },
    { concept: "In/out parameter carried through recursion",
      pattern: "DFS that returns one thing and updates another",
      problems: ["543. Diameter of Binary Tree", "124. Binary Tree Maximum Path Sum", "230. Kth Smallest Element in a BST"],
      move: "The helper returns a depth and updates the global answer through `int *best`, e.g. `if (l + r > *best) *best = l + r;`." },
    { concept: "Advancing the caller's cursor through `const char **`",
      pattern: "Hand-written parsers",
      problems: ["8. String to Integer (atoi)", "224. Basic Calculator", "394. Decode String"],
      move: "Each parse function takes `const char **ps`, reads `**ps`, and moves the caller's cursor with `(*ps)++`." }
  ],
  drills: [
    { id: "byref-d1",
      title: "Parse a number and advance the caller's cursor",
      minutes: 5,
      prompt: "Write `int parse_uint(const char **ps)` that reads the decimal digits at `*ps`, returns their value, and leaves the caller's pointer on the first non-digit. If there is no digit, return 0 and do not move. In `main`, parse `\"12+345*6\"` by calling it, skipping one operator character, and calling again; check you get 12, 345, 6 and that the cursor ends on the `'\\0'`. Print `OK`. This is the tokenizer step of 224. Basic Calculator, 227. Basic Calculator II and 394. Decode String.",
      solution: String.raw`#include <stdio.h>

int parse_uint(const char **ps)
{
    int v = 0;
    while (**ps >= '0' && **ps <= '9') {
        v = v * 10 + (**ps - '0');
        (*ps)++;
    }
    return v;
}

int main(void)
{
    const char *s = "12+345*6";
    const char *p = s;
    int ok = 1;
    ok &= parse_uint(&p) == 12 && *p == '+';
    p++;
    ok &= parse_uint(&p) == 345 && *p == '*';
    p++;
    ok &= parse_uint(&p) == 6 && *p == '\0';
    const char *q = "x";
    ok &= parse_uint(&q) == 0 && *q == 'x';
    puts(ok ? "OK" : "FAIL");
    return !ok;
}`,
      tip: "Count the stars: `ps` is the address of the caller's pointer, `*ps` is that pointer, `**ps` is the character. The bug to avoid is `*ps++`, which moves your local copy of `ps` instead of the caller's cursor; write `(*ps)++`." },
    { id: "byref-d2",
      title: "Return an array the LeetCode way",
      minutes: 5,
      prompt: "Write `int *evens(const int *a, int n, int *returnSize)` that returns a newly malloc'd array holding the even values of `a` in order, and stores how many there are in `*returnSize`. If `n == 0` or there are none, set `*returnSize = 0` and return `NULL`. Return `NULL` with `*returnSize = 0` if malloc fails. In `main`, check the result, free it, and print `OK`. This is the exact return shape of 1. Two Sum, 349. Intersection of Two Arrays and 448. Find All Numbers Disappeared in an Array.",
      solution: String.raw`#include <stdio.h>
#include <stdlib.h>

int *evens(const int *a, int n, int *returnSize)
{
    int k = 0;
    *returnSize = 0;
    for (int i = 0; i < n; i++)
        if (a[i] % 2 == 0)
            k++;
    if (k == 0)
        return NULL;
    int *out = malloc((size_t)k * sizeof *out);
    if (out == NULL)
        return NULL;
    k = 0;
    for (int i = 0; i < n; i++)
        if (a[i] % 2 == 0)
            out[k++] = a[i];
    *returnSize = k;
    return out;
}

int main(void)
{
    int a[] = {3, 4, -2, 7, 0, 9};
    int sz = -1;
    int *r = evens(a, 6, &sz);
    int ok = r != NULL && sz == 3 && r[0] == 4 && r[1] == -2 && r[2] == 0;
    free(r);
    int b[] = {1, 3};
    r = evens(b, 2, &sz);
    ok &= r == NULL && sz == 0;
    puts(ok ? "OK" : "FAIL");
    return !ok;
}`,
      tip: "Set `*returnSize` first so no early return can leave it as garbage; forgetting it is the number one wrong-answer cause in LeetCode C. Count, allocate exactly, fill: two passes are cheaper than guessing a size. Note `-2 % 2 == 0`, so testing `% 2 == 0` is safe for negatives where `% 2 == 1` is not." },
    { id: "byref-d3",
      title: "Kadane with start and end out-parameters",
      minutes: 7,
      prompt: "Write `int max_subarray(const int *a, size_t n, size_t *start, size_t *end)` for `n >= 1`: return the largest sum of a contiguous non-empty subarray and report its first and last index through `*start` and `*end` (take the earliest such subarray). Use Kadane's scan: keep a running sum that restarts at the current element when the running sum is negative. In `main`, check `{-2, 1, -3, 4, -1, 2, 1, -5, 4}` gives 6 at indexes 3..6, an all-negative case, and print `OK`. This is 53. Maximum Subarray with the follow-up \"which subarray?\".",
      solution: String.raw`#include <stddef.h>
#include <stdio.h>

int max_subarray(const int *a, size_t n, size_t *start, size_t *end)
{
    int best = a[0], run = a[0];
    size_t run_start = 0;
    *start = *end = 0;
    for (size_t i = 1; i < n; i++) {
        if (run < 0) {
            run = a[i];
            run_start = i;
        } else {
            run += a[i];
        }
        if (run > best) {
            best = run;
            *start = run_start;
            *end = i;
        }
    }
    return best;
}

int main(void)
{
    int a[] = {-2, 1, -3, 4, -1, 2, 1, -5, 4};
    int b[] = {-5, -2, -8};
    int c[] = {7};
    size_t s, e;
    int ok = 1;
    ok &= max_subarray(a, 9, &s, &e) == 6 && s == 3 && e == 6;
    ok &= max_subarray(b, 3, &s, &e) == -2 && s == 1 && e == 1;
    ok &= max_subarray(c, 1, &s, &e) == 7 && s == 0 && e == 0;
    puts(ok ? "OK" : "FAIL");
    return !ok;
}`,
      tip: "The return value carries the main answer and the out-parameters carry the extras: the same shape as a HAL call that returns a status and fills a struct. Initialise from `a[0]`, not 0, or an all-negative array returns a wrong answer of 0." }
  ]
});
