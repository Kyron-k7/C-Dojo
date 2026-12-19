Dojo.problems("dynalloc", [
  { id: "dynalloc-1", title: "Merge two sorted arrays into a new one", difficulty: "Easy",
    statement: "You are given two arrays `a` (length `na`) and `b` (length `nb`), each sorted in ascending order. Write `merge_sorted` so it returns a **newly malloc'd** array of `na + nb` ints holding every element of both, in ascending order. The inputs must not be changed. If `na + nb == 0`, return `NULL` (do not call `malloc(0)`). The **caller owns** the result and frees it. An empty input may be passed as `NULL` with length 0.",
    examples: [
      { input: "a = [1,3,5], b = [2,4,6]", output: "[1,2,3,4,5,6]" },
      { input: "a = [1,2,2], b = [2,3]", output: "[1,2,2,2,3]", explain: "Duplicates are all kept." },
      { input: "a = [], b = []", output: "NULL", explain: "Nothing to hold, so nothing is allocated." }
    ],
    constraints: ["`0 <= na, nb <= 10^4`", "`-10^9 <= a[i], b[i] <= 10^9`", "`a` and `b` are sorted ascending", "Return `NULL` on an empty result or if `malloc` fails"],
    starter: String.raw`#include <stdio.h>
#include <stdlib.h>
#include <string.h>

/* Return a new malloc'd array with a[0..na) and b[0..nb) merged in
   ascending order. Return NULL when na + nb == 0. The caller frees it. */
int *merge_sorted(const int *a, size_t na, const int *b, size_t nb)
{
    /* TODO: malloc na + nb ints, then walk both inputs with two indexes */
    (void)a; (void)na; (void)b; (void)nb;
    return NULL;
}

static int passed = 0, total = 0;

static void check(const char *name, const int *a, size_t na,
                  const int *b, size_t nb, const int *want, size_t nw)
{
    int *got = merge_sorted(a, na, b, nb);
    int ok;
    if (nw == 0)
        ok = (got == NULL);
    else
        ok = (got != NULL && memcmp(got, want, nw * sizeof *want) == 0);
    total++;
    if (ok)
        passed++;
    else
        printf("FAIL %s\n", name);
    free(got);                      /* free(NULL) is fine */
}

int main(void)
{
    int a1[] = {1, 3, 5}, b1[] = {2, 4, 6}, w1[] = {1, 2, 3, 4, 5, 6};
    check("interleaved", a1, 3, b1, 3, w1, 6);

    int b2[] = {1, 2}, w2[] = {1, 2};
    check("a empty", NULL, 0, b2, 2, w2, 2);

    int a3[] = {4, 9}, w3[] = {4, 9};
    check("b empty", a3, 2, NULL, 0, w3, 2);

    check("both empty", NULL, 0, NULL, 0, NULL, 0);

    int a5[] = {1, 2, 2}, b5[] = {2, 3}, w5[] = {1, 2, 2, 2, 3};
    check("duplicates", a5, 3, b5, 2, w5, 5);

    int a6[] = {-5, 0}, b6[] = {-7, -1, 10}, w6[] = {-7, -5, -1, 0, 10};
    check("negatives", a6, 2, b6, 3, w6, 5);

    int a7[] = {1, 2}, b7[] = {3, 4}, w7[] = {1, 2, 3, 4};
    check("a all smaller", a7, 2, b7, 2, w7, 4);

    int a8[] = {5}, b8[] = {5}, w8[] = {5, 5};
    check("single equal", a8, 1, b8, 1, w8, 2);

    printf("Passed %d/%d tests\n", passed, total);
    return 0;
}`,
    tests: 8,
    hints: [
      "Allocate once: `int *out = malloc((na + nb) * sizeof *out);` and check it for `NULL`.",
      "Keep three indexes `i`, `j`, `k`. While both inputs have elements, copy the smaller front element into `out[k++]`.",
      "When one input runs out, copy the rest of the other one. Those two tail loops are where most off-by-one bugs live."
    ],
    solution: String.raw`#include <stdio.h>
#include <stdlib.h>
#include <string.h>

/* Return a new malloc'd array with a[0..na) and b[0..nb) merged in
   ascending order. Return NULL when na + nb == 0. The caller frees it. */
int *merge_sorted(const int *a, size_t na, const int *b, size_t nb)
{
    size_t n = na + nb;
    if (n == 0)
        return NULL;

    int *out = malloc(n * sizeof *out);
    if (out == NULL)
        return NULL;

    size_t i = 0, j = 0, k = 0;
    while (i < na && j < nb)
        out[k++] = (a[i] <= b[j]) ? a[i++] : b[j++];
    while (i < na)
        out[k++] = a[i++];
    while (j < nb)
        out[k++] = b[j++];
    return out;
}

static int passed = 0, total = 0;

static void check(const char *name, const int *a, size_t na,
                  const int *b, size_t nb, const int *want, size_t nw)
{
    int *got = merge_sorted(a, na, b, nb);
    int ok;
    if (nw == 0)
        ok = (got == NULL);
    else
        ok = (got != NULL && memcmp(got, want, nw * sizeof *want) == 0);
    total++;
    if (ok)
        passed++;
    else
        printf("FAIL %s\n", name);
    free(got);                      /* free(NULL) is fine */
}

int main(void)
{
    int a1[] = {1, 3, 5}, b1[] = {2, 4, 6}, w1[] = {1, 2, 3, 4, 5, 6};
    check("interleaved", a1, 3, b1, 3, w1, 6);

    int b2[] = {1, 2}, w2[] = {1, 2};
    check("a empty", NULL, 0, b2, 2, w2, 2);

    int a3[] = {4, 9}, w3[] = {4, 9};
    check("b empty", a3, 2, NULL, 0, w3, 2);

    check("both empty", NULL, 0, NULL, 0, NULL, 0);

    int a5[] = {1, 2, 2}, b5[] = {2, 3}, w5[] = {1, 2, 2, 2, 3};
    check("duplicates", a5, 3, b5, 2, w5, 5);

    int a6[] = {-5, 0}, b6[] = {-7, -1, 10}, w6[] = {-7, -5, -1, 0, 10};
    check("negatives", a6, 2, b6, 3, w6, 5);

    int a7[] = {1, 2}, b7[] = {3, 4}, w7[] = {1, 2, 3, 4};
    check("a all smaller", a7, 2, b7, 2, w7, 4);

    int a8[] = {5}, b8[] = {5}, w8[] = {5, 5};
    check("single equal", a8, 1, b8, 1, w8, 2);

    printf("Passed %d/%d tests\n", passed, total);
    return 0;
}`,
    complexity: "O(na + nb) time, O(na + nb) extra space for the returned array",
    explain: "This is the merge step of merge sort. Two indexes walk the inputs; each round copies the smaller front element, so the output stays sorted. Using `<=` takes from `a` first on ties, which keeps the merge stable. A seasoned reader checks four things: the size is `n * sizeof *out` (the `sizeof *out` form stays right if the type changes), the `malloc` result is checked, the empty case returns `NULL` instead of calling `malloc(0)` (whose result is implementation-defined), and ownership is written in the comment: whoever calls `merge_sorted` must `free` the result. Passing `NULL` with length 0 is safe here because the loops never read element 0 of an empty input." },

  { id: "dynalloc-2", title: "Valid parentheses with a growable stack", difficulty: "Medium",
    statement: "Given a string `s` of the characters `()[]{}`, return `true` if every bracket is closed by the same type, in the right order. Use a **heap stack that grows**: start with room for 4 chars, and when it is full, double it with `realloc`. Do not size it from `strlen(s)` up front. Free the stack on **every** return path. The struct `stack` in the starter is a suggested shape.",
    examples: [
      { input: "s = \"()[]{}\"", output: "true" },
      { input: "s = \"([)]\"", output: "false", explain: "`[` is still open when `)` arrives." },
      { input: "s = \"{[]}\"", output: "true" }
    ],
    constraints: ["`0 <= strlen(s) <= 10^4`", "`s` holds only `()[]{}`", "The empty string is valid"],
    starter: String.raw`#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>
#include <string.h>

struct stack {
    char  *data;   /* heap buffer, or NULL before the first push */
    size_t len;    /* chars in use */
    size_t cap;    /* chars allocated */
};

/* Return true if the brackets in s are balanced and properly nested.
   Use a stack that starts at 4 chars and doubles with realloc. */
bool is_valid(const char *s)
{
    /* TODO: push openers; on a closer, pop and compare; free at the end */
    (void)s;
    return false;
}

static int passed = 0, total = 0;

static void check(const char *name, const char *s, bool want)
{
    total++;
    if (is_valid(s) == want)
        passed++;
    else
        printf("FAIL %s\n", name);
}

int main(void)
{
    check("pair", "()", true);
    check("three kinds", "()[]{}", true);
    check("wrong closer", "(]", false);
    check("crossed", "([)]", false);
    check("nested", "{[]}", true);
    check("empty", "", true);
    check("only openers", "(((", false);
    check("only closers", "))", false);
    check("closer first", "]", false);

    /* 600 deep: forces the stack to grow many times */
    size_t half = 600;
    char *deep = malloc(2 * half + 1);
    if (deep == NULL)
        return 1;
    memset(deep, '(', half);
    memset(deep + half, ')', half);
    deep[2 * half] = '\0';
    check("600 deep", deep, true);
    free(deep);

    printf("Passed %d/%d tests\n", passed, total);
    return 0;
}`,
    tests: 10,
    hints: [
      "Write a small `push` helper: if `len == cap`, compute `newcap = cap ? 2 * cap : 4`, `realloc` into a **temporary** pointer, and only then assign it back.",
      "For each closer: if the stack is empty, or the top is not the matching opener, the string is invalid. Remember to free before that early return.",
      "At the end the string is valid only if the stack is empty. One `goto done;` or a single exit point keeps the `free` in one place."
    ],
    solution: String.raw`#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>
#include <string.h>

struct stack {
    char  *data;   /* heap buffer, or NULL before the first push */
    size_t len;    /* chars in use */
    size_t cap;    /* chars allocated */
};

static bool push(struct stack *st, char c)
{
    if (st->len == st->cap) {
        size_t newcap = st->cap ? 2 * st->cap : 4;
        char *p = realloc(st->data, newcap);   /* realloc(NULL, n) acts as malloc */
        if (p == NULL)
            return false;                      /* old buffer is still valid */
        st->data = p;
        st->cap = newcap;
    }
    st->data[st->len++] = c;
    return true;
}

static char opener_for(char c)
{
    return c == ')' ? '(' : c == ']' ? '[' : '{';
}

/* Return true if the brackets in s are balanced and properly nested.
   Use a stack that starts at 4 chars and doubles with realloc. */
bool is_valid(const char *s)
{
    struct stack st = {NULL, 0, 0};
    bool ok = true;

    for (; *s != '\0'; s++) {
        char c = *s;
        if (c == '(' || c == '[' || c == '{') {
            if (!push(&st, c)) {
                ok = false;
                break;
            }
        } else if (st.len == 0 || st.data[--st.len] != opener_for(c)) {
            ok = false;
            break;
        }
    }
    if (st.len != 0)
        ok = false;

    free(st.data);          /* one exit point, one free */
    return ok;
}

static int passed = 0, total = 0;

static void check(const char *name, const char *s, bool want)
{
    total++;
    if (is_valid(s) == want)
        passed++;
    else
        printf("FAIL %s\n", name);
}

int main(void)
{
    check("pair", "()", true);
    check("three kinds", "()[]{}", true);
    check("wrong closer", "(]", false);
    check("crossed", "([)]", false);
    check("nested", "{[]}", true);
    check("empty", "", true);
    check("only openers", "(((", false);
    check("only closers", "))", false);
    check("closer first", "]", false);

    /* 600 deep: forces the stack to grow many times */
    size_t half = 600;
    char *deep = malloc(2 * half + 1);
    if (deep == NULL)
        return 1;
    memset(deep, '(', half);
    memset(deep + half, ')', half);
    deep[2 * half] = '\0';
    check("600 deep", deep, true);
    free(deep);

    printf("Passed %d/%d tests\n", passed, total);
    return 0;
}`,
    complexity: "O(n) time (doubling makes each push O(1) amortised), O(n) space for the stack",
    explain: "Every opener is pushed; every closer must match the most recent unmatched opener, which is exactly the top of a stack. The string is valid only if no closer fails and the stack ends empty. The dynalloc lessons are in `push`: `realloc` goes into a temporary `p`, because writing `st->data = realloc(st->data, n)` loses (leaks) the old buffer when `realloc` returns `NULL`. `realloc(NULL, n)` behaves like `malloc(n)`, so the first push needs no special case. Doubling, not growing by 1, keeps the total copying linear. A seasoned reader also checks the exits: the loop uses `break` instead of `return`, so the single `free(st.data)` runs on every path, and `free(NULL)` is safe when nothing was ever pushed. Note `st.len == 0` is tested before `--st.len`, so an unsigned `size_t` never wraps." },

  { id: "dynalloc-3", title: "Summary ranges as heap strings", difficulty: "Medium",
    statement: "Given a sorted array `nums` of **distinct** ints, return the smallest sorted list of ranges that covers every number exactly. A run `a, a+1, ..., b` becomes the string `\"a->b\"`; a lone number becomes `\"a\"`. Return a **malloc'd array of malloc'd strings** and store the number of ranges in `*count`. Each string gets exactly the bytes it needs (measure it first). Return `NULL` with `*count = 0` when `n == 0`. Also write `free_ranges(r, count)`, which frees every string and then the array. If any `malloc` fails, free what you built and return `NULL`.",
    examples: [
      { input: "nums = [0,1,2,4,5,7]", output: "[\"0->2\",\"4->5\",\"7\"]" },
      { input: "nums = [0,2,3,4,6,8,9]", output: "[\"0\",\"2->4\",\"6\",\"8->9\"]" },
      { input: "nums = []", output: "NULL, count = 0" }
    ],
    constraints: ["`0 <= n <= 20`", "`INT_MIN <= nums[i] <= INT_MAX`", "`nums` is sorted ascending with no duplicates"],
    starter: String.raw`#include <stdio.h>
#include <stdlib.h>
#include <string.h>

/* Return a malloc'd array of malloc'd range strings ("a->b" or "a") and
   set *count. Return NULL with *count = 0 when n == 0 or malloc fails. */
char **summary_ranges(const int *nums, int n, int *count)
{
    /* TODO: find each run, measure its text with snprintf(NULL, 0, ...),
       malloc exactly that + 1, then print into it */
    (void)nums; (void)n; (void)count;
    return NULL;
}

/* Free every string, then the array. r may be NULL. */
void free_ranges(char **r, int count)
{
    /* TODO */
    (void)r; (void)count;
}

static int passed = 0, total = 0;

static void check(const char *name, const int *nums, int n,
                  const char *const *want, int nw)
{
    int count = -1;
    char **got = summary_ranges(nums, n, &count);
    int ok = (count == nw) && (nw == 0 ? got == NULL : got != NULL);
    for (int i = 0; ok && i < nw; i++)
        ok = (strcmp(got[i], want[i]) == 0);
    total++;
    if (ok)
        passed++;
    else
        printf("FAIL %s\n", name);
    free_ranges(got, count);
}

int main(void)
{
    int a1[] = {0, 1, 2, 4, 5, 7};
    const char *w1[] = {"0->2", "4->5", "7"};
    check("example", a1, 6, w1, 3);

    int a2[] = {0, 2, 3, 4, 6, 8, 9};
    const char *w2[] = {"0", "2->4", "6", "8->9"};
    check("starts with a single", a2, 7, w2, 4);

    check("empty", NULL, 0, NULL, 0);

    int a4[] = {-1};
    const char *w4[] = {"-1"};
    check("one negative", a4, 1, w4, 1);

    int a5[] = {1, 3, 5};
    const char *w5[] = {"1", "3", "5"};
    check("all singles", a5, 3, w5, 3);

    int a6[] = {5, 6, 7, 8};
    const char *w6[] = {"5->8"};
    check("one run", a6, 4, w6, 1);

    int a7[] = {-3, -2, -1, 0, 1};
    const char *w7[] = {"-3->1"};
    check("run through zero", a7, 5, w7, 1);

    int a8[] = {-2147483647 - 1, -2147483647, 2147483647};
    const char *w8[] = {"-2147483648->-2147483647", "2147483647"};
    check("int limits", a8, 3, w8, 2);

    printf("Passed %d/%d tests\n", passed, total);
    return 0;
}`,
    tests: 8,
    hints: [
      "There are at most `n` ranges, so one `malloc(n * sizeof(char *))` for the outer array is enough. Fill it with an index `*count`.",
      "For each run: `start = i`, then advance `i` while the next number is exactly one more. Test it as `nums[i + 1] - 1 == nums[i]`: `nums[i] + 1` overflows when `nums[i]` is `INT_MAX`.",
      "`int len = snprintf(NULL, 0, \"%d->%d\", a, b);` returns the length without writing anything. Then `malloc(len + 1)` (the `+ 1` is for the `'\\0'`) and `snprintf(s, len + 1, ...)` for real."
    ],
    solution: String.raw`#include <stdio.h>
#include <stdlib.h>
#include <string.h>

/* Free every string, then the array. r may be NULL. */
void free_ranges(char **r, int count)
{
    if (r == NULL)
        return;
    for (int i = 0; i < count; i++)
        free(r[i]);
    free(r);                          /* the array last: we read r[i] above */
}

/* One heap string for the range a..b, sized exactly. */
static char *range_str(int a, int b)
{
    int len = (a == b) ? snprintf(NULL, 0, "%d", a)
                       : snprintf(NULL, 0, "%d->%d", a, b);
    char *s = malloc((size_t)len + 1);       /* + 1 for the '\0' */
    if (s == NULL)
        return NULL;
    if (a == b)
        snprintf(s, (size_t)len + 1, "%d", a);
    else
        snprintf(s, (size_t)len + 1, "%d->%d", a, b);
    return s;
}

/* Return a malloc'd array of malloc'd range strings ("a->b" or "a") and
   set *count. Return NULL with *count = 0 when n == 0 or malloc fails. */
char **summary_ranges(const int *nums, int n, int *count)
{
    *count = 0;
    if (n == 0)
        return NULL;

    char **out = malloc((size_t)n * sizeof *out);    /* at most n ranges */
    if (out == NULL)
        return NULL;

    int i = 0;
    while (i < n) {
        int start = i;
        while (i + 1 < n && nums[i + 1] - 1 == nums[i])   /* no overflow */
            i++;
        char *s = range_str(nums[start], nums[i]);
        if (s == NULL) {
            free_ranges(out, *count);                 /* undo what we built */
            *count = 0;
            return NULL;
        }
        out[(*count)++] = s;
        i++;
    }
    return out;
}

static int passed = 0, total = 0;

static void check(const char *name, const int *nums, int n,
                  const char *const *want, int nw)
{
    int count = -1;
    char **got = summary_ranges(nums, n, &count);
    int ok = (count == nw) && (nw == 0 ? got == NULL : got != NULL);
    for (int i = 0; ok && i < nw; i++)
        ok = (strcmp(got[i], want[i]) == 0);
    total++;
    if (ok)
        passed++;
    else
        printf("FAIL %s\n", name);
    free_ranges(got, count);
}

int main(void)
{
    int a1[] = {0, 1, 2, 4, 5, 7};
    const char *w1[] = {"0->2", "4->5", "7"};
    check("example", a1, 6, w1, 3);

    int a2[] = {0, 2, 3, 4, 6, 8, 9};
    const char *w2[] = {"0", "2->4", "6", "8->9"};
    check("starts with a single", a2, 7, w2, 4);

    check("empty", NULL, 0, NULL, 0);

    int a4[] = {-1};
    const char *w4[] = {"-1"};
    check("one negative", a4, 1, w4, 1);

    int a5[] = {1, 3, 5};
    const char *w5[] = {"1", "3", "5"};
    check("all singles", a5, 3, w5, 3);

    int a6[] = {5, 6, 7, 8};
    const char *w6[] = {"5->8"};
    check("one run", a6, 4, w6, 1);

    int a7[] = {-3, -2, -1, 0, 1};
    const char *w7[] = {"-3->1"};
    check("run through zero", a7, 5, w7, 1);

    int a8[] = {-2147483647 - 1, -2147483647, 2147483647};
    const char *w8[] = {"-2147483648->-2147483647", "2147483647"};
    check("int limits", a8, 3, w8, 2);

    printf("Passed %d/%d tests\n", passed, total);
    return 0;
}`,
    complexity: "O(n) time; O(n) heap for the array plus the bytes of the strings",
    explain: "The algorithm is a simple scan: each run of consecutive numbers ends where the next number is not one bigger. The dynalloc lesson is in the shape of the result: a `char **` points to a heap array of `char *`, and each of those points to its own heap string, so there are `count + 1` blocks to free, strings first and the array last. `snprintf(NULL, 0, ...)` is the standard way to measure formatted text before allocating: it returns the length it **would** write, and `+ 1` makes room for the terminating `'\\0'` (forgetting it is the classic one-byte heap overflow). The outer array is sized for the worst case of `n` ranges; a `realloc` to shrink it is optional. A seasoned reader spots two more things: on a failed string allocation the code frees the strings already made and the array, so nothing leaks; and the run test is `nums[i + 1] - 1 == nums[i]` because `nums[i] + 1` is signed overflow (undefined behaviour) when `nums[i]` is `INT_MAX`, which the last test includes. The literal `-2147483647 - 1` is how you write `INT_MIN` without `limits.h`, because `2147483648` alone does not fit in an `int`." }
]);
