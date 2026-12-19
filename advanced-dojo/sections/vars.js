Dojo.section({
  id: "vars", order: 1, track: "basics",
  title: "Variables and Types",
  blurb: "What a type really decides: how many bytes, how the bits are read, how values convert, and how to print them without lying to printf.",
  quiz: [
    { kind: "predict",
      q: "What does this print?",
      code: String.raw`#include <stdio.h>
int main(void) {
    printf("%d\n", -1 < 1u);
}`,
      opts: ["`1`", "`0`", "`-1`", "Compile error: can't compare signed and unsigned"],
      a: 1,
      why: "`1u` is `unsigned int`, so the usual arithmetic conversions turn `-1` into `unsigned int` too. It becomes 4294967295, which is not less than 1. The comparison is false, so it prints 0." },
    { kind: "predict",
      q: "What does this print (assume 4-byte `int`)?",
      code: String.raw`#include <stdio.h>
int main(void) {
    unsigned int u = 0;
    u--;
    printf("%u\n", u);
}`,
      opts: ["`-1`", "`0`", "Undefined behaviour", "`4294967295`"],
      a: 3,
      why: "Unsigned arithmetic is defined to wrap modulo 2^N. With 32 bits, 0 - 1 wraps to 2^32 - 1 = 4294967295. Only **signed** overflow is undefined." },
    { kind: "predict",
      q: "What does this print?",
      code: String.raw`#include <stdio.h>
int main(void) {
    printf("%d\n", 0.1 + 0.2 == 0.3);
}`,
      opts: ["`0`", "`1`", "It depends on the optimisation level", "Compile error: can't use `==` on doubles"],
      a: 0,
      why: "0.1, 0.2 and 0.3 have no exact binary representation. The sum is 0.30000000000000004 and the literal 0.3 is 0.29999999999999998, so `==` is false (0). Compare doubles with a tolerance." },
    { kind: "bug",
      q: "What is wrong with this code?",
      code: String.raw`#include <stdio.h>
int main(void) {
    long long big = 5000000000LL;
    printf("%d\n", big);
}`,
      opts: ["Nothing; it prints `5000000000`", "`%d` expects an `int`; passing a `long long` is undefined behaviour. Use `%lld`", "5000000000 does not fit in a `long long`", "The `LL` suffix makes it a `long double`"],
      a: 1,
      why: "printf cannot see the argument types; it trusts the format string. `%d` reads an `int`-sized value, so you get garbage (often 705032704, the low 32 bits). The fix is `%lld`. `-Wall` warns about this." },
    { kind: "eye",
      q: "What does a seasoned programmer notice first?",
      code: String.raw`uint8_t buf[300];
uint8_t i;
for (i = 0; i < 300; i++)
    buf[i] = 0;`,
      opts: ["`buf` is too big for the stack", "`uint8_t` cannot be used as an array index", "`i` can never reach 300: it wraps from 255 to 0, so the loop never ends", "Nothing; it clears 300 bytes"],
      a: 2,
      why: "A `uint8_t` holds 0..255. After 255, `i++` wraps to 0, and `i < 300` is always true. Use `size_t` (or at least `int`) for loop counters and indexes." },
    { kind: "read",
      q: "`c` holds a digit character like `'7'`. What does this line compute?",
      code: String.raw`int d = c - '0';`,
      opts: ["The numeric value of the digit (7 for '7')", "The ASCII code of `c`", "Always 0, because characters can't be subtracted", "A pointer difference"],
      a: 0,
      why: "A `char` is a small integer. `'7'` is 55 and `'0'` is 48 in ASCII, and the digits are guaranteed to be consecutive, so `c - '0'` is 7. You see this in every number parser." },
    { kind: "predict",
      q: "What does this print?",
      code: String.raw`#include <stdio.h>
int main(void) {
    printf("%d %d\n", 7 / 2, -7 % 2);
}`,
      opts: ["`3 1`", "`3.5 -1`", "`3 -1`", "`4 1`"],
      a: 2,
      why: "Integer division truncates toward zero, so 7 / 2 is 3. The sign of `%` follows the left operand, so -7 % 2 is -1. The rule `(a / b) * b + a % b == a` always holds." }
  ],
  lesson: [
    { h: "What a type actually decides" },
    { p: "A variable is a named chunk of memory. The bytes themselves have no meaning. The **type** tells the compiler three things: how many bytes the object takes, how to interpret the bit pattern, and which machine instructions to use (signed or unsigned compare, integer or floating-point add)." },
    { diagram: String.raw`the same 4 bytes in memory (little endian):

address:   base   base+1  base+2  base+3
         +-------+-------+-------+-------+
         |  FF   |  FF   |  FF   |  FF   |
         +-------+-------+-------+-------+

read as int32_t   ->  -1
read as uint32_t  ->  4294967295
read as float     ->  NaN (not a number)
read as 4 x char  ->  four bytes of 0xFF`,
      caption: "Bits are just bits. The type is the lens you read them through." },
    { p: "This is why a seasoned programmer reads every declaration twice: once for the name, once for the size and signedness. Most bugs in this topic come from a value crossing from one lens to another without you noticing." },
    { h: "Bytes and bits: the units" },
    { p: "Two units, and mixing them up is the most common confusion in this topic. A **bit** is one binary digit, 0 or 1. A **byte** is 8 bits (the C name for \"bits per byte\" is `CHAR_BIT`, which is 8 on every machine you will meet). `sizeof` always answers in **bytes**. To get bits, multiply by 8." },
    { diagram: String.raw`one byte = 8 bits                 an int = 4 bytes = 32 bits
+---+---+---+---+---+---+---+---+   +--------+--------+--------+--------+
| 0 | 0 | 1 | 0 | 1 | 0 | 1 | 0 |   | byte 0 | byte 1 | byte 2 | byte 3 |
+---+---+---+---+---+---+---+---+   +--------+--------+--------+--------+
 bit7                        bit0    \_______________ 32 bits ____________/
= 0x2A = 42

sizeof(char) = 1   ->  1 x 8 =  8 bits  ->  2^8  =          256 patterns
sizeof(short)= 2   ->  2 x 8 = 16 bits  ->  2^16 =       65 536 patterns
sizeof(int)  = 4   ->  4 x 8 = 32 bits  ->  2^32 = 4 294 967 296 patterns
sizeof(long long)=8 -> 8 x 8 = 64 bits  ->  2^64 ~ 1.8 x 10^19 patterns`,
      caption: "`sizeof` counts bytes. Bits = bytes x 8. The number of bits decides how many different values fit." },
    { p: "Why care about bits at all? Because the bit count sets the **range**. 32 bits give 2^32 patterns. Unsigned, that is 0 to 4294967295. Signed, half go to negatives: -2147483648 to 2147483647. That one fact is behind most overflow bugs and most \"use `long long`\" fixes in LeetCode." },
    { code: String.raw`#include <stdio.h>
#include <limits.h>

int main(void)
{
    printf("int: %zu bytes = %zu bits\n", sizeof(int), sizeof(int) * CHAR_BIT);
    printf("long long: %zu bytes = %zu bits\n", sizeof(long long), sizeof(long long) * CHAR_BIT);
    printf("pointer: %zu bytes\n", sizeof(void *));
    return 0;
}
/* Windows x64 gcc prints:
   int: 4 bytes = 32 bits
   long long: 8 bytes = 64 bits
   pointer: 8 bytes            */`,
      caption: "Check it yourself: `sizeof` gives bytes, `* CHAR_BIT` turns it into bits. `%zu` because `sizeof` returns a `size_t`." },
    { h: "Sizes are implementation-defined" },
    { p: "The C standard only gives **minimums** and an order: `char` is at least 8 bits, `short` and `int` at least 16, `long` at least 32, `long long` at least 64, and `sizeof(char) <= sizeof(short) <= sizeof(int) <= sizeof(long) <= sizeof(long long)`. `sizeof(char)` is 1 by definition. Everything else is the compiler's choice for that target. The table shows **bytes**, with bits in brackets." },
    { table: [
      ["Type", "Windows x64 gcc (LLP64)", "Linux x86-64 (LP64)", "STM32 / Cortex-M (ILP32)"],
      ["`char`", "1 byte (8 bits)", "1 byte (8 bits)", "1 byte (8 bits)"],
      ["`short`", "2 bytes (16 bits)", "2 bytes (16 bits)", "2 bytes (16 bits)"],
      ["`int`", "4 bytes (32 bits)", "4 bytes (32 bits)", "4 bytes (32 bits)"],
      ["`long`", "**4 bytes (32 bits)**", "**8 bytes (64 bits)**", "4 bytes (32 bits)"],
      ["`long long`", "8 bytes (64 bits)", "8 bytes (64 bits)", "8 bytes (64 bits)"],
      ["`float`", "4 bytes (32 bits)", "4 bytes (32 bits)", "4 bytes (32 bits)"],
      ["`double`", "8 bytes (64 bits)", "8 bytes (64 bits)", "8 bytes (64 bits)"],
      ["`long double`", "16 bytes (80 bits used)", "16 bytes (80 bits used)", "8 bytes (64 bits)"],
      ["any pointer", "8 bytes (64 bits)", "8 bytes (64 bits)", "**4 bytes (32 bits)**"],
      ["`size_t`", "8 bytes (64 bits)", "8 bytes (64 bits)", "4 bytes (32 bits)"]
    ] },
    { note: "Reading the names: LLP64 means \"long long and pointers are 64-bit\" (Windows). LP64 means \"long and pointers are 64-bit\" (Linux, macOS). ILP32 means \"int, long and pointers are 32-bit\" (the STM32). The letters name which types get the bigger size.", kind: "eye" },
    { h: "Where this decides a LeetCode answer" },
    { p: "LeetCode in C says \"`-2^31 <= nums[i] <= 2^31 - 1`\". Translate that instantly: every value fits in a 32-bit `int`, but **sums and products of two of them may not**. Two values near 2 billion add up to about 4 billion, past `INT_MAX`. That is signed overflow, undefined behaviour, and a wrong answer that only fails on the big test case." },
    { table: [
      ["Constraint says", "Think", "Use"],
      ["values up to `10^4`, n up to `10^4`", "sum at most 10^8, fits in 32 bits", "`int`"],
      ["values up to `2^31 - 1`", "a sum of two can reach about 4.3 x 10^9", "`long long` for the sum"],
      ["`n` up to `10^5`, product of two values up to `10^9` each", "10^18 fits in 63 bits", "`long long` (64-bit)"],
      ["count of something, array index", "never negative, can be large", "`size_t` or `int` if n is small"],
      ["bits of a number, masks", "need exactly 32 bits, no sign bit", "`uint32_t`"]
    ] },
    { code: String.raw`/* midpoint for binary search: the classic overflow */
int mid_bad  = (lo + hi) / 2;        /* lo + hi can pass INT_MAX */
int mid_good = lo + (hi - lo) / 2;   /* never larger than hi */

/* sum of an array whose values reach 2^31 - 1 */
long long total = 0;                 /* 64 bits: room for 2^32 values */
for (int i = 0; i < n; i++)
    total += nums[i];`,
      caption: "Two habits that fix most overflow bugs in LeetCode C: the safe midpoint, and a 64-bit accumulator." },
    { note: "`long` is the classic portability trap. Code that stores a pointer or a file size in a `long` works on Linux and silently truncates on Windows. Prefer `int`, `long long`, `size_t` or a fixed-width type, and never assume `long` is 8 bytes.", kind: "watch" },
    { h: "Fixed-width types: <stdint.h>" },
    { p: "When the exact size matters (registers, file formats, protocols, bit masks), use the fixed-width types. They are the same on your PC and on the STM32." },
    { list: [
      "`int8_t`, `int16_t`, `int32_t`, `int64_t`: signed, exactly N bits, two's complement.",
      "`uint8_t` ... `uint64_t`: unsigned, exactly N bits.",
      "`size_t` (from `<stddef.h>`): unsigned, big enough for any object size. It is what `sizeof` returns and the right type for indexes and lengths.",
      "`intptr_t` / `uintptr_t`: an integer wide enough to hold a pointer.",
      "`int_fast16_t`, `int_least16_t`: \"at least 16 bits, pick the fastest / smallest\". You will see them in libraries; you rarely need them."
    ] },
    { h: "Ranges: <limits.h> and <stdint.h>" },
    { p: "An N-bit unsigned type holds 0 to 2^N - 1. An N-bit signed type holds -2^(N-1) to 2^(N-1) - 1: one more negative value than positive, because zero takes a slot on the positive side. Never type these numbers by hand; use the macros." },
    { table: [
      ["Type", "Min macro", "Max macro", "Range (typical)"],
      ["`signed char` / `int8_t`", "`SCHAR_MIN` / `INT8_MIN`", "`SCHAR_MAX` / `INT8_MAX`", "-128 .. 127"],
      ["`unsigned char` / `uint8_t`", "0", "`UCHAR_MAX` / `UINT8_MAX`", "0 .. 255"],
      ["`short` / `int16_t`", "`SHRT_MIN` / `INT16_MIN`", "`SHRT_MAX` / `INT16_MAX`", "-32768 .. 32767"],
      ["`int` / `int32_t`", "`INT_MIN` / `INT32_MIN`", "`INT_MAX` / `INT32_MAX`", "-2147483648 .. 2147483647"],
      ["`unsigned` / `uint32_t`", "0", "`UINT_MAX` / `UINT32_MAX`", "0 .. 4294967295"],
      ["`long long` / `int64_t`", "`LLONG_MIN`", "`LLONG_MAX`", "about +-9.2e18"],
      ["`size_t`", "0", "`SIZE_MAX`", "0 .. 2^64 - 1 on a PC"]
    ] },
    { h: "Printing each type correctly" },
    { p: "`printf` is a variadic function. It cannot see the types of its arguments; it walks them using the format string. If the specifier and the argument disagree, the behaviour is **undefined**. In practice you get garbage, a wrong half of a 64-bit value, or a `double` read from the wrong register." },
    { table: [
      ["Specifier", "Argument type", "Example"],
      ["`%d` / `%i`", "`int` (also `char`, `short` after promotion)", "`printf(\"%d\", n)`"],
      ["`%u`", "`unsigned int`", "`printf(\"%u\", u)`"],
      ["`%ld` / `%lu`", "`long` / `unsigned long`", "`printf(\"%ld\", l)`"],
      ["`%lld` / `%llu`", "`long long` / `unsigned long long`", "`printf(\"%lld\", big)`"],
      ["`%zu`", "`size_t`", "`printf(\"%zu\", sizeof x)`"],
      ["`%x` / `%X`", "`unsigned int` in hex", "`printf(\"0x%08X\", reg)`"],
      ["`%p`", "`void *`", "`printf(\"%p\", (void *)&x)`"],
      ["`%f` / `%e` / `%g`", "`double` (a `float` is promoted)", "`printf(\"%.3f %e\", d, d)`"],
      ["`%c`", "`int` holding a character", "`printf(\"%c\", 'A' + 1)`"],
      ["`PRIu32`, `PRId64`, `PRIx8`", "fixed-width types, from `<inttypes.h>`", "`printf(\"%\" PRIu32, v)`"]
    ] },
    { code: String.raw`#include <inttypes.h>   /* also includes <stdint.h> */

uint32_t ticks = 4000000000u;
int64_t  delta = -5;
printf("ticks=%" PRIu32 " delta=%" PRId64 "\n", ticks, delta);
/* PRIu32 is a string like "u" or "lu"; the compiler glues
   "ticks=%" "u" " delta=%" ... into one format string. */`,
      caption: "`uint32_t` is `unsigned int` on a PC but `unsigned long` on some ARM toolchains. `PRIu32` picks the right letters for you." },
    { note: "Compile with `-Wall` (which includes `-Wformat`). gcc checks every printf format against the argument types and tells you exactly which one is wrong. Treat that warning as an error.", kind: "watch" },
    { h: "Overflow: unsigned wraps, signed is undefined" },
    { p: "Unsigned arithmetic is **modular**: results are reduced modulo 2^N, so `UINT32_MAX + 1u == 0` and `0u - 1u == UINT32_MAX`. That is defined, portable, and useful for timers and ring buffers." },
    { p: "Signed overflow is **undefined behaviour**. The compiler is allowed to assume it never happens, and the optimiser uses that. So a check like `if (x + 1 < x)` can be deleted entirely, because \"x + 1 is always bigger than x\" is true for every non-overflowing case. The safe way is to check **before** the operation." },
    { code: String.raw`/* wrong: the overflow already happened (UB) before the test */
if (a + b < a) { /* ... */ }

/* right: test against the limit first */
if (b > 0 && a > INT_MAX - b) { /* would overflow */ }
else sum = a + b;`,
      caption: "Detect overflow before it happens, not after." },
    { h: "Integer promotion and the usual arithmetic conversions" },
    { p: "C never does arithmetic in anything narrower than `int`. Before an operator runs, `char`, `short`, `uint8_t` and `uint16_t` operands are **promoted** to `int`. Then, if the two operands still have different types, both are converted to a common type. The rules, in practice:" },
    { list: [
      "If either operand is floating point, the other becomes that floating type.",
      "Otherwise both are promoted to at least `int`.",
      "If one is unsigned and at least as wide as the other, the signed one is converted to **unsigned**. That is the trap: `-1 < 1u` compares 4294967295 with 1.",
      "If the signed type is wider and can hold every value of the unsigned one, the unsigned one becomes signed: `-1LL < 1u` is true.",
      "The result is converted back only when you store it: `uint8_t c = a + b;` truncates to 8 bits at the assignment, not during the add."
    ] },
    { code: String.raw`uint8_t a = 200, b = 100;
int sum = a + b;              /* 300: the add happens in int */
uint8_t c = a + b;            /* 44: truncated when stored */

uint8_t m = 0x0F;
if (~m == 0xF0) { }           /* false! ~m is int 0xFFFFFFF0 */
if ((uint8_t)~m == 0xF0) { }  /* true */

int i = -1;
unsigned n = 5;
if (i < n) { }                /* false: i becomes 4294967295 */`,
      caption: "Three promotion surprises worth recognising on sight." },
    { note: "When you see a comparison or a `~` involving small unsigned types, or a mix of `int` and `size_t` / `unsigned`, slow down and do the conversions in your head. `-Wextra` turns on `-Wsign-compare`, which flags most of the mixed comparisons.", kind: "eye" },
    { h: "Integer division and %" },
    { list: [
      "Integer `/` **truncates toward zero** (guaranteed since C99): `7 / 2 == 3`, `-7 / 2 == -3`.",
      "`%` has the sign of the left operand: `7 % -2 == 1`, `-7 % 2 == -1`. The identity `(a / b) * b + a % b == a` always holds.",
      "So `x % 2 == 1` is **not** a correct odd test for negative `x`. Use `x % 2 != 0`, or `x & 1` for unsigned values.",
      "Dividing by zero is undefined. So is `INT_MIN / -1`, because the result does not fit.",
      "`7 / 2 * 2.0` is 6.0, not 7.0: the integer division happens first. Write `7 / 2.0` when you want a fraction."
    ] },
    { h: "Floating point precision" },
    { p: "A `double` stores a binary fraction with 53 significant bits (about 15-16 decimal digits); a `float` has 24 bits (about 7 digits). Most decimal fractions like 0.1 are repeating in binary, so they are rounded on input. Small errors then show up in sums." },
    { code: String.raw`printf("%.17g\n", 0.1 + 0.2);   /* 0.30000000000000004 */
printf("%d\n", 0.1 + 0.2 == 0.3); /* 0 */

float f = 16777216.0f;             /* 2^24 */
f = f + 1.0f;                      /* still 16777216: no bit for the 1 */

int t = (int)3.99;                 /* 3: conversion truncates */
#include <math.h>
if (fabs(x - y) < 1e-9) { }        /* compare with a tolerance */`,
      caption: "Use `%.17g` to see what a double really holds." },
    { h: "char is a small integer" },
    { p: "`char` is just a 1-byte integer type. A character literal like `'A'` has type `int` in C and value 65 in ASCII. So `'A' + 1` is 66, which `%c` prints as `B`, and `c - '0'` turns a digit character into its value. The standard guarantees `'0'` .. `'9'` are consecutive (letters are consecutive in ASCII, which you can rely on in practice)." },
    { p: "Whether plain `char` is signed or unsigned is implementation-defined. On x86 gcc it is signed (-128..127). On ARM gcc, including your STM32 toolchain, it is **unsigned** (0..255). Code like `char c = getchar(); if (c == EOF)` behaves differently on the two. Use `signed char` / `unsigned char` / `uint8_t` when the numeric range matters, and plain `char` only for text." },
    { h: "Literals and suffixes" },
    { table: [
      ["Literal", "Type / meaning"],
      ["`10`", "`int` (grows to `long` / `long long` if too big)"],
      ["`10u` / `10U`", "`unsigned int`"],
      ["`10L` / `10LL`", "`long` / `long long`"],
      ["`10ULL`", "`unsigned long long`"],
      ["`0x1F`", "hexadecimal 31"],
      ["`017`", "**octal** 15: a leading zero changes the base"],
      ["`0b1010`", "binary 10: a gcc extension before C23, standard only from C23"],
      ["`1.0` / `1.0f` / `1e-3`", "`double` / `float` / `double` 0.001"],
      ["`'A'` / `'\\n'`", "`int` 65 / `int` 10"]
    ] },
    { note: "A leading zero is octal: `int codes[] = { 007, 010, 011 };` holds 7, 8, 9, not 7, 10, 11. And `1 << 31` shifts into the sign bit of an `int` (undefined); write `1u << 31`. Pros put a `u` on every mask literal.", kind: "watch" },
    { h: "Trailer: a pointer is just another type with a size" },
    { p: "Everything above applies to pointers too. A pointer is an object that holds an address. It has a size (8 bytes on your PC, 4 on the STM32), it is printed with `%p` after a cast to `void *`, and its type decides how memory at that address is read: an `int *` reads 4 bytes, a `uint8_t *` reads 1. The Pointers and Pointer Arithmetic sections build directly on this \"type is the lens\" idea." },
    { h: "On the STM32" },
    { note: "On the Cortex-M4 `int`, `long` and pointers are all 32 bits, and plain `char` is unsigned. Registers are 32 bits, which is why CMSIS declares them as `volatile uint32_t` and why you write masks like `1u << 5` (unsigned, no sign-bit UB). The F446 FPU is **single precision only**: every `double` operation is done in software and is many times slower. Write `float` and `1.0f` literals on the target; `-Wdouble-promotion` warns when a float silently becomes a double. Print `uint32_t` with `PRIu32` because arm-none-eabi defines it as `unsigned long`.", kind: "embedded" },
    { note: "A type is size + interpretation. Sizes are implementation-defined: use `<stdint.h>` and `size_t` when it matters. Match every printf specifier to its argument (`%zu`, `%lld`, `PRIu32`). Unsigned wraps; signed overflow is UB, so check first. Narrow types promote to `int`; mixing signed and unsigned converts to unsigned. `/` truncates toward zero. Never `==` two doubles. `char` is a small integer.", kind: "remember" }
  ],
  task: {
    title: "Type inspector",
    goal: "You will print the size and range of every fixed-width type with the correct printf macros, then demonstrate wrap-around, the signed/unsigned comparison trap, floating-point error, integer division rules and character arithmetic. This trains choosing the right specifier for each type and predicting conversions before you run them.",
    steps: [
      "Finish the size/range table: one line per type from `uint8_t` to `uint32_t`, using the limit macros (`UINT8_MAX`, `INT16_MIN`, ...) and `PRId32` / `PRIu32` for the 32-bit ones.",
      "Add 10 to a `uint8_t` holding 250 and print what is stored. Then decrement a `uint32_t` holding 0.",
      "Print the result of comparing -1 with 1u after the conversion the compiler does (cast `-1` to `unsigned` yourself so there is no warning), and the result when you cast `1u` to `int` instead.",
      "Print `0.1 + 0.2` with `%.17g`.",
      "Print `7/2`, `7%2`, `-7/2`, `-7%2`, then `'7' - '0'` and `'A' + 1` as a character."
    ],
    starter: String.raw`#include <stdio.h>
#include <stdint.h>
#include <inttypes.h>

int main(void)
{
    /* 1. sizes and ranges */
    printf("int8_t   %zu byte   %d .. %d\n", sizeof(int8_t), INT8_MIN, INT8_MAX);
    /* TODO: uint8_t, int16_t, uint16_t, int32_t, uint32_t (use PRId32 / PRIu32) */

    /* 2. unsigned wrap-around */
    uint8_t small = 250;
    small += 10;
    uint32_t big = 0;
    big--;
    /* TODO: print both results */
    (void)small;
    (void)big;

    /* 3. signed vs unsigned comparison */
    /* TODO */

    /* 4. floating point */
    /* TODO */

    /* 5. integer division, %, and char arithmetic */
    /* TODO */
    return 0;
}`,
    expected: String.raw`int8_t   1 byte   -128 .. 127
uint8_t  1 byte   0 .. 255
int16_t  2 bytes  -32768 .. 32767
uint16_t 2 bytes  0 .. 65535
int32_t  4 bytes  -2147483648 .. 2147483647
uint32_t 4 bytes  0 .. 4294967295
uint8_t  250 + 10 = 4
uint32_t 0 - 1 = 4294967295
(unsigned)-1 < 1u -> 0
-1 < (int)1u -> 1
0.1 + 0.2 = 0.30000000000000004
7/2=3 7%2=1 -7/2=-3 -7%2=-1
'7' - '0' = 7, 'A' + 1 = 'B'`,
    hints: [
      "`UINT8_MAX` and `UINT16_MAX` promote to `int`, so `%d` is correct for them. `INT32_MIN` needs `%\" PRId32 \"` and `UINT32_MAX` needs `%\" PRIu32 \"`.",
      "250 + 10 is 260 computed in `int`; storing it into a `uint8_t` keeps 260 mod 256 = 4. `big` holds 2^32 - 1; print it with `PRIu32`.",
      "Write `(unsigned)neg < one` where `int neg = -1; unsigned one = 1u;`. That is exactly the conversion the compiler applies to `neg < one`, but written out so `-Wsign-compare` stays quiet."
    ],
    solution: String.raw`#include <stdio.h>
#include <stdint.h>
#include <inttypes.h>

int main(void)
{
    /* 1. sizes and ranges */
    printf("int8_t   %zu byte   %d .. %d\n", sizeof(int8_t), INT8_MIN, INT8_MAX);
    printf("uint8_t  %zu byte   %d .. %d\n", sizeof(uint8_t), 0, UINT8_MAX);
    printf("int16_t  %zu bytes  %d .. %d\n", sizeof(int16_t), INT16_MIN, INT16_MAX);
    printf("uint16_t %zu bytes  %d .. %d\n", sizeof(uint16_t), 0, UINT16_MAX);
    printf("int32_t  %zu bytes  %" PRId32 " .. %" PRId32 "\n",
           sizeof(int32_t), INT32_MIN, INT32_MAX);
    printf("uint32_t %zu bytes  %d .. %" PRIu32 "\n",
           sizeof(uint32_t), 0, UINT32_MAX);

    /* 2. unsigned wrap-around */
    uint8_t small = 250;
    small += 10;                 /* 260 in int, stored mod 256 */
    uint32_t big = 0;
    big--;                       /* wraps to 2^32 - 1 */
    printf("uint8_t  250 + 10 = %d\n", small);
    printf("uint32_t 0 - 1 = %" PRIu32 "\n", big);

    /* 3. signed vs unsigned comparison */
    int neg = -1;
    unsigned one = 1u;
    printf("(unsigned)-1 < 1u -> %d\n", (unsigned)neg < one);
    printf("-1 < (int)1u -> %d\n", neg < (int)one);

    /* 4. floating point */
    printf("0.1 + 0.2 = %.17g\n", 0.1 + 0.2);

    /* 5. integer division, %, and char arithmetic */
    printf("7/2=%d 7%%2=%d -7/2=%d -7%%2=%d\n", 7 / 2, 7 % 2, -7 / 2, -7 % 2);
    printf("'7' - '0' = %d, 'A' + 1 = '%c'\n", '7' - '0', 'A' + 1);
    return 0;
}`,
    explain: "Every line uses the specifier that matches its argument after promotion: `uint8_t` and `uint16_t` values become `int`, so `%d` is right, while the 32-bit limits need `PRId32` and `PRIu32` because their underlying type differs between toolchains. The `uint8_t` add happens in `int` (260) and is cut to 8 bits only when stored, giving 4. `big--` on an unsigned type is well-defined wrap-around. The comparison lines show the trap from the quiz: once `-1` becomes unsigned it is the largest value, so the test is false; converting the other side to `int` gives the intuitive answer. `%.17g` reveals the true value of the double sum, and the division line confirms truncation toward zero with `%` taking the dividend's sign. Note `%%` to print a literal percent sign."
  }
});
