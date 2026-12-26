Dojo.section({
  id: "whileloops", order: 7, track: "basics",
  title: "While loops",
  blurb: "Loops that run until something happens: `do-while`, loop-and-a-half, reading to `EOF`, `while (*p)` and `while (n--)`, and polling a hardware flag safely.",
  quiz: [
    { kind: "predict",
      q: "What does this print?",
      code: String.raw`#include <stdio.h>
int main(void) {
    int n = 0;
    while (n > 0)
        printf("a");
    do
        printf("b");
    while (n > 0);
    printf("\n");
}`,
      opts: ["`ab`", "Nothing", "`b`", "`a`"],
      a: 2,
      why: "`while` tests first: `0 > 0` is false, so its body runs zero times. `do-while` runs the body first and tests afterwards, so it always runs at least once: `b`." },
    { kind: "predict",
      q: "What does this print?",
      code: String.raw`#include <stdio.h>
int main(void) {
    int n = 3;
    while (n--)
        printf("%d ", n);
    printf("| %d\n", n);
}`,
      opts: ["`3 2 1 | 0`", "`2 1 0 | 0`", "`3 2 1 0 | -1`", "`2 1 0 | -1`"],
      a: 3,
      why: "`n--` tests the old value and then decrements. Tests see 3, 2, 1 (true) and the body sees 2, 1, 0. The last test sees 0 (false) but still decrements, so `n` ends at -1. The loop ran exactly 3 times." },
    { kind: "bug",
      q: "What is wrong with this copy loop?",
      code: String.raw`char c;
while ((c = getchar()) != EOF)
    putchar(c);`,
      opts: ["`c` must be `int`: `getchar` returns 257 different values (every byte plus `EOF`), and a `char` cannot hold them all", "`putchar` needs a `char *`", "`EOF` must be written `'\\0'`", "Nothing; this is the standard idiom"],
      a: 0,
      why: "If `char` is signed (x86), the byte 0xFF becomes -1 and looks like `EOF`, so the copy stops early. If `char` is unsigned (ARM, so your STM32 toolchain), `c` can never equal -1 and the loop never ends. Declare `int c`." },
    { kind: "eye",
      q: "What does a seasoned programmer check first in this driver code?",
      code: String.raw`typedef struct { uint32_t SR; uint32_t DR; } UART_Regs;
#define UART ((UART_Regs *)0x40004400u)

void uart_putc(char c) {
    while (!(UART->SR & (1u << 7))) {}
    UART->DR = (uint32_t)c;
}`,
      opts: ["The loop body should not be empty", "The registers are not `volatile`, so the compiler may read `SR` once and spin forever", "`1u << 7` should be `1 << 7`", "`DR` should be written before waiting"],
      a: 1,
      why: "Nothing in the loop changes `SR` as far as the compiler can see, so with optimisation it may load it once and test that copy forever. `volatile uint32_t SR;` forces a real read from the register on every pass. CMSIS declares every register `volatile` (`__IO`) for exactly this reason." },
    { kind: "read",
      q: "What does this function compute?",
      code: String.raw`size_t f(const char *s)
{
    const char *p = s;
    while (*p)
        p++;
    return (size_t)(p - s);
}`,
      opts: ["The number of spaces in `s`", "The address of the last char", "The length of the string, like `strlen`", "The size of the buffer, like `sizeof`"],
      a: 2,
      why: "`while (*p)` means `while (*p != '\\0')`. `p` stops on the terminator, and `p - s` is the number of chars before it. That is exactly `strlen`." },
    { kind: "predict",
      q: "What does this print?",
      code: String.raw`#include <stdio.h>
int main(void) {
    int x = 10, steps = 0;
    while (x != 1) {
        x = (x % 2) ? 3 * x + 1 : x / 2;
        steps++;
    }
    printf("%d\n", steps);
}`,
      opts: ["`5`", "`6`", "`7`", "It never ends"],
      a: 1,
      why: "The values go 10, 5, 16, 8, 4, 2, 1: six changes, so six steps. A `while` fits here because nobody knows the count in advance; the loop runs until a condition becomes true." },
    { kind: "concept",
      q: "Why does production firmware put a counter or a deadline in a loop like `while (!(SPI1->SR & SPI_SR_RXNE)) {}`?",
      opts: ["To make the loop faster", "Because `while` with an empty body is not valid C", "To give the flag time to settle", "So a dead or misconfigured peripheral returns an error instead of hanging the whole system forever"],
      a: 3,
      why: "If the clock is off, a wire is broken or the flag is never set, a bare poll spins forever and the device locks up. A timeout turns \"hang\" into \"error code\" that the caller can handle, log or retry. A watchdog is the last line of defence, not the plan." }
  ],
  lesson: [
    { h: "When to reach for while" },
    { p: "Use `for` when you know the range: \"for each of the n elements\". Use `while` when you loop **until something happens**: until the input ends, until the string's terminator, until a hardware flag is set, until a number reaches 1. The loop header states the stop condition and nothing else, so the reader asks one question: what in the body makes this condition change?" },
    { diagram: String.raw`while (cond) body;              do body; while (cond);

     +--------+  false               +--------+
 +-->|  cond  |-------> out      +-->|  body  |   runs at least once
 |   +--------+                  |   +--------+
 |       | true                  |       |
 |       v                       |       v
 |   +--------+                  |   +--------+  false
 +---|  body  |             true +---|  cond  |-------> out
     +--------+                      +--------+

  may run 0 times                     runs 1 or more times`,
      caption: "The only difference is where the test sits." },
    { table: [
      ["Loop", "Test happens", "Minimum passes", "Typical use"],
      ["`for (i = 0; i < n; i++)`", "before each pass", "0", "known range, counting"],
      ["`while (cond)`", "before each pass", "0", "until an event: EOF, terminator, flag"],
      ["`do { } while (cond);`", "after each pass", "1", "act first, then decide: retry, digits of 0, menus"],
      ["`for (;;)` / `while (1)`", "never (exit via `break`)", "forever", "superloop, loop-and-a-half"]
    ] },
    { h: "do-while: at least once" },
    { p: "A `do-while` runs the body before testing. Use it when the first pass must happen no matter what. Counting the digits of a number is the classic: 0 has one digit, but `while (v) { d++; v /= 10; }` would say zero. Note the semicolon after `while (cond);` in a `do-while`; it is required there and a bug almost everywhere else." },
    { code: String.raw`int digits(unsigned v)
{
    int d = 0;
    do {
        d++;
        v /= 10;
    } while (v != 0);
    return d;        /* digits(0) == 1, digits(12345) == 5 */
}`,
      caption: "With a plain `while`, 0 would need a special case." },
    { note: "You will see `#define SWAP(a, b) do { ... } while (0)` in macros everywhere. The loop runs exactly once; it exists only so the macro behaves like one statement after an `if` without braces. It is not really a loop.", kind: "eye" },
    { h: "Loop-and-a-half" },
    { p: "Sometimes the natural test is in the **middle** of the work: read a value, stop if it is the end marker, otherwise process it. Forcing that into the header means either reading in two places (before the loop and at the bottom) or a clumsy flag. Pros write an endless loop with one `break` at the decision point." },
    { code: String.raw`for (;;) {
    int v = read_value();
    if (v == 0)          /* the sentinel: 0 means "end of data" */
        break;
    sum += v;
    count++;
}`,
      caption: "One read, one exit, no duplicated code. This is also the shape of a **sentinel loop**: a special value marks the end." },
    { p: "Choose the sentinel so it can never be real data. A temperature of 0 is a real reading, so 0 is a bad sentinel for temperatures; a value like `INT_MIN` or a separate `count` is safer. The `'\\0'` at the end of a string is the most famous sentinel in C." },
    { h: "Reading until EOF: why c is an int" },
    { p: "`getchar()` returns `int`, not `char`. It must be able to return every possible byte value (0 to 255) **and** one extra value, `EOF` (usually -1), meaning \"no more input\". That is 257 values, which do not fit in a `char`." },
    { diagram: String.raw`getchar() returns an int:

   0 ......... 255        -1
  [ any byte value ]     [EOF]       257 distinct values

  char c = getchar();   squeezes them into 256:
    signed char:   byte 0xFF -> -1  == EOF   loop stops early
    unsigned char: EOF -> 255, never == -1   loop never stops`,
      caption: "On x86 `char` is signed, on ARM (STM32) it is unsigned. The bug shows up differently on each." },
    { code: String.raw`int c;                                /* int, always */
while ((c = getchar()) != EOF) {
    if (c == '\n')
        lines++;
    putchar(c);
}`,
      caption: "Assign, then compare the assigned value. The extra parentheses around `c = getchar()` are required: `!=` binds tighter than `=`." },
    { note: "Without those parentheses, `c = getchar() != EOF` stores the result of the comparison (0 or 1) into `c`. The loop still ends at EOF, but you print a stream of `\\x01` bytes instead of the input. Precedence bugs in loop headers are silent.", kind: "watch" },
    { h: "while (*p): walking until the terminator" },
    { p: "A pointer moving through a string until the `'\\0'` is the second most common `while` in C. `while (*p)` reads as \"while the current char is not zero\". Pros combine it with ctype checks to skip things: `while (isspace((unsigned char)*p)) p++;` skips leading spaces in one line. Note that `isspace('\\0')` is false, so it stops at the end too." },
    { code: String.raw`const char *p = line;
while (*p == ' ')            /* skip spaces       */
    p++;
const char *word = p;
while (*p && *p != ' ')      /* walk to the end of the word */
    p++;
printf("%.*s\n", (int)(p - word), word);`,
      caption: "Two `while` loops slice the first word out of a line without copying it." },
    { h: "while (n--): run exactly n times" },
    { p: "`while (n--)` runs the body exactly n times, with the body seeing n-1 down to 0. It is common in copy loops: `while (len--) *dst++ = *src++;`. Afterwards a signed `n` is -1. If `n` is **unsigned**, it wraps to the maximum value instead, which is harmless unless you use `n` again after the loop." },
    { note: "`while (--n)` is different: it pre-decrements, so it runs n-1 times, and with n == 0 it starts at -1 and runs (almost) forever. One character changes the count. Read `n--` versus `--n` slowly.", kind: "watch" },
    { h: "Polling a hardware flag" },
    { p: "On a microcontroller you often wait for the hardware: until the UART can take another byte, until an ADC conversion finishes. The peripheral sets a bit in a status register, and your code spins on it. The empty braces `{}` say \"nothing to do but wait\" more clearly than a lone `;`." },
    { code: String.raw`void uart_putc(char c)
{
    while (!(USART2->SR & USART_SR_TXE)) {}   /* wait: transmit data register empty */
    USART2->DR = (uint8_t)c;
}`,
      caption: "Read: \"while the TXE bit is not set, wait\". The `!( ... & MASK)` shape tests a single bit." },
    { p: "This only works because `SR` is declared `volatile`. The compiler assumes ordinary memory only changes when your code writes it. In this loop your code writes nothing, so without `volatile` the optimiser may read `SR` once, keep it in a register and test that copy forever. `volatile` tells it: every read in the source must be a real read from memory, because something outside the program (the hardware) can change it. The same applies to a flag set inside an interrupt handler and polled in `main`." },
    { h: "Avoiding infinite loops, and timeouts" },
    { list: [
      "For every `while`, name the thing in the body that moves the condition towards false. If you cannot, it is an infinite loop.",
      "A stray semicolon `while (x > 0);` makes the empty statement the body. The real body runs once, later, and the loop spins forever. gcc warns with `-Wempty-body` in some forms; the compiler cannot always tell.",
      "Do not loop on exact floating-point equality (`while (x != 1.0)`): rounding may jump over 1.0.",
      "Any wait on the outside world (hardware, network, user) needs a way out: a retry counter or a deadline."
    ] },
    { code: String.raw`int uart_putc_timeout(char c, uint32_t timeout_ms)
{
    uint32_t start = HAL_GetTick();
    while (!(USART2->SR & USART_SR_TXE)) {
        if (HAL_GetTick() - start >= timeout_ms)
            return -1;                       /* peripheral stuck */
    }
    USART2->DR = (uint8_t)c;
    return 0;
}`,
      caption: "`now - start >= timeout` with unsigned values stays correct even when the tick counter wraps around." },
    { h: "On the STM32" },
    { note: "Status-flag polling is everywhere in register-level STM32 code: `while (!(RCC->CR & RCC_CR_HSERDY)) {}` waits for the external crystal, `while (!(ADC1->SR & ADC_SR_EOC)) {}` waits for a conversion. CMSIS declares registers with `__IO`, which is `volatile`, so these loops are correct. Your own flags need it too: `static volatile bool rx_done;` set in `USART2_IRQHandler` and polled in `main`. And give waits on external parts (HSE crystal, I2C slaves) a timeout: a missing crystal should report an error and fall back to HSI, not freeze the board.", kind: "embedded" },
    { note: "`while` tests first (0 or more passes), `do-while` tests last (1 or more). Exit in the middle with `for (;;)` plus `break`. `int c` for `getchar`, with parentheses around the assignment. `while (*p)` walks to the terminator. `while (n--)` runs n times. Polled flags must be `volatile`, and real-world waits need a timeout.", kind: "remember" },

    { h: "Level project" },
    { p: "**Goal:** build a text checker using conditions, strings and loops. It looks at a fixed sentence in your program and reports what is in it." },
    { list: [
      "Put a sentence in a `char` array.",
      "Walk it with a `while` loop until the `'\\0'`.",
      "Count letters, digits and spaces with `if` and `else if`.",
      "Count the words: a word starts at a non-space that follows a space or the start.",
      "Keep track of the length of the longest word.",
      "Try an empty string and a string of only spaces."
    ] },
    { diagram: String.raw`text: "I have 2 red kites"
letters: 12
digits: 1
spaces: 4
words: 5
longest word: 5`,
      caption: "A sample run." }
  ],
  task: {
    title: "Event loops on a fake device",
    goal: "You will write five `while`-style loops against a simulated input stream and a simulated status register: count lines, words and chars until `EOF` with `int c`, sum values until a 0 sentinel with loop-and-a-half, count down with `while (n--)`, count digits with `do-while`, and poll a `volatile` flag with a timeout.",
    steps: [
      "`count_text`: loop `while ((c = next_char()) != EOF)` with `int c`. Count every char, every `'\\n'`, and every start of a word (a non-space after a space or at the beginning).",
      "`sum_until_zero`: use `for (;;)` with a `break` when the value read is 0. Return the sum and store how many values were added.",
      "`countdown`: print `n` down to 1 using `while (n--)`, then `liftoff`.",
      "`digits`: count decimal digits with `do-while`, so 0 gives 1.",
      "`wait_txe`: spin `while (!(SR & TXE))`, calling `hw_tick()` each pass and counting polls. Give up and return -1 when the timeout reaches 0."
    ],
    starter: String.raw`#include <stdio.h>
#include <ctype.h>

#define TXE (1u << 7)

/* ---- simulated input stream ---- */
static const char *src;
int next_char(void)
{
    return *src ? (unsigned char)*src++ : EOF;
}

/* ---- simulated status register ---- */
static volatile unsigned int SR;
static int ticks_left;
void hw_tick(void)            /* hardware sets TXE after some ticks */
{
    if (ticks_left > 0 && --ticks_left == 0)
        SR |= TXE;
}

static void count_text(int *lines, int *words, int *chars)
{
    /* TODO: int c; while ((c = next_char()) != EOF) ... */
    *lines = *words = *chars = 0;
}

static int sum_until_zero(const int *vals, int *count)
{
    /* TODO: for (;;) { read; if 0 break; add } */
    (void)vals;
    *count = 0;
    return 0;
}

static void countdown(int n)
{
    /* TODO: while (n--) */
    (void)n;
    printf("liftoff\n");
}

static int digits(unsigned v)
{
    /* TODO: do-while */
    (void)v;
    return 0;
}

static int wait_txe(int ready_after, int timeout)
{
    SR = 0;
    ticks_left = ready_after;
    /* TODO: poll SR, count polls, return -1 on timeout */
    (void)timeout;
    return 0;
}

int main(void)
{
    int lines, words, chars;
    src = "hello world\n  while loops\nare fun\n";
    count_text(&lines, &words, &chars);
    printf("text: %d lines, %d words, %d chars\n", lines, words, chars);

    const int vals[] = {12, 7, 3, 0, 99};
    int count;
    int sum = sum_until_zero(vals, &count);
    printf("sentinel sum: %d (%d values)\n", sum, count);

    printf("countdown: ");
    countdown(3);

    printf("digits: 0->%d 7->%d 12345->%d\n", digits(0), digits(7), digits(12345));

    int r = wait_txe(5, 10);
    printf("wait(ready 5, timeout 10): %d polls\n", r);
    r = wait_txe(5, 3);
    printf("wait(ready 5, timeout 3): %s\n", r < 0 ? "timeout" : "ready");
    return 0;
}`,
    expected: String.raw`text: 3 lines, 6 words, 34 chars
sentinel sum: 22 (3 values)
countdown: 3 2 1 liftoff
digits: 0->1 7->1 12345->5
wait(ready 5, timeout 10): 5 polls
wait(ready 5, timeout 3): timeout`,
    hints: [
      "Words: keep `int in_word = 0;`. For each char, if `isspace(c)` set `in_word = 0`; else if `!in_word`, count a word and set `in_word = 1`. `c` is already an `unsigned char` value or `EOF`, so it is safe to pass to `isspace`.",
      "Countdown: `while (n--) printf(\"%d \", n + 1);`. The body sees n already decremented, so add 1 to print 3 2 1.",
      "Polling: `int polls = 0; while (!(SR & TXE)) { if (timeout-- == 0) return -1; hw_tick(); polls++; } return polls;`."
    ],
    solution: String.raw`#include <stdio.h>
#include <ctype.h>

#define TXE (1u << 7)

/* ---- simulated input stream ---- */
static const char *src;
int next_char(void)
{
    return *src ? (unsigned char)*src++ : EOF;
}

/* ---- simulated status register ---- */
static volatile unsigned int SR;
static int ticks_left;
void hw_tick(void)            /* hardware sets TXE after some ticks */
{
    if (ticks_left > 0 && --ticks_left == 0)
        SR |= TXE;
}

static void count_text(int *lines, int *words, int *chars)
{
    int c;                           /* int, so EOF fits */
    int in_word = 0;
    *lines = *words = *chars = 0;
    while ((c = next_char()) != EOF) {
        (*chars)++;
        if (c == '\n')
            (*lines)++;
        if (isspace(c)) {
            in_word = 0;
        } else if (!in_word) {
            in_word = 1;
            (*words)++;
        }
    }
}

static int sum_until_zero(const int *vals, int *count)
{
    int sum = 0;
    *count = 0;
    for (;;) {
        int v = *vals++;
        if (v == 0)                  /* sentinel */
            break;
        sum += v;
        (*count)++;
    }
    return sum;
}

static void countdown(int n)
{
    while (n--)
        printf("%d ", n + 1);
    printf("liftoff\n");
}

static int digits(unsigned v)
{
    int d = 0;
    do {
        d++;
        v /= 10;
    } while (v != 0);
    return d;
}

static int wait_txe(int ready_after, int timeout)
{
    SR = 0;
    ticks_left = ready_after;
    int polls = 0;
    while (!(SR & TXE)) {
        if (timeout-- == 0)
            return -1;               /* give up: peripheral stuck */
        hw_tick();
        polls++;
    }
    return polls;
}

int main(void)
{
    int lines, words, chars;
    src = "hello world\n  while loops\nare fun\n";
    count_text(&lines, &words, &chars);
    printf("text: %d lines, %d words, %d chars\n", lines, words, chars);

    const int vals[] = {12, 7, 3, 0, 99};
    int count;
    int sum = sum_until_zero(vals, &count);
    printf("sentinel sum: %d (%d values)\n", sum, count);

    printf("countdown: ");
    countdown(3);

    printf("digits: 0->%d 7->%d 12345->%d\n", digits(0), digits(7), digits(12345));

    int r = wait_txe(5, 10);
    printf("wait(ready 5, timeout 10): %d polls\n", r);
    r = wait_txe(5, 3);
    printf("wait(ready 5, timeout 3): %s\n", r < 0 ? "timeout" : "ready");
    return 0;
}`,
    explain: "`next_char` behaves like `getchar`: it returns each byte as an `unsigned char` value, then `EOF`, so `c` must be an `int`. The word counter is a two-state machine (inside a word or not) driven by an until-EOF loop; the two leading spaces on the second line do not create an extra word. The sentinel loop stops at the 0 and never sees the 99 after it, which shows why the sentinel must be a value that cannot be real data. `while (n--)` runs exactly 3 times with the body seeing 2, 1, 0, hence `n + 1`. `do-while` gives `digits(0) == 1` with no special case. Finally, `SR` is `volatile` like a real register, and `wait_txe` returns a poll count on success and -1 when the timeout runs out first, so a stuck peripheral becomes an error code instead of a frozen program."
  }
});
