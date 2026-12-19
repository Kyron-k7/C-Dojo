Dojo.section({
  id: "arrays", order: 2, track: "basics",
  title: "Arrays",
  blurb: "An array is N objects packed back to back: indexing is just an offset, the size lives only in its declaration, and C never checks the bounds for you.",
  quiz: [
    { kind: "predict",
      q: "What does this print on a 64-bit PC (4-byte `int`, 8-byte pointers)?",
      code: String.raw`#include <stdio.h>
void f(int a[10]) { printf("%zu\n", sizeof(a)); }
int main(void) {
    int a[10];
    printf("%zu ", sizeof(a));
    f(a);
}`,
      opts: ["`40 40`", "`10 10`", "`40 8`", "`8 8`"],
      a: 2,
      why: "In `main`, `a` is a real array of 10 ints: 40 bytes. A parameter declared `int a[10]` is silently rewritten to `int *a`, so inside `f` it is a pointer: 8 bytes. The `10` in the parameter is ignored." },
    { kind: "predict",
      q: "What does this print?",
      code: String.raw`#include <stdio.h>
int main(void) {
    int a[5] = {1, 2};
    printf("%d %d\n", a[1], a[3]);
}`,
      opts: ["`2 0`", "`2` and then garbage", "`1 0`", "Compile error: too few initialisers"],
      a: 0,
      why: "Once an array has an initialiser, every element you did not list is set to zero. So `a` is `{1, 2, 0, 0, 0}`. Only an array with **no** initialiser at all (inside a function) holds garbage." },
    { kind: "bug",
      q: "What is wrong with this code?",
      code: String.raw`int a[5];
for (int i = 0; i <= 5; i++)
    a[i] = 0;`,
      opts: ["Nothing; it zeroes the array", "It writes `a[5]`, one past the end: undefined behaviour", "`i` should start at 1", "It only zeroes 4 elements"],
      a: 1,
      why: "Valid indexes are 0..4. The `<=` makes the loop run 6 times and write `a[5]`, which belongs to something else (often another variable or the return address). C does not check. Loop with `i < 5`." },
    { kind: "concept",
      q: "Why does `b = a;` fail to compile here?",
      code: String.raw`int a[3] = {1, 2, 3};
int b[3];
b = a;`,
      opts: ["The sizes differ", "`b` is not initialised", "Arrays are not assignable; in most expressions `a` becomes a pointer, and `b` is not a modifiable lvalue", "You need `b[] = a[];`"],
      a: 2,
      why: "C has no array assignment. Copy element by element or with `memcpy(b, a, sizeof b)`. Wrapping the array in a struct is the one way to get assignment, because structs are copyable." },
    { kind: "eye",
      q: "What does a seasoned programmer notice first?",
      code: String.raw`#define N 16
int samples[N];
memset(samples, 0, N);`,
      opts: ["`memset` cannot clear an `int` array", "Nothing; it clears all 16 ints", "`N` must be a `const int`", "It clears only 16 **bytes**, which is 4 ints; it should be `sizeof samples`"],
      a: 3,
      why: "`memset` counts bytes, not elements. With 4-byte ints, `N` bytes covers only the first 4 elements. Writing `sizeof samples` (or `N * sizeof samples[0]`) is correct whatever the element type." },
    { kind: "read",
      q: "What does this macro give you?",
      code: String.raw`#define COUNT(a) (sizeof(a) / sizeof((a)[0]))

uint16_t table[] = { 10, 20, 30, 40, 50 };
size_t n = COUNT(table);`,
      opts: ["The number of elements: 5", "The size in bytes: 10", "The size of a pointer divided by 2", "The index of the last element: 4"],
      a: 0,
      why: "Total bytes (10) divided by the bytes of one element (2) is the element count, 5. It only works where `a` is a real array; on a pointer it silently gives the wrong number." },
    { kind: "predict",
      q: "What does this print?",
      code: String.raw`#include <stdio.h>
int main(void) {
    int a[6] = { [4] = 7, 1 };
    printf("%d %d %d\n", a[0], a[4], a[5]);
}`,
      opts: ["`7 1 0`", "`0 7 1`", "`1 7 0`", "Compile error: can't mix designated and positional"],
      a: 1,
      why: "`[4] = 7` sets index 4, and the next positional value continues from there, so `1` goes to index 5. Everything else is zero." }
  ],
  lesson: [
    { h: "Why arrays exist" },
    { p: "Much real data is \"many of the same thing\": 64 ADC samples, a 256-byte receive buffer, a lookup table of 12 month lengths. An **array** stores N objects of one type in one contiguous block. Contiguity is the whole point: it makes indexing a single multiply-and-add, makes loops cache-friendly, and lets DMA hardware stream into it." },
    { h: "The mental model: a row of equal boxes" },
    { diagram: String.raw`int a[5] = {10, 20, 30, 40, 50};      (4-byte int)

address:  0x1000   0x1004   0x1008   0x100C   0x1010   0x1014
         +--------+--------+--------+--------+--------+
         |   10   |   20   |   30   |   40   |   50   |
         +--------+--------+--------+--------+--------+
index:      [0]      [1]      [2]      [3]      [4]       [5] = one past the end
                                                               (address valid to form,
&a[i] = base + i * sizeof(int)                                  never to read or write)

sizeof a = 5 * 4 = 20 bytes`,
      caption: "No gaps, no header, no stored length. Just 20 bytes." },
    { p: "There is nothing else in the block: no length field, no type tag. The array's size is known only to the compiler, from the declaration. Keep that in mind; it explains almost every array rule below." },
    { h: "Indexing is an offset" },
    { p: "`a[i]` means \"start at the base address, skip `i` elements, read one element\". The compiler multiplies `i` by `sizeof(element)` for you. That is why indexing starts at 0: the first element is at offset 0. The standard even defines `a[i]` as `*(a + i)`, which is why the curiosity `2[a]` compiles and means the same as `a[2]`." },
    { p: "Indexing is O(1) whatever the array size: one multiply, one add, one load. On the STM32 the multiply is often folded into a single load instruction with a shifted index." },
    { h: "sizeof and the element count" },
    { code: String.raw`int samples[64];
size_t n = sizeof samples / sizeof samples[0];   /* 64 */

for (size_t i = 0; i < n; i++)
    samples[i] = 0;`,
      caption: "The count idiom. Write it once, and the loop stays right if someone changes 64." },
    { p: "`sizeof samples` is the total byte count (256 here). Dividing by the size of one element gives the count. This only works where the compiler can still see the array's declaration." },
    { h: "Why sizeof fails inside a function" },
    { p: "When you pass an array to a function, it **decays** to a pointer to its first element. A parameter written `int a[]` or even `int a[64]` is rewritten by the compiler to `int *a`. Inside, `sizeof a` is the size of a pointer (8 on a PC, 4 on the STM32), and the count idiom silently gives 2 or 1. The fix is the universal C convention: pass the count alongside." },
    { code: String.raw`/* wrong: n is 8/4 = 2 on a PC, whatever the caller passed */
int sum_bad(int a[]) {
    size_t n = sizeof a / sizeof a[0];   /* gcc warns */
    ...
}

/* right: the caller, who can see the array, supplies the count */
int sum(const int a[], size_t n);
total = sum(samples, sizeof samples / sizeof samples[0]);`,
      caption: "Pointer plus length is how every C API passes arrays." },
    { p: "Trailer: this decay is the bridge to the **Arrays and Pointers** section, which covers why `a` turns into `&a[0]`, the places where it does not (`sizeof`, `&a`, string initialisers), and why `int a[]` and `int *a` mean the same thing only in a parameter list." },
    { h: "Initialisation rules" },
    { table: [
      ["Declaration", "Result"],
      ["`int a[5];` inside a function", "garbage (indeterminate values)"],
      ["`int a[5];` global or `static`", "all zero"],
      ["`int a[5] = {0};`", "all zero (the idiom)"],
      ["`int a[5] = {1, 2};`", "`{1, 2, 0, 0, 0}`: the rest is zeroed"],
      ["`int a[] = {1, 2, 3};`", "size deduced: 3 elements"],
      ["`int a[6] = { [4] = 7, 1 };`", "`{0, 0, 0, 0, 7, 1}`: designated, then continues"],
      ["`char s[] = \"hi\";`", "3 bytes: `'h'`, `'i'`, `'\\0'`"],
      ["`int a[5] = {};`", "zero, but only standard from C23; use `{0}`"]
    ] },
    { p: "Designated initialisers (C99) are great for lookup tables indexed by an enum or a command code: `const char *names[] = { [CMD_READ] = \"read\", [CMD_WRITE] = \"write\" };`. The table stays correct if someone reorders the enum." },
    { h: "No bounds checking" },
    { p: "C will happily compute `base + 10 * 4` for a 5-element array and read or write there. The result is **undefined behaviour**: you may corrupt a neighbouring variable, a saved register or the return address, and the symptom may appear far away from the bug. Nothing crashes reliably, which is what makes these bugs expensive." },
    { diagram: String.raw`stack (one possible layout):

  +-------+-------+-------+-------+-------+--------+-----------------+
  | a[0]  | a[1]  | a[2]  | a[3]  | a[4]  | count  | return address  |
  +-------+-------+-------+-------+-------+--------+-----------------+
                                            ^
                                  a[5] = 0 lands here: count is now 0`,
      caption: "An off-by-one write silently changes a different variable." },
    { h: "Off-by-one: think in half-open ranges" },
    { list: [
      "Valid indexes are `0` .. `n - 1`. The loop is `for (i = 0; i < n; i++)`. Seeing `<=` next to an array size is a red flag.",
      "Use half-open ranges `[begin, end)`: the element count is `end - begin`, an empty range is `begin == end`, and splitting `[0, n)` at `m` gives `[0, m)` and `[m, n)` with no overlap.",
      "Counting down with an unsigned index is a trap: `for (size_t i = n - 1; i >= 0; i--)` never ends because `i >= 0` is always true. Write `for (size_t i = n; i-- > 0; )`.",
      "A pointer one past the end (`a + n`) may be formed and compared, but never dereferenced."
    ] },
    { h: "Arrays cannot be assigned or compared" },
    { p: "In most expressions an array name turns into a pointer, so `b = a` would mean \"assign a pointer to an array\", which is not allowed, and `a == b` compares two addresses, which is always false for different arrays. Copy with a loop or `memcpy(dst, src, sizeof dst)`, compare with a loop or `memcmp`. Arrays are also not returned from functions; the caller passes in a buffer to fill." },
    { h: "Variable-length arrays" },
    { p: "C99 added VLAs: `int buf[n];` where `n` is known only at run time. They live on the stack, and there is no way to detect failure: if `n` is too large you overflow the stack silently. C11 made them optional (`__STDC_NO_VLA__`). On a microcontroller with a 1-4 KB stack, a VLA sized by input data is a crash waiting to happen. Use a fixed maximum size, or `malloc` with a check on a PC." },
    { h: "Reading array code like a pro" },
    { table: [
      ["You see", "Read it as"],
      ["`const int a[], size_t n`", "read-only input array and its length"],
      ["`int out[], size_t cap`", "a buffer the function fills, with its capacity"],
      ["`sizeof buf`", "bytes of the whole array (only if `buf` is a real array here)"],
      ["`a[i]` with `i` from input", "where is `i` checked against the length?"],
      ["`memset(a, 0, sizeof a)`", "zero all bytes of the array"],
      ["`static const uint8_t lut[256]`", "a lookup table; on a microcontroller it lives in flash"]
    ] },
    { note: "Every time an index comes from outside (a UART byte, a packet length, a user value), a seasoned programmer looks for the bounds check before the access. `if (idx < COUNT(table)) x = table[idx];` is the shape. Missing it is the most common security bug in C.", kind: "eye" },
    { note: "Common traps: `<=` in the loop condition; `sizeof` on an array parameter; `memset(a, 0, n)` with an element count instead of bytes; returning a pointer to a local array; assuming a local array starts zeroed; comparing arrays with `==`.", kind: "watch" },
    { h: "On the STM32" },
    { note: "Arrays are the embedded workhorse: DMA receive buffers (`static uint8_t rx_buf[64];`), ADC sample windows, and lookup tables. Mark tables `static const` so the linker places them in flash instead of copying them into the F446's 128 KB of RAM at startup. Keep large buffers `static` or global instead of local: the default CubeMX stack is only 1 KB (`_Min_Stack_Size = 0x400`), and a local `uint8_t buf[2048]` will overflow it with no error message. And since DMA writes behind the CPU's back, a ring buffer index must always be reduced with `% N` or `& (N - 1)` before use.", kind: "embedded" },
    { note: "An array is N elements back to back with no stored length. `a[i]` is base + i * sizeof(element). `sizeof a / sizeof a[0]` gives the count only where the array is declared; parameters are pointers, so pass the count. Partial initialisers zero the rest. No bounds checks: loop `i < n`. Arrays cannot be assigned or compared; use loops or `memcpy`. Avoid VLAs on embedded.", kind: "remember" }
  ],
  task: {
    title: "Sample buffer toolkit",
    goal: "You will write the small array functions every firmware has: print, sum, min/max, reverse in place and copy, all taking an array plus its count. This trains the count idiom, passing arrays with a length, half-open loops, and the fact that a copy is a separate block of memory.",
    steps: [
      "In `main`, compute `n` with the `sizeof` idiom and print `sizeof samples` and `n`.",
      "Write `sum_arr`, `min_arr` and `max_arr`. They take `const int a[], size_t n` and loop with `i < n`.",
      "Print the average with `%.3f`. Convert to `double` before dividing so you do not get integer division.",
      "Write `reverse` that swaps `a[i]` and `a[n - 1 - i]` for the first half of the array.",
      "Write `copy_arr`, copy the reversed samples into `backup`, set `backup[0] = 99`, and print both first elements to show they are independent."
    ],
    starter: String.raw`#include <stdio.h>
#include <stddef.h>

static void print_arr(const char *label, const int a[], size_t n)
{
    printf("%s:", label);
    for (size_t i = 0; i < n; i++)
        printf(" %d", a[i]);
    printf("\n");
}

static int sum_arr(const int a[], size_t n)
{
    /* TODO */
    (void)a; (void)n;
    return 0;
}

static int min_arr(const int a[], size_t n)
{
    /* TODO */
    (void)a; (void)n;
    return 0;
}

static int max_arr(const int a[], size_t n)
{
    /* TODO */
    (void)a; (void)n;
    return 0;
}

static void reverse(int a[], size_t n)
{
    /* TODO: swap a[i] and a[n - 1 - i] for the first half */
    (void)a; (void)n;
}

static void copy_arr(int dst[], const int src[], size_t n)
{
    /* TODO */
    (void)dst; (void)src; (void)n;
}

int main(void)
{
    int samples[8] = { 12, 7, 19, 3, 15, 7, 22, 10 };
    int backup[8];
    size_t n = 8;   /* TODO: use the sizeof idiom instead */

    print_arr("samples", samples, n);
    printf("sum=%d min=%d max=%d\n",
           sum_arr(samples, n), min_arr(samples, n), max_arr(samples, n));

    reverse(samples, n);
    copy_arr(backup, samples, n);
    (void)backup;
    /* TODO: print the reversed array, the copy, then change the copy */
    return 0;
}`,
    expected: String.raw`sizeof samples = 32, count = 8
samples: 12 7 19 3 15 7 22 10
sum=95 min=3 max=22 avg=11.875
reversed: 10 22 7 15 3 19 7 12
backup: 10 22 7 15 3 19 7 12
backup[0]=99 samples[0]=10`,
    hints: [
      "Start `min_arr` with `int m = a[0];` and loop from `i = 1`. That avoids inventing a fake \"very large\" starting value.",
      "In `reverse`, loop `for (size_t i = 0; i < n / 2; i++)`. With 8 elements that is 4 swaps; with 7 the middle element stays put.",
      "Average: `(double)sum / n`. Without the cast, `95 / 8` is integer division and gives 11."
    ],
    solution: String.raw`#include <stdio.h>
#include <stddef.h>

static void print_arr(const char *label, const int a[], size_t n)
{
    printf("%s:", label);
    for (size_t i = 0; i < n; i++)
        printf(" %d", a[i]);
    printf("\n");
}

static int sum_arr(const int a[], size_t n)
{
    int s = 0;
    for (size_t i = 0; i < n; i++)
        s += a[i];
    return s;
}

static int min_arr(const int a[], size_t n)
{
    int m = a[0];
    for (size_t i = 1; i < n; i++)
        if (a[i] < m)
            m = a[i];
    return m;
}

static int max_arr(const int a[], size_t n)
{
    int m = a[0];
    for (size_t i = 1; i < n; i++)
        if (a[i] > m)
            m = a[i];
    return m;
}

static void reverse(int a[], size_t n)
{
    for (size_t i = 0; i < n / 2; i++) {
        int tmp = a[i];
        a[i] = a[n - 1 - i];
        a[n - 1 - i] = tmp;
    }
}

static void copy_arr(int dst[], const int src[], size_t n)
{
    for (size_t i = 0; i < n; i++)
        dst[i] = src[i];
}

int main(void)
{
    int samples[8] = { 12, 7, 19, 3, 15, 7, 22, 10 };
    int backup[8];
    size_t n = sizeof samples / sizeof samples[0];

    printf("sizeof samples = %zu, count = %zu\n", sizeof samples, n);
    print_arr("samples", samples, n);

    int sum = sum_arr(samples, n);
    printf("sum=%d min=%d max=%d avg=%.3f\n",
           sum, min_arr(samples, n), max_arr(samples, n), (double)sum / n);

    reverse(samples, n);
    print_arr("reversed", samples, n);

    copy_arr(backup, samples, n);
    print_arr("backup", backup, n);

    backup[0] = 99;
    printf("backup[0]=%d samples[0]=%d\n", backup[0], samples[0]);
    return 0;
}`,
    explain: "Every helper takes `(array, count)` because inside a function the array is only a pointer and `sizeof` would give 8, not 32. `main` is the one place that can compute the count with the `sizeof` idiom. The read-only helpers take `const int a[]`, which documents and enforces that they do not modify the data. `reverse` swaps symmetric pairs for `n / 2` steps, the classic in-place two-index pattern; note `n - 1 - i` is the mirror index and is never `n`. The average needs the `(double)` cast, otherwise 95 / 8 is integer division. Finally, `backup` is its own 32-byte block, so changing it leaves `samples` untouched: there is no aliasing because arrays are never assigned, only copied element by element."
  }
});
