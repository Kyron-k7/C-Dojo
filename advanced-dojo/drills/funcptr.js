Dojo.drills("funcptr", {
  intro: "In LeetCode C the function pointer you write most is the `qsort` comparator: many \"sort first, then sweep\" problems start with one. Dispatch tables and state machines show up in parsing problems. Writing a correct comparator in under two minutes is a real speed gain.",
  map: [
    { concept: "Callbacks: `qsort` calls your comparator through a function pointer",
      pattern: "Sort, then sweep",
      problems: ["56. Merge Intervals", "435. Non-overlapping Intervals", "973. K Closest Points to Origin", "1636. Sort Array by Increasing Frequency"],
      move: "`int cmp(const void *pa, const void *pb)` casts to the element type and returns `(a > b) - (a < b)`." },
    { concept: "A comparator can encode any ordering, not just less-than",
      pattern: "Custom ordering",
      problems: ["179. Largest Number", "937. Reorder Data in Log Files", "791. Custom Sort String"],
      move: "Build both candidate orders (for example the two concatenations) and return `strcmp` of them." },
    { concept: "Dispatch tables: an array of function pointers indexed by a code",
      pattern: "Operator lookup",
      problems: ["150. Evaluate Reverse Polish Notation", "224. Basic Calculator", "640. Solve the Equation"],
      move: "`static int (*const op[128])(int, int) = { ['+'] = add, ['-'] = sub };` then `op[(unsigned char)c](a, b)`." },
    { concept: "State machines: one function per state, the table indexed by the state enum",
      pattern: "Finite automaton parsing",
      problems: ["65. Valid Number", "8. String to Integer (atoi)", "393. UTF-8 Validation"],
      move: "`st = step[st](*s);` for each character, and accept only if the final state is an accepting one." },
    { concept: "Library search through a comparator",
      pattern: "Binary search with `bsearch`",
      problems: ["704. Binary Search", "349. Intersection of Two Arrays"],
      move: "Sort once with `qsort(a, n, sizeof *a, cmp)`, then `bsearch(&key, a, n, sizeof *a, cmp)` with the same comparator." }
  ],
  drills: [
    { id: "funcptr-d1",
      title: "Interval comparator for qsort",
      minutes: 4,
      prompt: "With `typedef struct { int start, end; } Interval;`, write `int cmp_start(const void *pa, const void *pb)` that orders intervals by `start`, then by `end`, without subtracting (so `INT_MIN` cannot overflow). This is the first line of LeetCode 56. Merge Intervals and 435. Non-overlapping Intervals. In `main`, sort `{8,10} {1,3} {15,18} {2,6} {INT_MIN,0} {1,2}` with `qsort` and check the result is `{INT_MIN,0} {1,2} {1,3} {2,6} {8,10} {15,18}`. Print `OK`.",
      solution: String.raw`#include <stdio.h>
#include <stdlib.h>
#include <limits.h>

typedef struct { int start, end; } Interval;

int cmp_start(const void *pa, const void *pb)
{
    const Interval *a = pa, *b = pb;
    if (a->start != b->start)
        return (a->start > b->start) - (a->start < b->start);
    return (a->end > b->end) - (a->end < b->end);
}

int main(void)
{
    Interval v[] = { {8, 10}, {1, 3}, {15, 18}, {2, 6}, {INT_MIN, 0}, {1, 2} };
    const Interval want[] = { {INT_MIN, 0}, {1, 2}, {1, 3}, {2, 6}, {8, 10}, {15, 18} };
    size_t n = sizeof v / sizeof v[0];

    qsort(v, n, sizeof v[0], cmp_start);

    int ok = 1;
    for (size_t i = 0; i < n; i++)
        if (v[i].start != want[i].start || v[i].end != want[i].end)
            ok = 0;
    if (ok)
        printf("OK\n");
    return ok ? 0 : 1;
}`,
      tip: "`return a->start - b->start;` looks shorter but overflows when the values are far apart (INT_MIN minus anything positive), and LeetCode test data loves those values. `(a > b) - (a < b)` is the safe three-way compare; make it automatic." },
    { id: "funcptr-d2",
      title: "Largest number: a comparator on concatenations",
      minutes: 7,
      prompt: "Write `int cmp_concat(const void *pa, const void *pb)` for non-negative `int`s that puts `a` before `b` when the decimal string `ab` is larger than `ba` (build both with `snprintf` and compare with `strcmp`). Then write `void largest_number(int *a, int n, char *out, size_t cap)` that sorts with it, concatenates the numbers into `out`, and turns a leading `0` into just `\"0\"` (LeetCode 179. Largest Number). In `main`, check `{10,2}` gives \"210\", `{3,30,34,5,9}` gives \"9534330\" and `{0,0}` gives \"0\". Print `OK`.",
      solution: String.raw`#include <stdio.h>
#include <stdlib.h>
#include <string.h>

int cmp_concat(const void *pa, const void *pb)
{
    int a = *(const int *)pa, b = *(const int *)pb;
    char ab[24], ba[24];
    snprintf(ab, sizeof ab, "%d%d", a, b);
    snprintf(ba, sizeof ba, "%d%d", b, a);
    return strcmp(ba, ab);       /* negative when ab is bigger: a first */
}

void largest_number(int *a, int n, char *out, size_t cap)
{
    qsort(a, (size_t)n, sizeof a[0], cmp_concat);
    size_t len = 0;
    out[0] = '\0';
    for (int i = 0; i < n; i++) {
        int w = snprintf(out + len, cap - len, "%d", a[i]);
        if (w < 0 || (size_t)w >= cap - len)
            return;              /* out of room */
        len += (size_t)w;
    }
    if (out[0] == '0')
        out[1] = '\0';           /* "00" -> "0" */
}

int main(void)
{
    char buf[64];
    int a[] = { 10, 2 };
    int b[] = { 3, 30, 34, 5, 9 };
    int c[] = { 0, 0 };
    int ok = 1;

    largest_number(a, 2, buf, sizeof buf);
    ok = ok && strcmp(buf, "210") == 0;
    largest_number(b, 5, buf, sizeof buf);
    ok = ok && strcmp(buf, "9534330") == 0;
    largest_number(c, 2, buf, sizeof buf);
    ok = ok && strcmp(buf, "0") == 0;

    if (ok)
        printf("OK\n");
    return ok ? 0 : 1;
}`,
      tip: "Get the sign right by saying it out loud: \"negative means a goes first\". The two strings have equal length, so `strcmp` compares them as numbers, which is why this trick works without converting back to integers." },
    { id: "funcptr-d3",
      title: "Number validator as a function-pointer state machine",
      minutes: 10,
      prompt: "Accept strings matching: optional `+` or `-`, one or more digits, then optionally a `.` followed by one or more digits (so \"1.\" and \".5\" are rejected). Define `enum state { S_START, S_SIGN, S_INT, S_DOT, S_FRAC, S_ERR, N_STATES };`, one function `enum state on_xxx(char c)` per state, and a `static const` table of `N_STATES` function pointers. Write `bool is_number(const char *s)` that runs `st = step[st](*s)` per character and accepts in `S_INT` or `S_FRAC`. This is a cut-down LeetCode 65. Valid Number, and the same machine shape as 8. String to Integer (atoi). In `main`, check \"0\", \"-12\", \"+3.14\" are accepted and \"\", \"+\", \"1.\", \".5\", \"1.2.3\", \"12a\" are rejected. Print `OK`.",
      solution: String.raw`#include <stdio.h>
#include <stdbool.h>

enum state { S_START, S_SIGN, S_INT, S_DOT, S_FRAC, S_ERR, N_STATES };
typedef enum state (*step_fn)(char c);

static bool is_digit(char c) { return c >= '0' && c <= '9'; }

static enum state on_start(char c)
{
    if (c == '+' || c == '-')
        return S_SIGN;
    return is_digit(c) ? S_INT : S_ERR;
}
static enum state on_sign(char c) { return is_digit(c) ? S_INT : S_ERR; }
static enum state on_int(char c)
{
    if (is_digit(c))
        return S_INT;
    return c == '.' ? S_DOT : S_ERR;
}
static enum state on_dot(char c)  { return is_digit(c) ? S_FRAC : S_ERR; }
static enum state on_frac(char c) { return is_digit(c) ? S_FRAC : S_ERR; }
static enum state on_err(char c)  { (void)c; return S_ERR; }

static const step_fn step[N_STATES] = {
    [S_START] = on_start, [S_SIGN] = on_sign, [S_INT] = on_int,
    [S_DOT] = on_dot, [S_FRAC] = on_frac, [S_ERR] = on_err
};

bool is_number(const char *s)
{
    enum state st = S_START;
    for (; *s != '\0'; s++) {
        st = step[st](*s);
        if (st == S_ERR)
            return false;
    }
    return st == S_INT || st == S_FRAC;
}

int main(void)
{
    const char *good[] = { "0", "-12", "+3.14" };
    const char *bad[]  = { "", "+", "1.", ".5", "1.2.3", "12a" };
    int ok = 1;
    for (int i = 0; i < 3; i++)
        if (!is_number(good[i])) ok = 0;
    for (int i = 0; i < 6; i++)
        if (is_number(bad[i])) ok = 0;
    if (ok)
        printf("OK\n");
    return ok ? 0 : 1;
}`,
      tip: "Designated initialisers `[S_INT] = on_int` tie each slot to its enum value, so reordering the enum cannot silently shift the table. To extend it to the full 65. Valid Number you only add states (exponent, exponent sign) and their functions; `is_number` does not change." }
  ]
});
