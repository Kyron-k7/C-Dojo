Dojo.section({
  id: "ptrarith", order: 10, track: "advanced",
  title: "Pointer arithmetic",
  blurb: "How `p + 1`, `p - q`, `a[i]` and `*p++` really work, the one-past-the-end rule, and the loop idioms pros read at a glance.",
  quiz: [
    { kind: "predict",
      q: "What does this print?",
      code: String.raw`#include <stdio.h>
int main(void) {
    int a[5] = {10, 20, 30, 40, 50};
    int *p = a + 1;
    printf("%d %d\n", *(p + 2), p[-1]);
}`,
      opts: ["`30 10`", "`40 10`", "`40 20`", "Undefined behaviour: negative index"],
      a: 1,
      why: "`p` points at `a[1]`. `p + 2` is `a[3]`, which is 40. `p[-1]` is `*(p - 1)`, which is `a[0]`, 10. A negative index is fine as long as the result stays inside the array." },

    { kind: "concept",
      q: "Assume 4-byte `int`. `int *p` holds the address `0x1000`. What address does `p + 3` hold?",
      opts: ["`0x100C`", "`0x1003`", "`0x1004`", "`0x1030`"],
      a: 0,
      why: "Pointer arithmetic counts in **elements**, not bytes. `p + 3` moves 3 ints, which is 3 * 4 = 12 bytes: `0x1000 + 0xC`." },

    { kind: "predict",
      q: "What does this print?",
      code: String.raw`#include <stdio.h>
int main(void) {
    int a[] = {1, 2, 3};
    int *p = a;
    int x = *p++;
    int y = (*p)++;
    printf("%d %d %d\n", x, y, a[1]);
}`,
      opts: ["`1 2 2`", "`2 3 3`", "`1 2 3`", "`1 3 3`"],
      a: 2,
      why: "`*p++` is `*(p++)`: read `a[0]` (1), then move `p` to `a[1]`. `(*p)++` increments the target: `y` gets the old value 2 and `a[1]` becomes 3." },

    { kind: "bug",
      q: "What is wrong with this loop?",
      code: String.raw`int a[5] = {1, 2, 3, 4, 5};
int sum = 0;
for (int *p = a; p <= a + 5; p++)
    sum += *p;`,
      opts: ["Forming `a + 5` is itself undefined behaviour", "It also reads `*(a + 5)`, one past the end: undefined behaviour. The test should be `p < a + 5`", "`p++` skips every other element", "`sum` overflows"],
      a: 1,
      why: "`a + 5` is the one-past-the-end pointer. Computing it and comparing with it is legal. Dereferencing it is not. With `<=` the last pass does `*(a + 5)`." },

    { kind: "read",
      q: "What does `f` compute?",
      code: String.raw`size_t f(const char *s)
{
    const char *start = s;
    while (*s)
        s++;
    return (size_t)(s - start);
}`,
      opts: ["The address of the terminating `'\\0'`", "The length including the `'\\0'`", "The number of non-space characters", "The number of characters before `'\\0'`, like `strlen`"],
      a: 3,
      why: "The loop stops with `s` pointing at the `'\\0'`. Subtracting two pointers into the same array gives the number of elements between them, so `s - start` is the length without the terminator." },

    { kind: "predict",
      q: "Assume 4-byte `int`. What does this print?",
      code: String.raw`#include <stdio.h>
int main(void) {
    int a[4];
    char *base = (char *)a;
    printf("%d %d\n", (int)((char *)(a + 1) - base),
                      (int)((char *)(&a + 1) - base));
}`,
      opts: ["`4 4`", "`1 1`", "`4 16`", "`1 4`"],
      a: 2,
      why: "`a` decays to `int *`, so `a + 1` moves one int: 4 bytes. `&a` is a pointer to the whole array, type `int (*)[4]`, so `&a + 1` moves one whole array: 16 bytes. Same address, different type, different step." },

    { kind: "eye",
      q: "What does a seasoned programmer notice about `end`?",
      code: String.raw`char buf[16];
char *end = buf + sizeof buf;
for (char *p = buf; p < end; p++)
    *p = 0;`,
      opts: ["`end` is out of bounds, so computing it is undefined behaviour", "`sizeof buf` is 8 here, the size of a pointer", "`end` points at the last element, `buf[15]`", "`end` is one past the last element: fine to compute and compare, never to dereference"],
      a: 3,
      why: "This is the half-open range idiom `[buf, end)`. C guarantees the one-past-the-end address exists for comparisons. And `buf` is a real array here, so `sizeof buf` is 16." }
  ],

  lesson: [
    { h: "Why pointer arithmetic exists" },
    { p: "Data in C sits in arrays: strings, buffers, sample blocks, register banks. Pointer arithmetic lets you **walk** that data: point at one element, then the next, then stop at the end. It is how `strlen`, `memcpy` and every UART receive buffer work under the hood." },
    { p: "There is only one rule to learn, plus a few limits. The rule: **adding n to a pointer moves it n elements, not n bytes.**" },

    { h: "The scaling rule" },
    { p: "If `p` has type `T *`, then `p + n` is the address `n * sizeof(T)` bytes further on. The compiler does the multiplication for you. That is why the pointer's type matters: it is the step size." },
    { diagram: String.raw`int a[5] = {10, 20, 30, 40, 50};      (4-byte int)

 address  0x1000  0x1004  0x1008  0x100C  0x1010  0x1014
         +-------+-------+-------+-------+-------+
         |  10   |  20   |  30   |  40   |  50   |
         +-------+-------+-------+-------+-------+
 index      [0]     [1]     [2]     [3]     [4]
            ^       ^                       ^       ^
            a       p = a+1             p+3 = a+4   a+5 (one past end)

 p + 2   -> 0x1004 + 2*4 = 0x100C  -> *(p+2) == 40
 p - 1   -> 0x1004 - 1*4 = 0x1000  -> p[-1]  == 10`,
      caption: "One step of an `int *` is 4 bytes. One step of a `char *` is 1 byte. One step of a `uint32_t *` is 4 bytes." },
    { table: [
      ["Pointer type", "sizeof target", "`p + 1` moves"],
      ["`char *` / `uint8_t *`", "1", "1 byte"],
      ["`uint16_t *`", "2", "2 bytes"],
      ["`int *` / `uint32_t *`", "4", "4 bytes"],
      ["`double *`", "8", "8 bytes"],
      ["`int (*)[4]` (pointer to array of 4 int)", "16", "16 bytes"],
      ["`struct S *`", "`sizeof(struct S)`", "one whole struct"]
    ] },

    { h: "`a[i]` is just `*(a + i)`" },
    { p: "The subscript operator is defined by pointer arithmetic. `a[i]` means exactly `*(a + i)`. That works because the array name **decays** to a pointer to element 0 in almost every expression." },
    { code: String.raw`int a[5] = {10, 20, 30, 40, 50};
int *p = a;        /* same as &a[0]                  */

a[3]               /* *(a + 3)  -> 40                */
p[3]               /* *(p + 3)  -> 40                */
*(p + 3)           /* 40                             */
3[a]               /* *(3 + a)  -> 40 (legal, never write it) */
&a[3]              /* a + 3, the address of element 3 */`,
      caption: "Indexing a pointer and indexing an array are the same operation." },
    { p: "So a negative index is fine when the pointer is in the middle of an array: `p[-1]` is `*(p - 1)`. What matters is that the result lands inside the array." },
    { note: "The array decays in most expressions, but **not** with `sizeof` or `&`. `sizeof a` is the whole array (20 bytes). `&a` is a pointer to the whole array, type `int (*)[5]`. It has the same address as `a`, but `&a + 1` steps over the entire array.", kind: "watch" },

    { h: "Pointer minus pointer" },
    { p: "Subtracting two pointers into the **same array** gives the number of elements between them, as a signed `ptrdiff_t` (from `<stddef.h>`, printed with `%td`). It is the inverse of addition: if `q == p + n` then `q - p == n`." },
    { code: String.raw`const char *s = "nucleo";
const char *hit = strchr(s, 'l');   /* points at s[3]  */
ptrdiff_t index = hit - s;          /* 3               */

const char *e = s;
while (*e) e++;                     /* e at the '\0'   */
size_t len = (size_t)(e - s);       /* 6 = strlen(s)   */`,
      caption: "\"Where did I find it?\" is a pointer subtraction." },
    { p: "Adding two pointers is meaningless and does not compile. Subtracting pointers into different arrays is undefined behaviour." },

    { h: "The one-past-the-end rule" },
    { p: "You may form pointers from the first element up to **one past the last** element. Nothing else. The one-past-the-end pointer may be computed and compared, but never dereferenced. Going further, or before the start, is undefined behaviour even if you never dereference it." },
    { table: [
      ["For `int a[5]`", "Compute it?", "Compare it?", "Dereference it?"],
      ["`a` to `a + 4`", "yes", "yes", "yes"],
      ["`a + 5` (one past end)", "yes", "yes", "**no**"],
      ["`a + 6`, `a - 1`", "**no** (UB)", "no", "no"]
    ] },
    { p: "This rule is what makes the **half-open range** idiom work: a range is `[begin, end)`, and you loop `while (p < end)`. The length is `end - begin`. An empty range is `begin == end`. No off-by-one is possible if you stick to it." },
    { code: String.raw`int sum_range(const int *begin, const int *end)
{
    int sum = 0;
    for (const int *p = begin; p < end; p++)
        sum += *p;
    return sum;
}

sum_range(a, a + 5);      /* whole array      */
sum_range(a + 1, a + 3);  /* a[1] and a[2]    */`,
      caption: "`<`, never `<=`. The `<=` version reads one element too many." },
    { note: "A loop written `p <= a + n` reads `*(a + n)`, one element past the end. It often \"works\" on a PC and then corrupts or faults on the board. When you see `<=` with an end pointer or a length, stop and check.", kind: "watch" },

    { h: "`*p++` and friends: precedence decides" },
    { p: "Postfix `++` binds tighter than unary `*`. So `*p++` is `*(p++)`: use the current target, then move the pointer. If you want to change the target, you need parentheses." },
    { table: [
      ["Expression", "Value used", "Side effect"],
      ["`*p++`", "`*p` (old position)", "p moves to the next element"],
      ["`*++p`", "`*(p+1)` (new position)", "p moves first"],
      ["`(*p)++`", "old value of `*p`", "the target is incremented, p stays"],
      ["`++*p`", "new value of `*p`", "the target is incremented, p stays"]
    ] },
    { code: String.raw`void copy(char *dst, const char *src)
{
    while ((*dst++ = *src++) != '\0')
        ;               /* the classic strcpy loop */
}`,
      caption: "Read it as: copy one char, advance both, stop after copying the terminator." },

    { h: "Idioms to read at a glance" },
    { table: [
      ["Idiom", "What it does"],
      ["`while (*s) s++;`", "move `s` to the string's `'\\0'`"],
      ["`end - begin`", "number of elements in the range"],
      ["`for (p = a; p < a + n; p++)`", "visit every element"],
      ["`T *end = a + sizeof a / sizeof a[0];`", "one-past-end of a real array"],
      ["`*dst++ = *src++;`", "copy one element, advance both"],
      ["`char *l = s, *r = s + len - 1; while (l < r) ...`", "two pointers closing in (reverse, palindrome)"],
      ["`(uint8_t *)base + offset`", "byte offset from a base address"]
    ] },

    { h: "Bytes vs elements: casting to step by bytes" },
    { p: "Sometimes you need a byte offset, not an element offset: parsing a packet, or reaching a register at `base + 0x14`. Cast to a byte pointer first, add the byte offset, then cast to the type you want." },
    { code: String.raw`uint32_t *base = (uint32_t *)0x40020000u;

uint32_t *r1 = base + 0x14;                          /* WRONG: 0x14 * 4 = 0x50 bytes */
uint32_t *r2 = (uint32_t *)((uint8_t *)base + 0x14); /* right: 0x14 bytes            */
uint32_t *r3 = base + 0x14 / 4;                      /* also right: 5 words          */`,
      caption: "Datasheets give byte offsets. A `uint32_t *` counts words." },
    { note: "Arithmetic on `void *` is a GNU extension, not standard C. gcc accepts `vp + 1` (as one byte) but `-pedantic` warns. Cast to `unsigned char *` or `uint8_t *` instead.", kind: "watch" },

    { note: "On the STM32 every peripheral is a block of 32-bit registers at a base address, and the reference manual lists each register by byte offset: GPIOA is at `0x40020000`, MODER at `+0x00`, ODR at `+0x14`, BSRR at `+0x18`. CMSIS lays a struct over that block, so `GPIOA->ODR` is base plus the member's offset, computed by the compiler. If you build an address by hand, remember the scaling rule: `(uint32_t *)0x40020000 + 5` is ODR (5 words), while `+ 0x14` would land far away. The same arithmetic runs your ring buffers: `head = buf + ((head - buf) + 1) % SIZE`, and your DMA block math: `samples_left = end - p`.", kind: "embedded" },
    { note: "A seasoned reader checks three things in any pointer loop: what is the step size (the pointed-to type), where is the end pointer and is the test `<` (not `<=`), and does every pointer stay inside `[begin, end]`. They also spot the type of `&a` vs `a`, and a missing cast when someone adds a byte offset to a `uint32_t *`.", kind: "eye" },

    { h: "Common traps" },
    { list: [
      "Thinking `p + 1` adds one byte. It adds one element.",
      "`<=` with an end pointer: reads one past the end.",
      "Forming `a - 1` (for example `end = s + len - 1` when `len` is 0). Guard the empty case.",
      "`*p++` when you meant `(*p)++`.",
      "Subtracting pointers into different arrays.",
      "Adding a datasheet byte offset to a `uint32_t *`.",
      "Expecting `sizeof p` to give the array size after the array decayed."
    ] },
    { note: "`p + n` moves n elements of the pointed-to type. `a[i]` is `*(a + i)`. `q - p` counts elements and only works within one array. You may point from the first element to one past the last, and dereference only up to the last. Use half-open ranges `[begin, end)` with `<`. `*p++` moves the pointer; `(*p)++` changes the value. For byte offsets, step with a `uint8_t *`.", kind: "remember" }
  ],

  task: {
    title: "Write string and array tools with nothing but pointers",
    goal: "Implement `my_strlen`, an in-place `reverse`, a `find` that returns a pointer you turn into an index with subtraction, and a `sum_range` over a half-open range. No `[]` indexing allowed. Each function uses a different arithmetic idiom: walk to the end, two pointers closing in, pointer minus pointer, and begin/end ranges.",
    steps: [
      "Implement `my_strlen`: walk a pointer to the `'\\0'` and return the difference.",
      "Implement `reverse` with two pointers, `l` at the start and `r` at the last char, swapping and moving them toward each other while `l < r`. Return early for an empty string.",
      "Implement `find`: return a pointer to the first `c` in `s`, or `NULL`.",
      "Implement `sum_range(begin, end)` with `p < end`.",
      "Check that `main` prints the index of the hit as `hit - board`."
    ],
    starter: String.raw`#include <stdio.h>
#include <stddef.h>

/* TODO: count chars before the '\0' using pointer subtraction */
size_t my_strlen(const char *s)
{
    (void)s;
    return 0;
}

/* TODO: reverse s in place with two pointers (l < r) */
void reverse(char *s)
{
    (void)s;
}

/* TODO: return a pointer to the first c in s, or NULL */
const char *find(const char *s, char c)
{
    (void)s;
    (void)c;
    return NULL;
}

/* TODO: sum the half-open range [begin, end) */
int sum_range(const int *begin, const int *end)
{
    (void)begin;
    (void)end;
    return 0;
}

int main(void)
{
    char word[] = "embedded";
    printf("len(\"%s\") = %zu\n", word, my_strlen(word));
    reverse(word);
    printf("reversed: %s\n", word);

    const char *board = "nucleo-board";
    const char *hit = find(board, 'b');
    if (hit != NULL)
        printf("index of 'b' in \"%s\": %d\n", board, (int)(hit - board));
    hit = find(board, 'z');
    printf("'z' in \"%s\": %s\n", board, hit != NULL ? "found" : "not found");

    int v[] = {3, 1, 4, 1, 5};
    int *v_end = v + sizeof v / sizeof v[0];
    printf("sum of all = %d\n", sum_range(v, v_end));
    printf("sum of middle three = %d\n", sum_range(v + 1, v_end - 1));
    return 0;
}`,
    expected: String.raw`len("embedded") = 8
reversed: deddebme
index of 'b' in "nucleo-board": 7
'z' in "nucleo-board": not found
sum of all = 14
sum of middle three = 6`,
    hints: [
      "`my_strlen`: keep a copy `const char *start = s;`, loop `while (*s) s++;`, return `(size_t)(s - start)`.",
      "`reverse`: if `*s == '\\0'` return. Then `char *l = s; char *r = s + my_strlen(s) - 1;` and inside `while (l < r)` swap `*l` and `*r`, then `l++; r--;`.",
      "`find`: loop `for (; *s; s++) if (*s == c) return s;` and return `NULL` after the loop."
    ],
    solution: String.raw`#include <stdio.h>
#include <stddef.h>

size_t my_strlen(const char *s)
{
    const char *start = s;
    while (*s)
        s++;
    return (size_t)(s - start);
}

void reverse(char *s)
{
    if (*s == '\0')
        return;                      /* avoid forming s - 1 */
    char *l = s;
    char *r = s + my_strlen(s) - 1;  /* last real char      */
    while (l < r) {
        char t = *l;
        *l++ = *r;
        *r-- = t;
    }
}

const char *find(const char *s, char c)
{
    for (; *s; s++)
        if (*s == c)
            return s;
    return NULL;
}

int sum_range(const int *begin, const int *end)
{
    int sum = 0;
    for (const int *p = begin; p < end; p++)
        sum += *p;
    return sum;
}

int main(void)
{
    char word[] = "embedded";
    printf("len(\"%s\") = %zu\n", word, my_strlen(word));
    reverse(word);
    printf("reversed: %s\n", word);

    const char *board = "nucleo-board";
    const char *hit = find(board, 'b');
    if (hit != NULL)
        printf("index of 'b' in \"%s\": %d\n", board, (int)(hit - board));
    hit = find(board, 'z');
    printf("'z' in \"%s\": %s\n", board, hit != NULL ? "found" : "not found");

    int v[] = {3, 1, 4, 1, 5};
    int *v_end = v + sizeof v / sizeof v[0];
    printf("sum of all = %d\n", sum_range(v, v_end));
    printf("sum of middle three = %d\n", sum_range(v + 1, v_end - 1));
    return 0;
}`,
    explain: "`my_strlen` is pointer minus pointer: both point into the same string, so the difference is the element count. `reverse` uses two pointers closing in; `*l++ = *r` writes then moves, which is the `*p++` idiom. The early return matters: for an empty string `s + 0 - 1` would point before the array, which is undefined even without a dereference. `find` returns a pointer instead of an index, and the caller turns it into an index with `hit - board`, keeping the function simple and reusable. `sum_range` uses a half-open range: `v_end` is one past the end and is only compared, never dereferenced, and `v + 1, v_end - 1` cleanly selects the middle three elements (1 + 4 + 1 = 6)."
  }
});
