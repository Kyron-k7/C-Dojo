Dojo.section({
  id: "arrptr", order: 5, track: "advanced",
  title: "Arrays and Pointers",
  blurb: "Arrays are not pointers, but they decay into one; learn exactly when, what pointer arithmetic really does, and how to read `*p++` loops like a pro.",
  quiz: [
    { kind: "predict",
      q: "What does this print?",
      code: String.raw`#include <stdio.h>
int main(void) {
    int a[] = {4, 8, 15, 16, 23};
    printf("%zu\n", sizeof a / sizeof a[0]);
}`,
      opts: ["`20`", "`5`", "`8`", "`4`"],
      a: 1,
      why: "Here `a` is a real array, so `sizeof a` is the whole array (20 bytes). Dividing by one element's size (4) gives the element count, 5. This only works where the array itself is in scope." },
    { kind: "predict",
      q: "What does this print?",
      code: String.raw`#include <stdio.h>
int main(void) {
    int a[] = {10, 20, 30, 40};
    int *p = a + 1;
    printf("%d %d\n", *p + 1, *(p + 1));
}`,
      opts: ["`20 30`", "`11 20`", "`30 30`", "`21 30`"],
      a: 3,
      why: "`p` points at `a[1]` (20). `*p + 1` reads 20 then adds 1: 21. `*(p + 1)` moves one element forward first, then reads `a[2]`: 30. The parentheses decide which happens first." },
    { kind: "predict",
      q: "What does this print on a typical 64-bit PC?",
      code: String.raw`#include <stdio.h>
void f(int a[10]) {
    printf("%zu\n", sizeof a);
}
int main(void) {
    int arr[10] = {0};
    f(arr);
}`,
      opts: ["`40`", "`10`", "`8`", "`4`"],
      a: 2,
      why: "An array parameter is really a pointer parameter: `int a[10]` means `int *a`, and the 10 is ignored. So `sizeof a` is the pointer size, 8. gcc warns about exactly this. Pass the length as a separate argument." },
    { kind: "bug",
      q: "What is the bug?",
      code: String.raw`char *s = "hello";
s[0] = 'H';
puts(s);`,
      opts: ["It writes into a string literal: undefined behaviour, often a crash. Use `char s[] = \"hello\";`", "It should be `s[1]`; index 0 is the length", "`puts` needs a `'\\n'` in the string", "Nothing; it prints `Hello`"],
      a: 0,
      why: "`s` points at a string literal, which may live in read-only memory (flash on the STM32). Modifying it is undefined. `char s[] = \"hello\";` makes a writable array copy. Pros write `const char *s` for literals so the compiler stops the mistake." },
    { kind: "read",
      q: "What does this function do?",
      code: String.raw`void copy(char *d, const char *s) {
    while ((*d++ = *s++))
        ;
}`,
      opts: ["Compares `d` and `s`", "Copies `s` into `d` but leaves out the `'\\0'`", "Copies `s` into `d`, including the terminating `'\\0'`", "Loops forever because the body is empty"],
      a: 2,
      why: "Each step copies one char and moves both pointers. The value of the assignment is the char just copied, so the loop stops right after copying `'\\0'`. This is `strcpy`, and the reason it overflows when `d` is too small." },
    { kind: "eye",
      q: "What does a seasoned reader see in these two declarations?",
      code: String.raw`int (*p)[4];
int *q[4];`,
      opts: ["Both are arrays of 4 pointers to `int`", "`p` is an array of 4 pointers; `q` is a pointer to an array", "The same type in two styles", "`p` is one pointer to an array of 4 ints; `q` is an array of 4 pointers to `int`"],
      a: 3,
      why: "Read from the name outward, parentheses first. `(*p)` says p is a pointer, `[4]` says to an array of 4, `int` says of ints. Without parentheses `[]` binds first, so `q` is an array of 4 things, each an `int *`. `p + 1` jumps 16 bytes; `q + 1` jumps one pointer." },
    { kind: "concept",
      q: "Given `int a[5]; int *p = a;`, which line does not compile?",
      opts: ["`p++;`", "`a++;`", "`p = a + 2;`", "`*(a + 1) = 3;`"],
      a: 1,
      why: "`a` names the array object; it is not a pointer variable, so you cannot assign to it or increment it. In an expression it decays to a pointer value, which is why `a + 2` and `*(a + 1)` are fine." }
  ],
  lesson: [
    { h: "Why this topic trips everyone" },
    { p: "C lets you write `a[i]` on an array and `p[i]` on a pointer, pass an array to a function that takes a pointer, and walk an array with `p++`. So it looks like arrays and pointers are the same thing. They are not. An **array** is a block of elements. A **pointer** is a variable that holds an address. The bridge between them is one rule called **decay**. Learn that rule exactly and most pointer code becomes readable." },
    { h: "The mental model" },
    { diagram: String.raw`int a[4] = {10, 20, 30, 40};
int *p = a;          /* same as p = &a[0] */

 address: 0x1000  0x1004  0x1008  0x100C
         +-------+-------+-------+-------+
      a  |  10   |  20   |  30   |  40   |   16 bytes, no stored length
         +-------+-------+-------+-------+
           ^       ^
           |       |
           p      p + 1  (adds 1 * sizeof(int) = 4 bytes)

         +---------+
      p  | 0x1000  |   a separate 8-byte variable (4 on STM32)
         +---------+`,
      caption: "The array is the 16 bytes. The pointer is a separate variable that holds the address of the first one." },
    { p: "`a` has no box of its own holding an address. It is the 16 bytes. `p` is its own box. That is why `sizeof a` is 16 but `sizeof p` is 8, why `p++` is fine but `a++` is a compile error, and why `&p` and `&a` are different addresses." },
    { h: "Decay: the one rule" },
    { p: "In almost every expression, an array name is converted to a pointer to its first element. `a` becomes `&a[0]`, with type `int *`. There are only three exceptions, and they explain most surprises:" },
    { list: [
      "`sizeof a` gives the size of the whole array.",
      "`&a` gives a pointer to the whole array, type `int (*)[4]`. Same address as `&a[0]`, different type: `&a + 1` jumps 16 bytes.",
      "A string literal initializing a char array: `char s[] = \"hi\";` copies the characters into the array."
    ] },
    { p: "Function parameters are where decay hurts. You cannot pass an array by value. `void f(int a[10])`, `void f(int a[])` and `void f(int *a)` are the **same declaration**. Inside `f`, `a` is a pointer, `sizeof a` is 8, and the 10 is just a comment. That is why every serious array function takes a length: `void f(const int *a, size_t n)`." },
    { note: "The `sizeof a / sizeof a[0]` count trick only works where `a` is a real array. Inside a function that received the array, it silently gives `8 / 4 = 2` on a PC. gcc warns about it by default (`-Wsizeof-array-argument`). Compute the count at the call site and pass it.", kind: "watch" },
    { h: "Pointer arithmetic, precisely" },
    { list: [
      "`p + n` moves `n` **elements**, not bytes: the address goes up by `n * sizeof *p`.",
      "`a[i]` is defined as `*(a + i)`. That is the whole definition of indexing.",
      "`q - p` (two pointers into the same array) gives the number of elements between them, type `ptrdiff_t`, printed with `%td`.",
      "Comparing `p < q` is defined only within one array (or one past its end).",
      "You may form the address one past the end (`a + n`) to use as a stop marker, but you may not dereference it.",
      "Going further outside the array, even without dereferencing, is undefined behaviour."
    ] },
    { table: [
      ["Expression", "Type", "Value for the diagram above"],
      ["`a` (in an expression)", "`int *`", "0x1000"],
      ["`&a[0]`", "`int *`", "0x1000"],
      ["`&a`", "`int (*)[4]`", "0x1000"],
      ["`a + 1`", "`int *`", "0x1004"],
      ["`&a + 1`", "`int (*)[4]`", "0x1010 (one whole array later)"],
      ["`*(a + 2)` or `a[2]`", "`int`", "30"],
      ["`sizeof a`", "`size_t`", "16"],
      ["`sizeof p`", "`size_t`", "8 (4 on STM32)"]
    ] },
    { h: "Reading star-plus-plus at a glance" },
    { p: "Postfix `++` binds tighter than `*`. So `*p++` means: use `*p`, and afterwards move `p` to the next element. It is the core of every C walking loop. Learn the four forms by sight:" },
    { table: [
      ["Form", "Reads as", "Moves"],
      ["`*p++`", "value here, then step pointer", "pointer"],
      ["`*++p`", "step pointer, then value there", "pointer"],
      ["`(*p)++`", "increment the value here", "value"],
      ["`++*p`", "increment the value here, use the new value", "value"]
    ] },
    { code: String.raw`size_t my_strlen(const char *s)
{
    const char *p = s;
    while (*p)          /* stop at the '\0' */
        p++;
    return (size_t)(p - s);   /* elements between them */
}

int sum(const int *p, const int *end)
{
    int total = 0;
    while (p < end)
        total += *p++;  /* read, then step */
    return total;
}
/* call: sum(a, a + n) -- end is one past the last element */`,
      caption: "Two idioms: walk to a sentinel, and walk to an end pointer. Pointer subtraction gives the length." },
    { note: "A pro reads `while ((*d++ = *s++));` as one word: \"strcpy\". They read `for (p = a; p < a + n; p++)` as \"visit every element\", and `p - a` as \"index of p\". They also notice `const`: `const char *s` means the function only reads the string. And they spot `int (*p)[4]` (pointer to a row) versus `int *p[4]` (four pointers) by the parentheses alone.", kind: "eye" },
    { h: "Strings: array or pointer to a literal?" },
    { code: String.raw`char buf[] = "hello";       /* 6-byte array on the stack, writable */
const char *msg = "hello";  /* pointer to a literal in read-only memory */

buf[0] = 'H';   /* fine */
/* msg[0] = 'H';   compile error thanks to const; without const, UB */

sizeof buf;     /* 6: includes the '\0' */
sizeof msg;     /* 8: just the pointer */`,
      caption: "Same text, very different objects." },
    { h: "2D arrays and row pointers" },
    { p: "`int g[2][3]` is an array of 2 rows, each an array of 3 ints, stored row after row. `g` decays to a pointer to its first **row**: type `int (*)[3]`. So a function that takes a 2D array is written `void f(int (*g)[3], size_t rows)` or equivalently `int g[][3]`. The column count must be known, because `g + 1` has to jump a whole row (12 bytes)." },
    { diagram: String.raw`int g[2][3] = {{1, 2, 3}, {4, 5, 6}};

 g       -> +---+---+---+   g[0]  (row 0, 12 bytes)
            | 1 | 2 | 3 |
 g + 1   -> +---+---+---+   g[1]  (row 1)
            | 4 | 5 | 6 |
            +---+---+---+
 g[1][2] == *(*(g + 1) + 2) == 6`,
      caption: "One row = one step of `g + 1`." },
    { note: "Traps: `sizeof` on an array parameter; modifying a string literal; reading past the end (`i <= n`); returning a pointer to a local array; mixing up `*p++` and `(*p)++`; passing a 2D array to `int **` (wrong type: an array of rows is not an array of pointers).", kind: "watch" },
    { h: "On the STM32" },
    { note: "Embedded code is full of buffers passed as pointer plus length: `HAL_UART_Transmit(&huart2, tx_buf, sizeof tx_buf, 100)` works because `tx_buf` is a real array at the call site. Inside your own `uart_send(const uint8_t *buf, size_t len)`, `sizeof buf` would be 4 on the Cortex-M4, not the buffer size. A ring buffer is just `static uint8_t rb[64];` plus head and tail indexes. Registers that come in arrays use the same arithmetic: in CMSIS, `GPIOA->AFR[1]` is the second 32-bit word of a `uint32_t AFR[2]` member, and a raw pointer like `volatile uint32_t *reg = &GPIOA->MODER; reg[5]` steps 4 bytes per element, which matches the reference manual's register offsets. String literals live in flash, so writing to one is not just UB in theory: it does nothing or hard faults.", kind: "embedded" },
    { note: "An array is a block; a pointer is an address in a variable. Arrays decay to a pointer to the first element everywhere except `sizeof`, `&` and char-array initialization. Array parameters are pointers, so pass the length. `p + n` moves `n` elements; `a[i]` is `*(a + i)`; `q - p` counts elements. `*p++` reads then steps the pointer; `(*p)++` changes the value. `int (*p)[N]` is a row pointer; `int *p[N]` is an array of pointers.", kind: "remember" }
  ],
  task: {
    title: "Build a pointer-walking toolkit",
    goal: "You will rewrite four everyday array jobs using pointers instead of indexes: sum with an end pointer, reverse in place with two pointers, string length by pointer subtraction, and printing a 2D array through a row pointer. Then you will measure a row's stride in bytes. Each one makes you think in addresses and element steps instead of `i`.",
    steps: [
      "Write `sum(const int *p, const int *end)` with a `while (p < end)` loop and `*p++`. Call it as `sum(a, a + n)`.",
      "Write `reverse(int *a, size_t n)` with two pointers `lo` and `hi` that walk toward each other and swap.",
      "Write `my_strlen` that walks to the `'\\0'` and returns the pointer difference.",
      "Write `print_grid(int (*g)[3], size_t rows)` that prints each row as `row R: x y z`.",
      "In `main`, print the byte distance between `grid + 1` and `grid` by casting both to `char *` and subtracting."
    ],
    starter: String.raw`#include <stdio.h>
#include <stddef.h>

static int sum(const int *p, const int *end)
{
    /* TODO: add up every element from p up to (not including) end */
    (void)p; (void)end;
    return 0;
}

static void reverse(int *a, size_t n)
{
    /* TODO: swap with two pointers walking toward the middle */
    (void)a; (void)n;
}

static size_t my_strlen(const char *s)
{
    /* TODO: walk to the terminator, return the pointer difference */
    (void)s;
    return 0;
}

static void print_grid(int (*g)[3], size_t rows)
{
    /* TODO: print "row R: a b c" for each row */
    (void)g; (void)rows;
}

static void print_arr(const char *label, const int *a, size_t n)
{
    printf("%s:", label);
    for (const int *p = a; p < a + n; p++)
        printf(" %d", *p);
    printf("\n");
}

int main(void)
{
    int a[] = {1, 2, 3, 4, 5, 6};
    size_t n = sizeof a / sizeof a[0];

    printf("n=%zu sum=%d\n", n, sum(a, a + n));
    reverse(a, n);
    print_arr("reversed", a, n);
    printf("len(\"stm32\")=%zu\n", my_strlen("stm32"));

    int grid[2][3] = {{1, 2, 3}, {4, 5, 6}};
    print_grid(grid, 2);
    /* TODO: print the row stride in bytes */
    return 0;
}`,
    expected: String.raw`n=6 sum=21
reversed: 6 5 4 3 2 1
len("stm32")=5
row 0: 1 2 3
row 1: 4 5 6
row stride=12 bytes`,
    hints: [
      "`sum`: `int total = 0; while (p < end) total += *p++;` reads the element, then steps the pointer.",
      "`reverse`: start with `int *lo = a, *hi = a + n - 1;` (guard `n < 2` first) and loop `while (lo < hi)`, swapping `*lo` and `*hi` and moving both.",
      "Stride: `(char *)(grid + 1) - (char *)grid` counts bytes because a `char` is 1 byte; print it with `%td`."
    ],
    solution: String.raw`#include <stdio.h>
#include <stddef.h>

static int sum(const int *p, const int *end)
{
    int total = 0;
    while (p < end)
        total += *p++;
    return total;
}

static void reverse(int *a, size_t n)
{
    if (n < 2)
        return;
    int *lo = a;
    int *hi = a + n - 1;
    while (lo < hi) {
        int t = *lo;
        *lo++ = *hi;
        *hi-- = t;
    }
}

static size_t my_strlen(const char *s)
{
    const char *p = s;
    while (*p)
        p++;
    return (size_t)(p - s);
}

static void print_grid(int (*g)[3], size_t rows)
{
    for (size_t r = 0; r < rows; r++) {
        printf("row %zu:", r);
        for (const int *p = g[r]; p < g[r] + 3; p++)
            printf(" %d", *p);
        printf("\n");
    }
}

static void print_arr(const char *label, const int *a, size_t n)
{
    printf("%s:", label);
    for (const int *p = a; p < a + n; p++)
        printf(" %d", *p);
    printf("\n");
}

int main(void)
{
    int a[] = {1, 2, 3, 4, 5, 6};
    size_t n = sizeof a / sizeof a[0];

    printf("n=%zu sum=%d\n", n, sum(a, a + n));
    reverse(a, n);
    print_arr("reversed", a, n);
    printf("len(\"stm32\")=%zu\n", my_strlen("stm32"));

    int grid[2][3] = {{1, 2, 3}, {4, 5, 6}};
    print_grid(grid, 2);
    printf("row stride=%td bytes\n", (char *)(grid + 1) - (char *)grid);
    return 0;
}`,
    explain: "`n` is computed in `main`, where `a` is still a real array; every function receives a pointer and a length or an end pointer instead. `sum` uses the half-open range `[p, end)`: `a + n` is the legal one-past-the-end address, used only for comparison. `reverse` swaps from both ends, and `*lo++ = *hi` writes through `lo` and then steps it, the same postfix rule as `*p++`. `my_strlen` never counts: the pointer difference `p - s` is the length, because subtraction gives elements. In `print_grid`, `g` has type `int (*)[3]`, so `g[r]` is row `r` (which decays to `int *` for the inner walk), and `grid + 1` is one whole row later. Casting to `char *` turns the element difference into a byte difference: 3 ints times 4 bytes is 12."
  }
});
