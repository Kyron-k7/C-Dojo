Dojo.section({
  id: "forloops", order: 6, track: "basics",
  title: "For loops",
  blurb: "The exact order a `for` loop runs in, half-open ranges, unsigned counters going down, nested-loop cost, and the `for (;;)` that runs every firmware.",
  quiz: [
    { kind: "predict",
      q: "What does this print?",
      code: String.raw`#include <stdio.h>
int main(void) {
    int i;
    for (i = 0; i < 5; i += 2)
        ;
    printf("%d\n", i);
}`,
      opts: ["`4`", "`5`", "`6`", "Compile error: empty loop body"],
      a: 2,
      why: "`i` takes 0, 2, 4 in the body. After the body with 4, the step makes it 6, the test `6 < 5` fails, and the loop ends. The counter always ends at the first value that failed the test. The lone `;` is a legal empty body." },
    { kind: "predict",
      q: "What does this print?",
      code: String.raw`#include <stdio.h>
int main(void) {
    int count = 0;
    for (int i = 0; i < 4; i++)
        for (int j = i; j < 4; j++)
            count++;
    printf("%d\n", count);
}`,
      opts: ["`10`", "`16`", "`6`", "`4`"],
      a: 0,
      why: "The inner loop runs 4, 3, 2, 1 times as `i` goes 0..3: 4 + 3 + 2 + 1 = 10. In general it is n(n+1)/2, which still grows like n squared." },
    { kind: "predict",
      q: "What does this print? (gcc warns about it with `-Wextra`)",
      code: String.raw`#include <stdio.h>
#include <stddef.h>
int main(void) {
    int a = -1;
    size_t n = 3;
    if (a < n) puts("less");
    else       puts("not less");
}`,
      opts: ["`less`", "`not less`", "Compile error", "Undefined behaviour"],
      a: 1,
      why: "When `int` meets `size_t` in a comparison, the `int` is converted to `size_t`. -1 becomes the largest `size_t` value, which is not less than 3. That is why `-Wsign-compare` warns about `for (int i = 0; i < n; i++)` when `n` is a `size_t`." },
    { kind: "bug",
      q: "What is wrong with this reverse loop?",
      code: String.raw`int arr[5] = {1, 2, 3, 4, 5};
for (size_t i = 4; i >= 0; i--)
    printf("%d ", arr[i]);`,
      opts: ["It skips `arr[0]`", "Nothing; it prints `5 4 3 2 1`", "It starts one past the end", "`i >= 0` is always true for an unsigned type; after 0, `i` wraps to a huge value and reads far out of bounds"],
      a: 3,
      why: "A `size_t` can never be negative, so the condition is always true (gcc warns: comparison is always true). `0 - 1` wraps to `SIZE_MAX`, and `arr[SIZE_MAX]` is far outside the array. Use `for (size_t i = n; i-- > 0;)` instead." },
    { kind: "eye",
      q: "What does a seasoned programmer notice first?",
      code: String.raw`int buf[10];
for (int i = 0; i <= 10; i++)
    buf[i] = 0;`,
      opts: ["`buf` should be `unsigned`", "Should use `memset`", "`<=` makes it run 11 times; `buf[10]` is one past the end", "`i` should be declared before the loop"],
      a: 2,
      why: "An array of 10 has valid indices 0..9. The idiom is `i < N`, a half-open range that runs exactly N times. `<= N` with an index is the classic off-by-one that writes one element past the end." },
    { kind: "read",
      q: "Which indices does this loop visit, in order? (`n` is a `size_t` greater than 0)",
      code: String.raw`for (size_t i = n; i-- > 0; )
    visit(i);`,
      opts: ["`n` down to `1`", "`n - 1` down to `1`", "None; the loop never runs", "`n - 1` down to `0`"],
      a: 3,
      why: "The test `i-- > 0` compares the old value, then decrements. With `i == n` the test passes and the body sees `n - 1`. With `i == 1` it passes and the body sees 0. With `i == 0` it fails and the loop stops, so it never needs a negative value." },
    { kind: "concept",
      q: "In `for (init; cond; step) body`, where does `continue` jump to?",
      opts: ["Back to `init`", "To `step`, then `cond`", "To `cond`, skipping `step`", "Out of the loop"],
      a: 1,
      why: "`continue` ends the current pass of the body. In a `for` loop the step still runs before the next test, which is why `continue` cannot accidentally skip the `i++`. In a `while` loop with the increment at the bottom of the body, it can." }
  ],
  lesson: [
    { h: "Why for exists" },
    { p: "A `for` loop is a `while` loop with the three pieces of counting gathered on one line: where to start, when to stop, how to move. A reader sees the whole range at a glance without hunting through the body for the `i++`. That is its only purpose, and it is why pros read the header first and the body second." },
    { code: String.raw`for (int i = 0; i < n; i++) {
    sum += a[i];
}

/* is the same as (except for continue, see below) */
{
    int i = 0;
    while (i < n) {
        sum += a[i];
        i++;
    }
}`,
      caption: "The outer braces in the `while` version show the scope of `i`: it ends with the loop." },
    { h: "The exact execution order" },
    { diagram: String.raw`for ( init ; cond ; step )  body

        +--------+
        |  init  |   runs once
        +--------+
            |
            v
        +--------+   false
   +--->|  cond  |----------> loop ends
   |    +--------+
   |        | true
   |        v
   |    +--------+
   |    |  body  |   continue jumps to step
   |    +--------+   break jumps out
   |        |
   |        v
   |    +--------+
   +----|  step  |
        +--------+`,
      caption: "The test runs before every pass, including the first. If it is false at the start, the body runs zero times." },
    { list: [
      "`init` runs exactly once. In C99 and later it may declare variables.",
      "`cond` runs before every pass. A missing `cond` means \"true forever\".",
      "`step` runs after every pass of the body, including passes ended by `continue`.",
      "After the loop, the counter holds the first value that failed the test, not the last value the body saw. For `for (i = 0; i < 5; i += 2)` that is 6."
    ] },
    { h: "Loop variable scope (C99)" },
    { p: "`for (int i = 0; ...)` declares `i` inside the loop. It does not exist after the closing brace, so it cannot leak into later code or be reused by mistake. Old C89 code declares `int i;` at the top of the function, which you will still see in vendor drivers. If you need the final value (for example, \"where did the search stop?\"), declare the counter before the loop on purpose." },
    { h: "Half-open ranges and off-by-one" },
    { p: "C indexes from 0, so an array of `N` elements has indices 0 to N-1. The pro idiom is the **half-open range** `[0, N)`: start included, end excluded, written `i < N`. It runs exactly `N - 0` times, an empty range is simply `start == end`, and two ranges `[a, b)` and `[b, c)` join without overlap. Almost every off-by-one bug comes from mixing in a closed range `[0, N]`." },
    { table: [
      ["Header", "Runs", "Values of i", "Verdict"],
      ["`for (i = 0; i < N; i++)`", "N times", "0 .. N-1", "the idiom"],
      ["`for (i = 0; i <= N; i++)`", "N+1 times", "0 .. N", "off by one if `i` indexes an array"],
      ["`for (i = 1; i <= N; i++)`", "N times", "1 .. N", "fine for counting, wrong for indexing"],
      ["`for (i = 0; i < N - 1; i++)`", "N-1 times", "0 .. N-2", "right for pairs `a[i], a[i+1]`; disaster if N is `size_t` and 0"]
    ] },
    { note: "That last row: if `N` is a `size_t` holding 0, then `N - 1` is `SIZE_MAX`, not -1, and the loop runs \"forever\" over memory you do not own. Write `i + 1 < N` instead; it cannot wrap.", kind: "watch" },
    { h: "Signed and unsigned counters" },
    { p: "Sizes in C are `size_t` (what `sizeof` and `strlen` return): unsigned, and as wide as a pointer. When you compare an `int` with a `size_t`, the usual arithmetic conversions turn the `int` into `size_t`. A negative `int` becomes a huge positive number. So `-1 < (size_t)3` is false. gcc warns with `-Wsign-compare` (part of `-Wextra`)." },
    { code: String.raw`size_t n = strlen(s);

for (int i = 0; i < n; i++)     /* warning: comparison of int and size_t */
    ...
for (size_t i = 0; i < n; i++)  /* clean: same type on both sides */
    ...`,
      caption: "Match the counter type to the bound. For array indexes that is `size_t`." },
    { h: "Counting down with an unsigned counter" },
    { p: "Counting down is where unsigned counters bite. `for (size_t i = n - 1; i >= 0; i--)` never stops, because an unsigned value is always `>= 0`, and `0 - 1` wraps around to the maximum. There are two clean forms." },
    { code: String.raw`for (size_t i = n; i-- > 0; )      /* body sees n-1 ... 0 */
    printf("%d ", a[i]);

for (size_t i = n; i > 0; i--)      /* body uses i - 1 */
    printf("%d ", a[i - 1]);`,
      caption: "Both handle `n == 0` correctly: the body runs zero times." },
    { note: "Read `i-- > 0` as \"test the old value, then step down\". It is sometimes written `i --> 0` and jokingly called the \"goes to\" operator. There is no such operator: it is postfix `--` followed by `>`. When you see the step slot empty, look for the change inside the condition.", kind: "eye" },
    { h: "break and continue" },
    { list: [
      "`break` leaves the innermost loop (or `switch`) immediately. The step does not run.",
      "`continue` skips the rest of this pass. In a `for`, the step still runs, then the condition.",
      "Both affect only the **innermost** loop. To leave two nested loops at once, use a flag, a `return` from a helper function, or a `goto` to a label after the loops (accepted style in C for exactly this)."
    ] },
    { code: String.raw`for (int i = 0; i < 10; i++) {
    if (i % 2)  continue;   /* skip odd: i++ still runs */
    if (i > 6)  break;      /* leave the loop at 8      */
    printf("%d ", i);       /* 0 2 4 6                  */
}`,
      caption: "Guard clauses at the top of the body keep the main work unindented." },
    { h: "Nested loops and complexity" },
    { p: "A loop inside a loop multiplies. If the outer runs n times and the inner runs n times, the body runs n * n times: **O(n^2)**. When the inner loop starts at `i + 1` (every pair once), it runs n(n-1)/2 times, which is still O(n^2), because constants do not change the growth. At n = 1000 that is about half a million steps; at n = 100000, five billion." },
    { diagram: String.raw`for (i = 0; i < n; i++)
    for (j = i + 1; j < n; j++)      pairs (i, j) with i < j, n = 5

        j=0  j=1  j=2  j=3  j=4
  i=0    .    x    x    x    x       4
  i=1    .    .    x    x    x       3
  i=2    .    .    .    x    x       2
  i=3    .    .    .    .    x       1
  i=4    .    .    .    .    .       0
                                    --
                                    10 = 5*4/2`,
      caption: "The triangle of pairs. Its area grows with the square of n." },
    { table: [
      ["Loop shape", "Body runs", "Growth"],
      ["one loop over n", "n", "O(n)"],
      ["`for (i = 1; i < n; i *= 2)`", "about log2(n)", "O(log n)"],
      ["two nested loops over n", "n * n", "O(n^2)"],
      ["inner loop from `i + 1`", "n(n-1)/2", "O(n^2)"],
      ["two loops one after another", "n + n", "O(n)"]
    ] },
    { h: "The comma operator" },
    { p: "The comma operator evaluates its left side, throws the result away, then evaluates the right side. Its main honest use is in a `for` header where two variables move together. Do not confuse it with the commas in a declaration (`int i = 0, j = 0`) or between function arguments; those are separators, not the operator." },
    { code: String.raw`for (size_t i = 0, j = n - 1; i < j; i++, j--) {   /* n > 0 assumed */
    int t = a[i];
    a[i] = a[j];
    a[j] = t;
}                                    /* reverses the array in place */`,
      caption: "`i++, j--` is the comma operator. `size_t i = 0, j = n - 1` is a declaration list." },
    { h: "for (;;): the loop that never ends" },
    { p: "All three parts are optional. With no condition, the loop runs until a `break` or `return`. `for (;;)` and `while (1)` mean the same thing. Many embedded codebases prefer `for (;;)` because some old compilers warned \"condition is always true\" on `while (1)`." },
    { h: "Trailer: iterating with a pointer" },
    { p: "Instead of an index you can move a pointer from the first element to **one past the last**. The end pointer is legal to compute and compare, but not to dereference. This is how much library and driver code walks buffers; the pointer arithmetic sections cover it in full." },
    { code: String.raw`int sum = 0;
for (const int *p = a, *end = a + n; p != end; p++)
    sum += *p;`,
      caption: "Same half-open range as `i < n`, written with addresses." },
    { h: "On the STM32" },
    { note: "Every bare-metal `main` ends in a superloop: `for (;;) { poll_uart(); update_leds(); }`, because there is no OS to return to. Watch two classic traps there. First, a delay loop such as `for (int i = 0; i < 100000; i++) {}` does nothing visible, so the optimizer may delete it; use a hardware timer (or `SysTick`) for delays. Second, `for (uint8_t i = 0; i < 256; i++)` never ends: a `uint8_t` wraps from 255 to 0 and is always `< 256`, and gcc warns that the comparison is always true. Use a wider counter, ideally `size_t` or `uint32_t`, which is also the natural word size on the Cortex-M4.", kind: "embedded" },
    { note: "Order: init once, then test, body, step, test... `i < N` for N passes over `[0, N)`. Match counter and bound types (`size_t` with sizes). Count down unsigned with `for (size_t i = n; i-- > 0;)`. `continue` still runs the step. Nested loops multiply: O(n^2). `for (;;)` is the superloop.", kind: "remember" }
  ],
  task: {
    title: "Loop gym",
    goal: "You will write five small loops over the same array, each one drilling a different header shape: a forward half-open loop, an unsigned countdown, a nested pair count, a pointer walk to one past the end, and a body using `break` and `continue`. All of it must compile with zero warnings, which forces you to keep counter types consistent.",
    steps: [
      "Print the array forward with `for (size_t i = 0; i < n; i++)`.",
      "Print it backward with the `i-- > 0` form. Do not use an `int` counter.",
      "Count all pairs `(i, j)` with `i < j` using a nested loop where `j` starts at `i + 1`. Predict the number first: n(n-1)/2.",
      "Sum the array by walking a `const int *p` from `a` to `a + n`.",
      "Find the first value greater than 4 (stop with `break`), then compute the product of all values while skipping the 1s with `continue`."
    ],
    starter: String.raw`#include <stdio.h>
#include <stddef.h>

int main(void)
{
    int a[] = {3, 1, 4, 1, 5, 9};
    size_t n = sizeof a / sizeof a[0];

    printf("forward:");
    /* TODO: i from 0 up to n-1 */
    printf("\n");

    printf("backward:");
    /* TODO: i from n-1 down to 0, size_t counter */
    printf("\n");

    size_t pairs = 0;
    /* TODO: nested loop, j starts at i + 1 */
    printf("pairs (i<j): %zu\n", pairs);

    int sum = 0;
    /* TODO: pointer from a to a + n */
    printf("sum via pointer: %d\n", sum);

    size_t found = n;   /* n means "not found" */
    /* TODO: first value > 4, then break */
    if (found < n)
        printf("first > 4 at index %zu (value %d)\n", found, a[found]);

    int product = 1;
    /* TODO: skip the ones with continue */
    printf("product without ones: %d\n", product);
    return 0;
}`,
    expected: String.raw`forward: 3 1 4 1 5 9
backward: 9 5 1 4 1 3
pairs (i<j): 15
sum via pointer: 23
first > 4 at index 4 (value 5)
product without ones: 540`,
    hints: [
      "Backward: `for (size_t i = n; i-- > 0; ) printf(\" %d\", a[i]);`. The test sees the old value and the body sees it after the decrement.",
      "Pairs: the outer loop is `i < n`, the inner is `for (size_t j = i + 1; j < n; j++) pairs++;`. For n = 6 that is 5 + 4 + 3 + 2 + 1.",
      "Pointer walk: `for (const int *p = a, *end = a + n; p != end; p++) sum += *p;`. For the search, set `found = i;` and then `break;` so the loop stops at the first match."
    ],
    solution: String.raw`#include <stdio.h>
#include <stddef.h>

int main(void)
{
    int a[] = {3, 1, 4, 1, 5, 9};
    size_t n = sizeof a / sizeof a[0];

    printf("forward:");
    for (size_t i = 0; i < n; i++)
        printf(" %d", a[i]);
    printf("\n");

    printf("backward:");
    for (size_t i = n; i-- > 0; )
        printf(" %d", a[i]);
    printf("\n");

    size_t pairs = 0;
    for (size_t i = 0; i < n; i++)
        for (size_t j = i + 1; j < n; j++)
            pairs++;
    printf("pairs (i<j): %zu\n", pairs);

    int sum = 0;
    for (const int *p = a, *end = a + n; p != end; p++)
        sum += *p;
    printf("sum via pointer: %d\n", sum);

    size_t found = n;   /* n means "not found" */
    for (size_t i = 0; i < n; i++) {
        if (a[i] > 4) {
            found = i;
            break;
        }
    }
    if (found < n)
        printf("first > 4 at index %zu (value %d)\n", found, a[found]);

    int product = 1;
    for (size_t i = 0; i < n; i++) {
        if (a[i] == 1)
            continue;
        product *= a[i];
    }
    printf("product without ones: %d\n", product);
    return 0;
}`,
    explain: "Every loop uses `size_t` because `n` is a `size_t`, so there are no sign-compare warnings and no negative values to worry about. The backward loop is the one to memorise: `i-- > 0` tests 6, 5, ... 1 and the body sees 5 down to 0, and with `n == 0` it would run zero times. The pair count is the triangle from the lesson: 5 + 4 + 3 + 2 + 1 = 15 = 6 * 5 / 2. The pointer walk stops at `a + n`, one past the end, which is legal to compare but never dereferenced. The search uses `n` as a \"not found\" marker, a common trick because `n` is never a valid index. The product loop shows that `continue` still runs `i++` in a `for`, so skipping the ones cannot cause an endless loop: 3 * 4 * 5 * 9 = 540."
  }
});
