Dojo.problems("funcptr", [
  { id: "funcptr-1", title: "Sort by parity, then value", difficulty: "Easy",
    statement: "Sort an `int` array so that all **even** numbers come first, then all **odd** numbers, and each group is in **ascending** order. The sorting is done by the library `qsort`; your job is the **comparator callback** `cmp_parity`, which `qsort` calls through a function pointer. Negative numbers and `INT_MIN` / `INT_MAX` are in the tests.",
    examples: [
      { input: "a = [3,1,2,4]", output: "[2,4,1,3]" },
      { input: "a = [-3,-2,5,0,-1]", output: "[-2,0,-3,-1,5]", explain: "-3 and -1 are odd too" },
      { input: "a = [INT_MIN, INT_MAX, 0, -1]", output: "[INT_MIN, 0, -1, INT_MAX]" }
    ],
    constraints: ["`0 <= n <= 8` in the tests", "Any `int` value, including `INT_MIN` and `INT_MAX`", "Return negative / zero / positive like every `qsort` comparator"],
    starter: String.raw`#include <stdio.h>
#include <stdlib.h>
#include <limits.h>

/* qsort comparator: evens before odds, then ascending value. */
int cmp_parity(const void *a, const void *b)
{
    /* TODO: read the two ints, compare parity first, then value. */
    (void)a;
    (void)b;
    return 0;
}

void sort_parity(int *a, size_t n)
{
    qsort(a, n, sizeof *a, cmp_parity);   /* cmp_parity is passed as a function pointer */
}

typedef struct { int in[8]; int want[8]; size_t n; } Case;

int main(void)
{
    static const Case cases[] = {
        { { 3, 1, 2, 4 },                  { 2, 4, 1, 3 },                  4 },
        { { 0 },                           { 0 },                           0 },
        { { 7 },                           { 7 },                           1 },
        { { -3, -2, 5, 0, -1 },            { -2, 0, -3, -1, 5 },            5 },
        { { INT_MIN, INT_MAX, 0, -1 },     { INT_MIN, 0, -1, INT_MAX },     4 },
        { { 1, 2, 1, 2 },                  { 2, 2, 1, 1 },                  4 },
        { { 9, 7, 5 },                     { 5, 7, 9 },                     3 },
        { { 10, 8, 6, 4 },                 { 4, 6, 8, 10 },                 4 },
    };
    int n = (int)(sizeof cases / sizeof cases[0]), pass = 0;
    for (int i = 0; i < n; i++) {
        int a[8];
        size_t len = cases[i].n;
        for (size_t k = 0; k < len; k++)
            a[k] = cases[i].in[k];
        sort_parity(a, len);
        int ok = 1;
        for (size_t k = 0; k < len; k++)
            if (a[k] != cases[i].want[k])
                ok = 0;
        if (ok) pass++;
        else printf("FAIL case %d\n", i + 1);
    }
    printf("Passed %d/%d tests\n", pass, n);
    return 0;
}`,
    tests: 8,
    hints: [
      "`qsort` hands you `const void *`. Turn them into values first: `int x = *(const int *)a;`.",
      "Parity: `x % 2 != 0` means odd. Do **not** test `x % 2 == 1`: in C, `-3 % 2` is `-1`. Map even to 0 and odd to 1; if the parities differ, return `px - py`.",
      "Same parity: do not `return x - y;`, that overflows for `INT_MAX - (-1)`. Use the idiom `return (x > y) - (x < y);`."
    ],
    solution: String.raw`#include <stdio.h>
#include <stdlib.h>
#include <limits.h>

/* qsort comparator: evens before odds, then ascending value. */
int cmp_parity(const void *a, const void *b)
{
    int x = *(const int *)a;
    int y = *(const int *)b;
    int px = x % 2 != 0;            /* 1 for odd, also for negative odd */
    int py = y % 2 != 0;
    if (px != py)
        return px - py;             /* even (0) sorts before odd (1) */
    return (x > y) - (x < y);       /* -1, 0 or 1, never overflows */
}

void sort_parity(int *a, size_t n)
{
    qsort(a, n, sizeof *a, cmp_parity);   /* cmp_parity is passed as a function pointer */
}

typedef struct { int in[8]; int want[8]; size_t n; } Case;

int main(void)
{
    static const Case cases[] = {
        { { 3, 1, 2, 4 },                  { 2, 4, 1, 3 },                  4 },
        { { 0 },                           { 0 },                           0 },
        { { 7 },                           { 7 },                           1 },
        { { -3, -2, 5, 0, -1 },            { -2, 0, -3, -1, 5 },            5 },
        { { INT_MIN, INT_MAX, 0, -1 },     { INT_MIN, 0, -1, INT_MAX },     4 },
        { { 1, 2, 1, 2 },                  { 2, 2, 1, 1 },                  4 },
        { { 9, 7, 5 },                     { 5, 7, 9 },                     3 },
        { { 10, 8, 6, 4 },                 { 4, 6, 8, 10 },                 4 },
    };
    int n = (int)(sizeof cases / sizeof cases[0]), pass = 0;
    for (int i = 0; i < n; i++) {
        int a[8];
        size_t len = cases[i].n;
        for (size_t k = 0; k < len; k++)
            a[k] = cases[i].in[k];
        sort_parity(a, len);
        int ok = 1;
        for (size_t k = 0; k < len; k++)
            if (a[k] != cases[i].want[k])
                ok = 0;
        if (ok) pass++;
        else printf("FAIL case %d\n", i + 1);
    }
    printf("Passed %d/%d tests\n", pass, n);
    return 0;
}`,
    complexity: "O(n log n) time, O(1) extra space in our code (qsort may use some stack)",
    explain: "`qsort` knows how to sort anything because it never looks at your data: it only swaps blocks of `size` bytes and asks your comparator, through a function pointer, which of two elements comes first. A compound ordering is written as a chain of tie-breakers: compare the most important key (parity), and only when it is equal fall through to the next key (value). Two classic traps sit in this one comparator. First, `x % 2 == 1` misses negative odd numbers, because C's `%` keeps the sign of the left operand, so `-3 % 2 == -1`; testing `!= 0` is correct for both signs. Second, `return x - y;` looks neat but overflows for values far apart (`INT_MAX - (-1)`), which is undefined behaviour and can flip the order; `(x > y) - (x < y)` is the pro idiom. A seasoned reader also notices that the comparator must be consistent (if a < b and b < c then a < c), or `qsort` may misbehave." },

  { id: "funcptr-2", title: "Evaluate reverse Polish notation", difficulty: "Medium",
    statement: "Evaluate an arithmetic expression in **reverse Polish notation** (postfix). Each token is an integer (it may be negative, like `\"-11\"`) or one of the operators `+ - * / %`. An operator pops two values, applies itself, and pushes the result. Division and remainder truncate toward zero, as C does. The operators live in a **dispatch table** `OPS[]` of `{ symbol, function pointer }` pairs. Write `lookup(tok)`, which returns the matching function pointer or `NULL` for a number, and `eval_rpn`, which must call operators only through that pointer: no `switch` on the operator.",
    examples: [
      { input: "tokens = [\"2\",\"1\",\"+\",\"3\",\"*\"]", output: "9", explain: "(2 + 1) * 3" },
      { input: "tokens = [\"4\",\"13\",\"5\",\"/\",\"+\"]", output: "6", explain: "4 + 13 / 5 = 4 + 2" },
      { input: "tokens = [\"-7\",\"2\",\"/\"]", output: "-3", explain: "truncation toward zero" }
    ],
    constraints: ["`1 <= n <= 64`", "The expression is always valid; no division by zero", "All intermediate values fit in `int`"],
    starter: String.raw`#include <stdio.h>
#include <stdlib.h>
#include <string.h>

typedef int (*BinOp)(int, int);

static int op_add(int a, int b) { return a + b; }
static int op_sub(int a, int b) { return a - b; }
static int op_mul(int a, int b) { return a * b; }
static int op_div(int a, int b) { return a / b; }
static int op_mod(int a, int b) { return a % b; }

typedef struct { char sym; BinOp fn; } OpEntry;

const OpEntry OPS[] = {
    { '+', op_add }, { '-', op_sub }, { '*', op_mul }, { '/', op_div }, { '%', op_mod },
};
#define NOPS (sizeof OPS / sizeof OPS[0])

/* Return the function for an operator token, or NULL if tok is a number. */
BinOp lookup(const char *tok)
{
    /* TODO: an operator token is exactly one character long and is in OPS. */
    (void)tok;
    return NULL;
}

int eval_rpn(const char *const *tokens, int n)
{
    /* TODO: int stack[64]; numbers are pushed (atoi), operators pop b then a
       and push fn(a, b). */
    (void)tokens;
    (void)n;
    return 0;
}

int main(void)
{
    static const char *t1[] = { "2", "1", "+", "3", "*" };
    static const char *t2[] = { "4", "13", "5", "/", "+" };
    static const char *t3[] = { "10", "6", "9", "3", "+", "-11", "*", "/", "*", "17", "+", "5", "+" };
    static const char *t4[] = { "-7", "2", "/" };
    static const char *t5[] = { "5" };
    static const char *t6[] = { "3", "-4", "-" };
    static const char *t7[] = { "2", "3", "4", "*", "+", "5", "%" };
    static const char *t8[] = { "100", "7", "%", "3", "-" };
    static const struct { const char *const *t; int n; int want; } cases[] = {
        { t1, 5, 9 }, { t2, 5, 6 }, { t3, 13, 22 }, { t4, 3, -3 },
        { t5, 1, 5 }, { t6, 3, 7 }, { t7, 7, 4 },   { t8, 5, -1 },
    };
    int n = (int)(sizeof cases / sizeof cases[0]), pass = 0;
    for (int i = 0; i < n; i++) {
        int got = eval_rpn(cases[i].t, cases[i].n);
        if (got == cases[i].want) pass++;
        else printf("FAIL case %d: got %d, want %d\n", i + 1, got, cases[i].want);
    }
    printf("Passed %d/%d tests\n", pass, n);
    return 0;
}`,
    tests: 8,
    hints: [
      "In `lookup`: if `tok[0] == '\\0'` or `tok[1] != '\\0'`, it is not a one-character token, so return `NULL`. That is how `\"-11\"` stays a number while `\"-\"` is an operator. Otherwise loop over `OPS` and return `OPS[i].fn` when `OPS[i].sym == tok[0]`.",
      "In `eval_rpn` keep `int stack[64]; int top = 0;`. For each token: `BinOp fn = lookup(tokens[i]);`. If `fn` is `NULL`, push `atoi(tokens[i])`.",
      "For an operator, pop in the right order: `int b = stack[--top]; int a = stack[--top];` then `stack[top++] = fn(a, b);`. Getting a and b backwards breaks `-`, `/` and `%`."
    ],
    solution: String.raw`#include <stdio.h>
#include <stdlib.h>
#include <string.h>

typedef int (*BinOp)(int, int);

static int op_add(int a, int b) { return a + b; }
static int op_sub(int a, int b) { return a - b; }
static int op_mul(int a, int b) { return a * b; }
static int op_div(int a, int b) { return a / b; }
static int op_mod(int a, int b) { return a % b; }

typedef struct { char sym; BinOp fn; } OpEntry;

const OpEntry OPS[] = {
    { '+', op_add }, { '-', op_sub }, { '*', op_mul }, { '/', op_div }, { '%', op_mod },
};
#define NOPS (sizeof OPS / sizeof OPS[0])

/* Return the function for an operator token, or NULL if tok is a number. */
BinOp lookup(const char *tok)
{
    if (tok[0] == '\0' || tok[1] != '\0')
        return NULL;                     /* not a single character: a number */
    for (size_t i = 0; i < NOPS; i++)
        if (OPS[i].sym == tok[0])
            return OPS[i].fn;
    return NULL;                         /* a one-digit number like "5" */
}

int eval_rpn(const char *const *tokens, int n)
{
    int stack[64];
    int top = 0;
    for (int i = 0; i < n; i++) {
        BinOp fn = lookup(tokens[i]);
        if (fn == NULL) {
            stack[top++] = atoi(tokens[i]);
        } else {
            int b = stack[--top];        /* right operand was pushed last */
            int a = stack[--top];
            stack[top++] = fn(a, b);     /* call through the pointer */
        }
    }
    return stack[top - 1];
}

int main(void)
{
    static const char *t1[] = { "2", "1", "+", "3", "*" };
    static const char *t2[] = { "4", "13", "5", "/", "+" };
    static const char *t3[] = { "10", "6", "9", "3", "+", "-11", "*", "/", "*", "17", "+", "5", "+" };
    static const char *t4[] = { "-7", "2", "/" };
    static const char *t5[] = { "5" };
    static const char *t6[] = { "3", "-4", "-" };
    static const char *t7[] = { "2", "3", "4", "*", "+", "5", "%" };
    static const char *t8[] = { "100", "7", "%", "3", "-" };
    static const struct { const char *const *t; int n; int want; } cases[] = {
        { t1, 5, 9 }, { t2, 5, 6 }, { t3, 13, 22 }, { t4, 3, -3 },
        { t5, 1, 5 }, { t6, 3, 7 }, { t7, 7, 4 },   { t8, 5, -1 },
    };
    int n = (int)(sizeof cases / sizeof cases[0]), pass = 0;
    for (int i = 0; i < n; i++) {
        int got = eval_rpn(cases[i].t, cases[i].n);
        if (got == cases[i].want) pass++;
        else printf("FAIL case %d: got %d, want %d\n", i + 1, got, cases[i].want);
    }
    printf("Passed %d/%d tests\n", pass, n);
    return 0;
}`,
    complexity: "O(n) time, O(n) space for the stack",
    explain: "Postfix needs no parentheses and no precedence: a stack does all the work. Numbers are pushed; an operator pops its two operands and pushes the result, so at the end exactly one value is left. The function-pointer part is the **dispatch table**: instead of a `switch` with one case per operator, `OPS[]` maps each symbol to the function that implements it, and `eval_rpn` just calls `fn(a, b)`. Adding a new operator (say `^`) means adding one table row, with no change to the evaluator. A seasoned reader checks three details: the operand order (the right operand is on top, so pop `b` first), the single-character test that keeps `\"-11\"` a number while `\"-\"` is an operator, and that a one-digit number like `\"5\"` is also one character but is not in the table, so `lookup` still returns `NULL`. On the STM32 the same table shape drives a UART command shell: `{ \"led\", cmd_led }, { \"adc\", cmd_adc }` and one loop that looks up the name and calls the handler." },

  { id: "funcptr-3", title: "Generic find_if", difficulty: "Medium",
    statement: "Write a **type-generic** search, like `qsort` and `bsearch` from the standard library: `find_if(base, n, size, pred, ctx)` returns the **index** of the first element for which `pred(element, ctx)` returns nonzero, or `-1` if none does. `base` points to `n` elements of `size` bytes each, of any type. The predicate gets a pointer to the element and the extra `ctx` pointer, which lets the caller pass parameters (a threshold, a name, a counter) without global variables. The tests search `int`, `double` and struct arrays with the same `find_if`.",
    examples: [
      { input: "a = [4,-2,9,0,15,7], pred = is_negative", output: "1" },
      { input: "a = [4,-2,9,0,15,7], pred = greater_than, ctx = &10", output: "4" },
      { input: "a = [4,-2,9,0,15,7], pred = nth_odd, ctx = {k = 2}", output: "4", explain: "the odd values are 9, 15, 7; the second one is at index 4" }
    ],
    constraints: ["`0 <= n <= 10^5`", "`size >= 1`", "Do not call the predicate past the first match"],
    starter: String.raw`#include <stdio.h>
#include <string.h>

typedef int (*Pred)(const void *elem, void *ctx);

/* Index of the first element where pred(elem, ctx) != 0, or -1. */
int find_if(const void *base, size_t n, size_t size, Pred pred, void *ctx)
{
    /* TODO: walk a const unsigned char * through base, size bytes at a time. */
    (void)base;
    (void)n;
    (void)size;
    (void)pred;
    (void)ctx;
    return -1;
}

/* ---- predicates used by the tests ---- */
static int is_negative(const void *e, void *ctx) { (void)ctx; return *(const int *)e < 0; }
static int is_odd(const void *e, void *ctx)      { (void)ctx; return *(const int *)e % 2 != 0; }
static int greater_than(const void *e, void *ctx) { return *(const int *)e > *(const int *)ctx; }
static int at_least_d(const void *e, void *ctx)  { return *(const double *)e >= *(const double *)ctx; }

typedef struct { int k; int seen; } NthCtx;
static int nth_odd(const void *e, void *ctx)
{
    NthCtx *c = ctx;
    if (*(const int *)e % 2 != 0)
        c->seen++;
    return c->seen == c->k;
}

typedef struct { char name[8]; int temp; } Sensor;
static int hotter_than(const void *e, void *ctx) { return ((const Sensor *)e)->temp > *(const int *)ctx; }
static int name_is(const void *e, void *ctx)     { return strcmp(((const Sensor *)e)->name, ctx) == 0; }

int main(void)
{
    static const int a[] = { 4, -2, 9, 0, 15, 7 };
    static const double d[] = { 0.5, 2.5, -1.0 };
    static const Sensor s[] = { { "a", 21 }, { "b", 35 }, { "c", 40 } };
    int ten = 10, hundred = 100, thirty = 30;
    double two = 2.0;
    char cname[] = "c";
    NthCtx nth = { 2, 0 };
    const size_t na = sizeof a / sizeof a[0], nd = sizeof d / sizeof d[0], ns = sizeof s / sizeof s[0];

    int got[9], want[9] = { 1, 4, -1, -1, 2, 1, 2, 4, 1 };
    got[0] = find_if(a, na, sizeof a[0], is_negative, NULL);
    got[1] = find_if(a, na, sizeof a[0], greater_than, &ten);
    got[2] = find_if(a, na, sizeof a[0], greater_than, &hundred);
    got[3] = find_if(a, 0, sizeof a[0], is_negative, NULL);
    got[4] = find_if(a, na, sizeof a[0], is_odd, NULL);
    got[5] = find_if(s, ns, sizeof s[0], hotter_than, &thirty);
    got[6] = find_if(s, ns, sizeof s[0], name_is, cname);
    got[7] = find_if(a, na, sizeof a[0], nth_odd, &nth);
    got[8] = find_if(d, nd, sizeof d[0], at_least_d, &two);

    int n = 9, pass = 0;
    for (int i = 0; i < n; i++) {
        if (got[i] == want[i]) pass++;
        else printf("FAIL case %d: got %d, want %d\n", i + 1, got[i], want[i]);
    }
    printf("Passed %d/%d tests\n", pass, n);
    return 0;
}`,
    tests: 9,
    hints: [
      "You cannot do arithmetic on a `void *` in standard C. Convert once: `const unsigned char *p = base;`. Now `p + size` steps exactly one element.",
      "Loop `for (size_t i = 0; i < n; i++, p += size)` and call the predicate through the pointer: `if (pred(p, ctx)) return (int)i;`.",
      "Return as soon as the predicate is true. The `nth_odd` test counts calls in its `ctx`, so calling it again after the match would give the wrong state."
    ],
    solution: String.raw`#include <stdio.h>
#include <string.h>

typedef int (*Pred)(const void *elem, void *ctx);

/* Index of the first element where pred(elem, ctx) != 0, or -1. */
int find_if(const void *base, size_t n, size_t size, Pred pred, void *ctx)
{
    const unsigned char *p = base;            /* byte pointer: steps by 1 byte */
    for (size_t i = 0; i < n; i++, p += size)
        if (pred(p, ctx))
            return (int)i;
    return -1;
}

/* ---- predicates used by the tests ---- */
static int is_negative(const void *e, void *ctx) { (void)ctx; return *(const int *)e < 0; }
static int is_odd(const void *e, void *ctx)      { (void)ctx; return *(const int *)e % 2 != 0; }
static int greater_than(const void *e, void *ctx) { return *(const int *)e > *(const int *)ctx; }
static int at_least_d(const void *e, void *ctx)  { return *(const double *)e >= *(const double *)ctx; }

typedef struct { int k; int seen; } NthCtx;
static int nth_odd(const void *e, void *ctx)
{
    NthCtx *c = ctx;
    if (*(const int *)e % 2 != 0)
        c->seen++;
    return c->seen == c->k;
}

typedef struct { char name[8]; int temp; } Sensor;
static int hotter_than(const void *e, void *ctx) { return ((const Sensor *)e)->temp > *(const int *)ctx; }
static int name_is(const void *e, void *ctx)     { return strcmp(((const Sensor *)e)->name, ctx) == 0; }

int main(void)
{
    static const int a[] = { 4, -2, 9, 0, 15, 7 };
    static const double d[] = { 0.5, 2.5, -1.0 };
    static const Sensor s[] = { { "a", 21 }, { "b", 35 }, { "c", 40 } };
    int ten = 10, hundred = 100, thirty = 30;
    double two = 2.0;
    char cname[] = "c";
    NthCtx nth = { 2, 0 };
    const size_t na = sizeof a / sizeof a[0], nd = sizeof d / sizeof d[0], ns = sizeof s / sizeof s[0];

    int got[9], want[9] = { 1, 4, -1, -1, 2, 1, 2, 4, 1 };
    got[0] = find_if(a, na, sizeof a[0], is_negative, NULL);
    got[1] = find_if(a, na, sizeof a[0], greater_than, &ten);
    got[2] = find_if(a, na, sizeof a[0], greater_than, &hundred);
    got[3] = find_if(a, 0, sizeof a[0], is_negative, NULL);
    got[4] = find_if(a, na, sizeof a[0], is_odd, NULL);
    got[5] = find_if(s, ns, sizeof s[0], hotter_than, &thirty);
    got[6] = find_if(s, ns, sizeof s[0], name_is, cname);
    got[7] = find_if(a, na, sizeof a[0], nth_odd, &nth);
    got[8] = find_if(d, nd, sizeof d[0], at_least_d, &two);

    int n = 9, pass = 0;
    for (int i = 0; i < n; i++) {
        if (got[i] == want[i]) pass++;
        else printf("FAIL case %d: got %d, want %d\n", i + 1, got[i], want[i]);
    }
    printf("Passed %d/%d tests\n", pass, n);
    return 0;
}`,
    complexity: "O(n) predicate calls, O(1) space",
    explain: "This is the same design as `qsort` and `bsearch`: the algorithm knows only **where** the elements are (`base`), **how many** (`n`) and **how big** (`size`); everything type-specific lives in the callback. The one pointer-arithmetic detail is that `void *` has no element size, so you convert it to `const unsigned char *` and step `size` bytes per element; the predicate then casts back to the real type. The `void *ctx` parameter is what makes callbacks useful in C: since C has no closures, any extra data (a threshold, a name, a counter struct) travels through that pointer instead of a global variable. A seasoned reader notices that `const` is kept all the way (`const void *base` becomes `const unsigned char *p`), that the search stops at the first match (stateful predicates like `nth_odd` depend on it), and that a mismatched cast in a predicate (reading a `double` array as `int`) compiles silently, so the caller must pair the right predicate with the right array. On the STM32, HAL completion callbacks follow the same idea: the callback receives the peripheral handle pointer, which plays the role of `ctx`." }
]);
