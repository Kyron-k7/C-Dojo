Dojo.section({
  id: "cond", order: 4, track: "basics",
  title: "Conditions",
  blurb: "How C really decides: any non-zero value is true, comparisons are plain ints, && and || stop early, and a handful of precedence and conversion traps catch everyone once.",
  quiz: [
    { kind: "predict",
      q: "What does this print?",
      code: String.raw`#include <stdio.h>
int main(void) {
    int x = 5;
    if (x = 0)
        puts("zero");
    else
        puts("nonzero");
    printf("%d\n", x);
}`,
      opts: ["`zero` then `0`", "`nonzero` then `5`", "`zero` then `5`", "`nonzero` then `0`"],
      a: 3,
      why: "`x = 0` is an assignment, not a comparison. It stores 0 in `x`, and the value of the whole expression is 0, which is false. So the `else` runs, and `x` is now 0. gcc warns: \"suggest parentheses around assignment used as truth value\"." },
    { kind: "predict",
      q: "What does this print?",
      code: String.raw`#include <stdio.h>
int main(void) {
    printf("%d %d\n", 3 > 2 > 1, !!42);
}`,
      opts: ["`1 1`", "`0 1`", "`1 42`", "`0 42`"],
      a: 1,
      why: "Comparisons are evaluated left to right and produce an `int` 0 or 1. `3 > 2` is 1, then `1 > 1` is 0. `!42` is 0 and `!0` is 1, so `!!42` is 1: double negation normalises any value to 0 or 1." },
    { kind: "predict",
      q: "What does this print?",
      code: String.raw`#include <stdio.h>
int main(void) {
    int n = 2;
    switch (n) {
    case 1: printf("one ");
    case 2: printf("two ");
    case 3: printf("three ");
    default: printf("other");
    }
}`,
      opts: ["`two `", "`two three other`", "`one two three other`", "`two other`"],
      a: 1,
      why: "`switch` jumps to the matching label and then keeps running straight down. Labels are just entry points, not walls. Without `break`, execution falls through `case 3` and `default` too." },
    { kind: "bug",
      q: "The indentation says one thing. What does the code actually do when `a = -1`?",
      code: String.raw`if (a > 0)
    if (b > 0)
        puts("both positive");
else
    puts("a is not positive");`,
      opts: ["Prints `a is not positive`", "Prints `both positive`", "Prints nothing: the `else` belongs to the inner `if`", "Does not compile"],
      a: 2,
      why: "An `else` binds to the nearest unmatched `if`, whatever the indentation. Here that is `if (b > 0)`. With `a = -1` the outer test fails and nothing runs. Braces on every `if` make this impossible." },
    { kind: "eye",
      q: "What does a seasoned programmer notice first?",
      code: String.raw`#define READY 0x04u
if (status & READY == READY)
    start();`,
      opts: ["`READY` should be signed", "`==` binds tighter than `&`, so this is `status & (READY == READY)`, i.e. `status & 1`", "`&` should be `&&`", "Nothing; it tests bit 2"],
      a: 1,
      why: "In C's precedence table `==` sits above the bitwise operators `&`, `^`, `|`. So `READY == READY` is evaluated first (1), and the test becomes `status & 1`: bit 0, not bit 2. Write `(status & READY) == READY`, or just `if (status & READY)`." },
    { kind: "read",
      q: "What does this condition guarantee?",
      code: String.raw`if (p != NULL && p->len > 0)
    process(p);`,
      opts: ["`p->len` is read only when `p` is not NULL, because `&&` stops at the first false operand", "Both sides are always evaluated, so it can crash", "The compiler may evaluate `p->len` first", "It checks that `p` points to a valid object"],
      a: 0,
      why: "`&&` evaluates left to right and skips the right side if the left is false (short-circuit). That order is guaranteed, which makes `p && p->x` the standard null guard. It does not prove `p` is valid, only non-NULL." },
    { kind: "concept",
      q: "You need to test whether two computed `double`s are equal. What do pros write?",
      opts: ["`if (a == b)`", "`if ((int)a == (int)b)`", "`if (fabs(a - b) <= 1e-9 * fmax(fabs(a), fabs(b)))` or a fixed tolerance that fits the problem", "`if (memcmp(&a, &b, sizeof a) == 0)`"],
      a: 2,
      why: "Rounding means two computations of the \"same\" value often differ in the last bits, so `==` and `memcmp` are fragile. Casting to `int` throws away the fraction. Compare the difference against a tolerance, relative for large values." }
  ],
  lesson: [
    { h: "How C decides true and false" },
    { p: "C had no boolean type for its first 27 years, and it still thinks in integers. A condition is any scalar expression: an integer, a floating value or a pointer. **Zero is false. Everything else is true.** A null pointer counts as zero. That is the whole rule, and every idiom in this topic follows from it." },
    { code: String.raw`if (count)        { }   /* same as count != 0 */
if (!count)       { }   /* same as count == 0 */
if (ptr)          { }   /* same as ptr != NULL */
while (*s)        { }   /* until the '\0' terminator */
if (reg & MASK)   { }   /* any bit of MASK set */`,
      caption: "Pros write these short forms constantly. Read them as the long form on the right." },
    { p: "`<stdbool.h>` gives you `bool`, `true` and `false` (keywords in C23). A `bool` holds only 0 or 1: assigning 42 to a `bool` stores 1. But conditions still accept any int, and most existing code uses `int` flags." },
    { h: "Comparisons produce an int" },
    { p: "`==`, `!=`, `<`, `>`, `<=`, `>=`, `!`, `&&` and `||` all produce an `int` that is exactly 0 or 1. You can store it, add it, or index with it. This is why `3 > 2 > 1` is 0: it is `(3 > 2) > 1`, which is `1 > 1`." },
    { code: String.raw`int positives = (a > 0) + (b > 0) + (c > 0);   /* counts, 0..3 */
int sign = (x > 0) - (x < 0);                   /* -1, 0 or 1 */
const char *word[] = { "no", "yes" };
printf("%s\n", word[n % 2 != 0]);               /* index with a comparison */`,
      caption: "Because a comparison is just 0 or 1, it can be used as a number." },
    { h: "= versus ==" },
    { p: "`if (x = 0)` assigns and then tests the assigned value. It compiles, because assignment is an expression. `-Wall` warns about it. When you really mean to assign and test, the convention is a second pair of parentheses, which also silences the warning: `while ((c = getchar()) != EOF)`. Some people write constants on the left (`if (0 == x)`) so a typo becomes a compile error; with warnings on, it is not necessary." },
    { h: "Short-circuit && and ||" },
    { list: [
      "`a && b`: evaluate `a`. If it is false, the result is 0 and `b` is **never evaluated**.",
      "`a || b`: evaluate `a`. If it is true, the result is 1 and `b` is never evaluated.",
      "The left side is fully finished (a sequence point) before the right side starts. This order is guaranteed, unlike the order of function arguments.",
      "Guard idiom: `if (p && p->len > 0)`, `if (i < n && a[i] == key)`, `if (d != 0 && x / d > 3)`. The cheap or protecting test goes first.",
      "Default idiom: `if (!buf || len == 0) return -1;` bails out early on any bad input."
    ] },
    { note: "Side effects on the right of `&&` or `||` may silently not happen: in `if (ready && ++count > 3)`, `count` is only incremented when `ready` is true. Keep side effects out of conditions unless skipping them is the point.", kind: "watch" },
    { h: "The ternary operator" },
    { p: "`cond ? a : b` is an expression, so it can sit where an `if` cannot: in an initialiser, an argument, a return. Only one of `a` and `b` is evaluated. It groups right to left, so a chain reads like an else-if ladder." },
    { code: String.raw`int max = (a > b) ? a : b;
printf("%d item%s\n", n, n == 1 ? "" : "s");
int clamped = v < lo ? lo : v > hi ? hi : v;     /* chain: lo .. hi */
return err ? -1 : 0;`,
      caption: "Use it for small value choices. If either side has side effects or is long, use an `if`." },
    { note: "Both arms are converted to a common type: `n > 0 ? 1u : -1` has type `unsigned int`, so the \"-1\" comes out as 4294967295. Keep both arms the same type.", kind: "watch" },
    { h: "switch: a computed jump" },
    { p: "`switch (expr)` evaluates an integer expression once and jumps to the `case` label with that value, or to `default`. Labels are only entry points; execution continues downward until a `break` (or `return`). That is **fallthrough**. It is a feature when several values share code, and a bug when you forget a `break`." },
    { code: String.raw`switch (cmd) {
case 'r':
case 'R':                   /* stacked labels: both run this */
    read_sensor();
    break;
case 'w': {                 /* braces needed to declare a variable */
    int v = parse();
    write_value(v);
    break;
}
case 'x':
    reset();
    /* fall through */       /* deliberate: tells readers and gcc */
default:
    print_help();
    break;
}`,
      caption: "Stacked labels, a scoped variable, a commented fallthrough, and a default." },
    { list: [
      "Case values must be integer constant expressions (`'a'`, `3`, an `enum` value). No strings, no floats, no ranges (gcc's `case 1 ... 5:` is an extension).",
      "Duplicate case values are a compile error, which makes `switch` on an `enum` safer than an if-chain. `-Wall` also warns when an enum value has no case.",
      "`-Wextra` warns on unmarked fallthrough. A `/* fall through */` comment or `__attribute__((fallthrough));` (C23: `[[fallthrough]];`) marks it as intended.",
      "Compilers turn a dense `switch` into a jump table: one bounds check and one indexed jump, no matter how many cases."
    ] },
    { h: "Dangling else" },
    { p: "An `else` always pairs with the **nearest preceding `if` that has no `else` yet**. The compiler ignores indentation. Code like the quiz example looks like it handles `a <= 0`, but the `else` really belongs to `if (b > 0)`. The fix is braces, and the professional habit is braces on every branch, even one-liners. (The famous 2014 Apple \"goto fail\" bug was a missing-brace bug of the same family.)" },
    { h: "Precedence traps" },
    { table: [
      ["You write", "C reads it as", "You meant"],
      ["`x & MASK == MASK`", "`x & (MASK == MASK)`", "`(x & MASK) == MASK`"],
      ["`x & 1 == 0`", "`x & (1 == 0)`, always 0", "`(x & 1) == 0`"],
      ["`a < b == c < d`", "`(a < b) == (c < d)`", "usually fine, but add parentheses"],
      ["`1 << n + 1`", "`1 << (n + 1)`", "`(1 << n) + 1`?"],
      ["`!x == y`", "`(!x) == y`", "`!(x == y)`?"],
      ["`a || b && c`", "`a || (b && c)`", "parenthesise mixed `&&` / `||`"]
    ] },
    { p: "The rule to remember: arithmetic, then shifts, then comparisons, then `==`, then bitwise `&` `^` `|`, then `&&` `||`, then `?:`, then assignment. The bitwise operators sitting below `==` is a historical accident. Pros simply parenthesise every bit test." },
    { h: "Comparing floats" },
    { list: [
      "`0.1 + 0.2 == 0.3` is false. Two routes to the \"same\" value often differ in the last bits.",
      "Compare with a tolerance: `fabs(a - b) < eps`. Choose `eps` from the problem (0.001 V for a voltage), or use a relative tolerance for values of very different magnitudes.",
      "`<` and `>` are fine, as long as you accept that values within rounding error of the boundary can land either side.",
      "NaN compares false with everything, including itself: `x != x` is true only for NaN. So `if (!(x > 0))` and `if (x <= 0)` differ for NaN."
    ] },
    { h: "Signed versus unsigned comparisons" },
    { p: "When an `int` meets an `unsigned int` (or `size_t`) in a comparison, the `int` is converted to unsigned. A negative value becomes a huge positive one. Two places this bites in real code:" },
    { code: String.raw`int i = -1;
if (i < sizeof buf)       /* false! -1 becomes SIZE_MAX */
    ...

size_t len = strlen(s);   /* 0 for an empty string */
for (size_t i = 0; i < len - 1; i++)   /* len - 1 wraps to SIZE_MAX */
    ...                                 /* reads far past the end */`,
      caption: "Mixed signedness and unsigned underflow. `-Wextra` flags the first; only reading carefully catches the second." },
    { p: "The fix for the second is to move the arithmetic to the side that cannot underflow: `i + 1 < len`." },
    { h: "Branchless idioms you should read at a glance" },
    { table: [
      ["Idiom", "Meaning"],
      ["`x & 1`", "x is odd (for unsigned, or two's complement signed)"],
      ["`!!x`", "normalise to 0 or 1"],
      ["`(x > 0) - (x < 0)`", "sign of x: -1, 0, 1"],
      ["`x && !(x & (x - 1))`", "x (unsigned) is a power of two"],
      ["`flag * value`", "value if flag is 1, else 0"],
      ["`cond ? a : b`", "usually compiled to a conditional move, no jump"],
      ["`(unsigned)(x - lo) <= (unsigned)(hi - lo)`", "lo <= x <= hi with a single compare"]
    ] },
    { note: "Pros read conditions for what they guard. Early returns (`if (!p) return -1;`) at the top of a function are guard clauses: everything below can assume the input is valid. When you see `&&` in a condition, ask which operand protects which. When you see `&` and `==` together, check the parentheses. When you see `size_t` and subtraction, check for underflow.", kind: "eye" },
    { h: "On the STM32" },
    { note: "Most firmware conditions test register bits: `while (!(USART2->SR & USART_SR_TXE)) { }` waits until the transmit register is empty, and `if (!(GPIOC->IDR & (1u << 13)))` detects the Nucleo's blue button, which is **active low** (pressed reads 0). Always parenthesise the `&` and use unsigned masks. A `switch` on a state `enum` is the standard state machine, and a missing `break` there is a real bug class. Avoid `==` on `float` sensor readings: compare against thresholds with hysteresis, like `if (t > 30.5f) fan_on = 1; else if (t < 29.5f) fan_on = 0;`, so the output does not chatter around one value.", kind: "embedded" },
    { note: "Zero is false, everything else is true. Comparisons and logical operators yield int 0 or 1. `=` assigns; `==` compares. `&&` and `||` short-circuit left to right, so put the guard first. `else` binds to the nearest `if`: use braces. `switch` falls through until `break`. `==` binds tighter than `&`: parenthesise bit tests. Never `==` floats. Mixed signed/unsigned comparisons convert to unsigned.", kind: "remember" }
  ],
  task: {
    title: "Decision table",
    goal: "You will write five small decision functions: an if-else ladder, a leap-year rule built from `&&` and `||`, a `switch` with stacked cases, a branchless sign, and a short-circuit null guard. This trains choosing the right construct and reading conditions precisely.",
    steps: [
      "Write `classify(int t)` with an if-else ladder: below 0 is \"freezing\", 0..9 \"cold\", 10..24 \"mild\", 25 and up \"hot\". Test the boundaries.",
      "Write `is_leap(int y)` as a single return: divisible by 4 and not by 100, or divisible by 400.",
      "Write `days_in_month(int m, int y)` with a `switch`: stack the 30-day months on one return, handle February with `is_leap`, and let `default` return 31.",
      "Write `sign(int x)` with no `if`: use the fact that a comparison is 0 or 1.",
      "Write `digit_first(const char *s)` that returns 1 if `s` is not NULL and starts with `'0'`..`'9'`. One expression with `&&`."
    ],
    starter: String.raw`#include <stdio.h>
#include <stddef.h>

static const char *classify(int t)
{
    /* TODO: freezing / cold / mild / hot */
    (void)t;
    return "?";
}

static int is_leap(int y)
{
    /* TODO */
    (void)y;
    return 0;
}

static int days_in_month(int m, int y)
{
    /* TODO: switch on m */
    (void)m; (void)y;
    return 0;
}

static int sign(int x)
{
    /* TODO: -1, 0 or 1 without if */
    (void)x;
    return 0;
}

static int digit_first(const char *s)
{
    /* TODO: guard against NULL with && */
    (void)s;
    return 0;
}

int main(void)
{
    printf("classify: -5=%s 0=%s 15=%s 30=%s\n",
           classify(-5), classify(0), classify(15), classify(30));
    printf("leap: 1900=%d 2000=%d 2023=%d 2024=%d\n",
           is_leap(1900), is_leap(2000), is_leap(2023), is_leap(2024));
    printf("days: feb2023=%d feb2024=%d apr=%d dec=%d\n",
           days_in_month(2, 2023), days_in_month(2, 2024),
           days_in_month(4, 2024), days_in_month(12, 2024));
    printf("sign: -7=%d 0=%d 9=%d\n", sign(-7), sign(0), sign(9));
    printf("digit_first: NULL=%d \"\"=%d \"x1\"=%d \"7up\"=%d\n",
           digit_first(NULL), digit_first(""), digit_first("x1"), digit_first("7up"));
    return 0;
}`,
    expected: String.raw`classify: -5=freezing 0=cold 15=mild 30=hot
leap: 1900=0 2000=1 2023=0 2024=1
days: feb2023=28 feb2024=29 apr=30 dec=31
sign: -7=-1 0=0 9=1
digit_first: NULL=0 ""=0 "x1"=0 "7up"=1`,
    hints: [
      "In an if-else ladder each test can assume all the earlier ones failed, so `else if (t < 10)` already knows `t >= 0`. You never need `t >= 0 && t < 10`.",
      "`return (y % 4 == 0 && y % 100 != 0) || y % 400 == 0;` The parentheses are not required (`&&` binds tighter than `||`) but they make the intent obvious and silence `-Wparentheses`.",
      "For `digit_first`: `return s && s[0] >= '0' && s[0] <= '9';` The `s &&` is evaluated first and stops before `s[0]` is ever read on a NULL pointer. An empty string has `s[0] == '\\0'`, which fails the range test."
    ],
    solution: String.raw`#include <stdio.h>
#include <stddef.h>

static const char *classify(int t)
{
    if (t < 0)
        return "freezing";
    else if (t < 10)
        return "cold";
    else if (t < 25)
        return "mild";
    else
        return "hot";
}

static int is_leap(int y)
{
    return (y % 4 == 0 && y % 100 != 0) || y % 400 == 0;
}

static int days_in_month(int m, int y)
{
    switch (m) {
    case 4: case 6: case 9: case 11:
        return 30;
    case 2:
        return is_leap(y) ? 29 : 28;
    default:
        return 31;
    }
}

static int sign(int x)
{
    return (x > 0) - (x < 0);
}

static int digit_first(const char *s)
{
    return s && s[0] >= '0' && s[0] <= '9';
}

int main(void)
{
    printf("classify: -5=%s 0=%s 15=%s 30=%s\n",
           classify(-5), classify(0), classify(15), classify(30));
    printf("leap: 1900=%d 2000=%d 2023=%d 2024=%d\n",
           is_leap(1900), is_leap(2000), is_leap(2023), is_leap(2024));
    printf("days: feb2023=%d feb2024=%d apr=%d dec=%d\n",
           days_in_month(2, 2023), days_in_month(2, 2024),
           days_in_month(4, 2024), days_in_month(12, 2024));
    printf("sign: -7=%d 0=%d 9=%d\n", sign(-7), sign(0), sign(9));
    printf("digit_first: NULL=%d \"\"=%d \"x1\"=%d \"7up\"=%d\n",
           digit_first(NULL), digit_first(""), digit_first("x1"), digit_first("7up"));
    return 0;
}`,
    explain: "`classify` relies on the ladder: each `else if` only runs when every earlier test failed, so the lower bounds are implicit and there are no gaps or overlaps at 0, 10 and 25. `is_leap` is a direct translation of the Gregorian rule; because comparisons and `&&` / `||` return 0 or 1, the function can return the expression itself. In `days_in_month`, the four 30-day months are stacked labels that share one `return`, February uses a ternary, and `default` covers the seven 31-day months (a production version would also reject `m` outside 1..12). `sign` is branchless: exactly one of `x > 0` and `x < 0` can be 1, so their difference is -1, 0 or 1. `digit_first` is the guard idiom: short-circuit evaluation guarantees `s[0]` is never read when `s` is NULL."
  }
});
