Dojo.section({
  id: "pointers", order: 1, track: "advanced",
  title: "Pointers",
  blurb: "Make `*` and `&` click: what a pointer holds, how to read any pointer declaration, `const`, NULL, and pointers to pointers.",
  quiz: [
    { kind: "predict",
      q: "What does this print?",
      code: String.raw`#include <stdio.h>
int main(void) {
    int a = 5;
    int *p = &a;
    *p = 10;
    printf("%d\n", a);
}`,
      opts: ["`5`", "`10`", "The address of `a`", "Compile error"],
      a: 1,
      why: "`p` holds the address of `a`. `*p = 10` means \"go to that address and store 10\", and that address is `a`. So `a` is now 10." },

    { kind: "concept",
      q: "After `int* p, q;` what are the types of `p` and `q`?",
      opts: ["Both are `int *`", "`p` is `int`, `q` is `int *`", "Compile error", "`p` is `int *`, `q` is a plain `int`"],
      a: 3,
      why: "The `*` belongs to the name next to it, not to the type on the left. `int* p, q;` means `int *p; int q;`. Writing `int*` glued to the type hides this." },

    { kind: "read",
      q: "What does the last line do?",
      code: String.raw`int x = 3;
int *p = &x;
int **pp = &p;
**pp = 7;`,
      opts: ["Sets `x` to 7", "Makes `p` point to address 7", "Makes `pp` point to address 7", "Undefined behaviour"],
      a: 0,
      why: "`*pp` is `p`, and `*p` is `x`. So `**pp` is `x`, and the line stores 7 into `x`. Each `*` follows one arrow." },

    { kind: "bug",
      q: "This should print `2 1` but prints `1 2`. What is the bug?",
      code: String.raw`#include <stdio.h>
void swap(int a, int b) {
    int t = a; a = b; b = t;
}
int main(void) {
    int x = 1, y = 2;
    swap(x, y);
    printf("%d %d\n", x, y);
}`,
      opts: ["`t` should be `static`", "`printf` needs `&x` and `&y`", "`swap` gets copies of `x` and `y`; it must take `int *` and be called as `swap(&x, &y)`", "The assignments are in the wrong order"],
      a: 2,
      why: "C passes arguments by value. `swap` swaps its own copies, which die when it returns. To change the caller's variables, pass their addresses and write through them with `*a` and `*b`." },

    { kind: "eye",
      q: "A seasoned programmer reads `GPIOA_ODR` below at a glance. What is it?",
      code: String.raw`#define GPIOA_ODR (*(volatile uint32_t *)0x40020014u)

GPIOA_ODR |= (1u << 5);`,
      opts: ["The register itself: the number is cast to a pointer to a volatile 32-bit value, then dereferenced", "The address of the register, as a plain number", "A new variable the linker places at that address", "A pointer variable that must be dereferenced again before use"],
      a: 0,
      why: "Read it inside out. `0x40020014u` is a number. `(volatile uint32_t *)` turns it into a pointer. The leading `*` dereferences it. So `GPIOA_ODR` names the 32-bit object at that address, and `|=` reads, modifies and writes the register." },

    { kind: "predict",
      q: "What does this print?",
      code: String.raw`#include <stdio.h>
int main(void) {
    int a = 1, b = 2;
    const int *p = &a;
    p = &b;
    b = 5;
    printf("%d\n", *p);
}`,
      opts: ["`1`", "`2`", "Compile error: `p` is const", "`5`"],
      a: 3,
      why: "`const int *p` locks the int **as seen through p**, not `p` itself. So `p = &b` is fine. And `b` is not const, so `b = 5` is fine too. `*p` reads `b`, which is now 5." },

    { kind: "predict",
      q: "On a typical 64-bit PC with 4-byte `int`, what does this print?",
      code: String.raw`#include <stdio.h>
int main(void) {
    int a[4] = {0};
    int *p = a;
    printf("%zu %zu\n", sizeof(p), sizeof(*p));
}`,
      opts: ["`4 4`", "`8 4`", "`16 4`", "`8 8`"],
      a: 1,
      why: "`p` is a pointer, and pointers are 8 bytes on a 64-bit PC, no matter what they point at. `*p` is an `int`, 4 bytes. `sizeof(p)` is not the array size: that information is gone once you hold a pointer." }
  ],

  lesson: [
    { h: "Why pointers exist" },
    { p: "C passes every argument **by value**. A function gets copies, and anything it does to the copies is lost when it returns. That is safe, but sometimes you need to say \"that thing over there, the real one\". A pointer is how you say it." },
    { list: [
      "**Let a function change the caller's variable**: `swap(&x, &y)`, or return several results through out-parameters.",
      "**Hand over big data without copying it**: pass the address of a 2 KB buffer instead of 2 KB of bytes.",
      "**Name a fixed place in memory**: a hardware register at `0x40020014` is not a variable you declared. A pointer is the only way to reach it.",
      "**Build structures that link to each other**: lists, trees, callback tables."
    ] },

    { h: "The mental model: everything has an address" },
    { p: "Memory is one long row of numbered bytes. The number of a byte is its **address**. Every variable is a box that sits at some address. A **pointer** is just a variable whose value is an address. That is the whole idea. Everything else is notation." },
    { code: String.raw`int a = 5;
int *p = &a;     /* p holds the address of a  */
int **pp = &p;   /* pp holds the address of p */`,
      caption: "Three boxes. Each one holds a value. Two of those values happen to be addresses." },
    { diagram: String.raw` address   box contents     name   type
          +------------+
 0x1000   |     5      |   a     int
          +------------+
                ^
                |  p's value is a's address
          +------------+
 0x1008   |   0x1000   |   p     int *
          +------------+
                ^
                |  pp's value is p's address
          +------------+
 0x1010   |   0x1008   |   pp    int **
          +------------+`,
      caption: "Addresses are made up for the picture. A pointer is a box like any other; it just holds an address." },
    { p: "Now every expression has a type and a value you can read straight off the picture. Learn this table and `*` and `&` stop being magic." },
    { table: [
      ["Expression", "Type", "Value (from the picture)", "In words"],
      ["`a`", "`int`", "`5`", "the int"],
      ["`&a`", "`int *`", "`0x1000`", "address of a"],
      ["`p`", "`int *`", "`0x1000`", "what p holds"],
      ["`*p`", "`int`", "`5`", "the int p points at (that is `a`)"],
      ["`&p`", "`int **`", "`0x1008`", "address of p"],
      ["`pp`", "`int **`", "`0x1008`", "what pp holds"],
      ["`*pp`", "`int *`", "`0x1000`", "the pointer pp points at (that is `p`)"],
      ["`**pp`", "`int`", "`5`", "follow two arrows (that is `a`)"]
    ] },
    { note: "`&` adds one star to the type. `*` removes one star. `&a` turns `int` into `int *`. `*p` turns `int *` into `int`. If the stars do not balance on both sides of `=`, the line is wrong.", kind: "remember" },

    { h: "One symbol, two jobs: declaration `*` vs dereference `*`" },
    { p: "Most pointer confusion comes from one fact: `*` means two different things depending on where it stands." },
    { list: [
      "**In a declaration**, `*` is part of the type. `int *p;` says \"p is a pointer to int\". Nothing is dereferenced. No memory is touched.",
      "**In an expression**, `*` is the dereference operator. `*p` means \"go to the address in p and use the object there\". It can be read (`x = *p`) or written (`*p = 10`)."
    ] },
    { code: String.raw`int a = 5;
int *p = &a;   /* DECLARATION: p is an int*, initialised to &a  */
*p = 10;       /* EXPRESSION: store 10 at the address in p      */
int y = *p;    /* EXPRESSION: read the int at the address in p  */
p = &y;        /* no star: change WHERE p points                */`,
      caption: "Same symbol, different job. With a star you touch the target. Without a star you touch the pointer." },
    { note: "`int *p = &a;` initialises **p**, not `*p`. It reads like \"`*p = &a`\" but it is not. The `*` is part of the declared type. It is the same as `int *p; p = &a;`.", kind: "watch" },
    { p: "Why this odd design? C's rule is **declaration mimics use**. `int *p;` literally says \"the expression `*p` is an `int`\". `int **pp;` says \"`**pp` is an int\". Once you see it that way, the star in a declaration and the star in an expression agree." },
    { p: "That rule also explains the `int* p, q;` trap. The star binds to the name, not to `int`. Only `p` is a pointer. `q` is a plain int." },
    { code: String.raw`int* p, q;     /* p is int*, q is int  (misleading spacing) */
int *p, *q;    /* both pointers                          */
int *r;        /* one declaration per line: no surprises */
int *s;`,
      caption: "Pros write the star next to the name, or declare one pointer per line." },

    { h: "Reading any declaration: start at the name" },
    { p: "Start at the name. Look right first (for `[]` or `()`), then left. Say each piece in English. For pointer declarations this means reading **right to left**." },
    { table: [
      ["Declaration", "Read it as"],
      ["`int *p`", "p is a pointer to int"],
      ["`int **pp`", "pp is a pointer to a pointer to int"],
      ["`const int *p`", "p is a pointer to an int that is const (read only through p)"],
      ["`int const *p`", "exactly the same as the line above"],
      ["`int *const p`", "p is a const pointer to int (p cannot be re-aimed)"],
      ["`const int *const p`", "p is a const pointer to a const int (nothing changes through p)"],
      ["`int *a[4]`", "a is an array of 4 pointers to int"],
      ["`int (*a)[4]`", "a is a pointer to an array of 4 ints"],
      ["`volatile uint32_t *r`", "r is a pointer to a uint32_t that may change on its own"]
    ] },

    { h: "`const`: which thing is locked?" },
    { p: "Rule: `const` applies to the thing on its **left**. If nothing is on its left, it applies to the thing on its right. In practice, look at which side of the `*` it sits on." },
    { list: [
      "`const` **left of** `*`: the pointed-to value is locked (through this pointer). The pointer can move.",
      "`const` **right of** `*`: the pointer is locked. The value it points at can change."
    ] },
    { code: String.raw`int a = 1, b = 2;

const int *p1 = &a;   /* value locked, pointer free   */
*p1 = 9;              /* ERROR: cannot write through p1 */
p1 = &b;              /* OK: p1 moves to b             */

int *const p2 = &a;   /* pointer locked, value free   */
*p2 = 9;              /* OK: a becomes 9               */
p2 = &b;              /* ERROR: p2 cannot be re-aimed  */`,
      caption: "The two ERROR lines do not compile. Everything else is legal." },
    { p: "`const int *` does **not** make the object constant. It only promises \"I will not modify it through this pointer\". The object can still change by its own name or through another pointer. That is why `b = 5;` followed by `*p` prints 5 even though `p` is a `const int *`." },
    { p: "This is why `const` matters so much in function parameters. `size_t strlen(const char *s)` tells you, without reading the body, that `strlen` only reads your string. A parameter like `int *out` with no `const` tells you the function will write there." },

    { h: "Pointers as parameters: out-parameters and swap" },
    { p: "A function cannot reach the caller's variables. But if the caller passes their **addresses**, the function can write through them. This is the cure for the by-value swap bug." },
    { code: String.raw`void swap(int *a, int *b)
{
    int t = *a;   /* read the caller's first int    */
    *a = *b;      /* overwrite it with the second   */
    *b = t;       /* overwrite the second           */
}

int x = 1, y = 2;
swap(&x, &y);     /* pass addresses: x=2, y=1 now   */`,
      caption: "Inside swap, `a` and `b` are copies too, but copies of addresses. A copy of an address still points at the real thing." },
    { diagram: String.raw`  main's frame                swap's frame
 +-------+ 0x2000            +--------+
 | x = 1 |<------------------| a=2000 |
 +-------+                   +--------+
 | y = 2 |<------------------| b=2004 |
 +-------+ 0x2004            +--------+
                             | t      |
                             +--------+`,
      caption: "swap owns only the arrows. Writing `*a` writes into main's box." },

    { h: "NULL, garbage, and dangling pointers" },
    { p: "A pointer is only safe to dereference if it holds the address of an object that is **still alive**. There are three ways to break that rule." },
    { code: String.raw`int *p;              /* uninitialised: garbage address      */
*p = 5;              /* undefined behaviour                 */

int *q = NULL;       /* clearly points at nothing           */
if (q != NULL)       /* check before you dereference        */
    *q = 5;

int *bad(void)
{
    int local = 5;
    return &local;   /* dangling: local dies on return      */
}`,
      caption: "Garbage, NULL, dangling. Only NULL can be tested for." },
    { list: [
      "**Uninitialised**: holds whatever bits were there. It may point into real data and silently corrupt it. Always initialise pointers, to a real address or to `NULL`.",
      "**NULL**: a special value that compares unequal to every object's address. Dereferencing it is undefined behaviour. `if (p)` and `if (p != NULL)` mean the same thing.",
      "**Dangling**: pointed at something that no longer exists, like a local variable of a function that has returned. The address looks fine. The object is gone."
    ] },
    { note: "You cannot tell a good pointer from a garbage or dangling one by looking at its value. Only NULL is checkable. So the habit is: initialise every pointer, set it to `NULL` when its target goes away, and never return the address of a local.", kind: "watch" },

    { h: "Pointer to pointer: changing the caller's pointer" },
    { p: "Same logic as swap, one level up. To change an `int` in the caller, you pass an `int *`. To change an `int *` in the caller, you pass an `int **`. You need this when a function's job is to **aim** the caller's pointer somewhere." },
    { code: String.raw`void point_at_bigger(int *a, int *b, int **out)
{
    *out = (*a > *b) ? a : b;   /* write into the caller's pointer */
}

int x = 3, y = 8;
int *big = NULL;
point_at_bigger(&x, &y, &big);  /* big now holds &y */
*big = 0;                       /* so y becomes 0   */`,
      caption: "`out` points at `big`. `*out = ...` changes `big`. `**out` would be the int itself." },

    { h: "A first look at pointers and arrays" },
    { p: "In most expressions an array name **decays** into a pointer to its first element. So `int *p = a;` is the same as `int *p = &a[0];`. And `a[i]` is defined as `*(a + i)`. The next sections go deep on this." },
    { p: "One thing to know now: a pointer does not remember how many elements follow it. `sizeof(p)` is the size of the pointer (8 on a 64-bit PC, 4 on the STM32), not of the array. That is why C functions take a pointer **and** a length." },

    { h: "Reading pointer code at a glance" },
    { table: [
      ["You see", "It means"],
      ["`*p = v;`", "write through p (p's target changes)"],
      ["`v = *p;`", "read through p"],
      ["`p = &x;`", "re-aim p (no star, so p itself changes)"],
      ["`f(&x)`", "f may change x"],
      ["`f(const T *p)`", "f only reads what p points at"],
      ["`f(T **pp)`", "f may re-aim the caller's pointer"],
      ["`if (!p)`", "p is NULL"],
      ["`p->field`", "`(*p).field`: follow p, then take the member"]
    ] },
    { note: "Pros run three questions on every pointer they read. What type does it point at? Who owns the memory, and is it still alive here? Can it be NULL here? They also read a `&` at a call site as a flag (\"this call can change x\") and `const` in a parameter as a promise (\"this is input only\").", kind: "eye" },
    { note: "A register is a fixed address, so you reach it with a pointer. `*(volatile uint32_t *)0x40020014` reads inside out: `0x40020014` is a number (GPIOA ODR on the F446); `(volatile uint32_t *)` makes it a pointer to a 32-bit value that hardware can change, so the compiler must really load and store every time; the leading `*` dereferences it, so the whole expression **is** the register. CMSIS does the same with a struct: `GPIOA` is `((GPIO_TypeDef *)0x40020000)`, and `GPIOA->ODR` follows that pointer to the ODR member. One more trap: on Cortex-M, address 0 is real memory (the boot alias of flash), so dereferencing NULL may not crash. It silently reads junk. Check your pointers.", kind: "embedded" },

    { h: "Common traps" },
    { list: [
      "Passing a value where an address is needed: `swap(x, y)` instead of `swap(&x, &y)`.",
      "`int* p, q;` and believing `q` is a pointer.",
      "Dereferencing an uninitialised pointer: `int *p; *p = 5;`.",
      "Returning `&local` from a function.",
      "Reading `const int *p` as \"p is constant\". It is the target that is read-only through p.",
      "Using `sizeof(p)` to get the length of an array you were handed as a pointer.",
      "Confusing `*p++` (move p) with `(*p)++` (increment the target). The Pointer arithmetic section covers this."
    ] },
    { note: "A pointer is a variable that holds an address. `&x` gives the address (adds a star to the type), `*p` follows it (removes a star). In a declaration `*` is part of the type; in an expression it dereferences. Read declarations from the name outward, right to left. `const` left of `*` locks the target, right of `*` locks the pointer. Initialise every pointer, test for NULL, never keep the address of something that has died. To change a caller's T, pass a T *; to change a caller's T *, pass a T **.", kind: "remember" }
  ],

  task: {
    title: "Build a pointer toolkit: swap, min/max, walk, find",
    goal: "Write four small functions that only work if you get `*` and `&` right. `swap` and `min_max` change the caller's variables through out-parameters. `sum_walk` moves a pointer along an array instead of indexing. `find_first_negative` takes an `int **` so it can aim the caller's pointer, or set it to NULL. Each one exercises a different part of the mental model.",
    steps: [
      "Implement `swap(int *a, int *b)` using a temporary and `*a`, `*b`.",
      "Implement `min_max`: walk `arr`, then store the results with `*min = ...` and `*max = ...`.",
      "Implement `sum_walk` with a pointer `p` that starts at `arr` and stops at `arr + n`. Use `*p`, never `arr[i]`.",
      "Implement `find_first_negative(int *arr, int n, int **out)`: set `*out` to the address of the first negative element, or to `NULL` if there is none.",
      "Compile with `gcc -std=c11 -Wall -Wextra -pedantic` and compare your output with the expected output."
    ],
    starter: String.raw`#include <stdio.h>

/* TODO: swap the two ints that a and b point to */
void swap(int *a, int *b)
{
    (void)a;
    (void)b;
}

/* TODO: store the smallest of n ints in *min and the largest in *max */
void min_max(const int *arr, int n, int *min, int *max)
{
    (void)arr;
    (void)n;
    (void)min;
    (void)max;
}

/* TODO: return the sum, walking a pointer from arr to arr + n (no arr[i]) */
int sum_walk(const int *arr, int n)
{
    (void)arr;
    (void)n;
    return 0;
}

/* TODO: aim *out at the first negative element, or set it to NULL */
void find_first_negative(int *arr, int n, int **out)
{
    (void)arr;
    (void)n;
    (void)out;
}

int main(void)
{
    int x = 3, y = 8;
    swap(&x, &y);
    printf("after swap: x=%d y=%d\n", x, y);

    int data[] = {7, -2, 9, 4, -5, 1};
    int n = (int)(sizeof data / sizeof data[0]);

    int lo = 0, hi = 0;
    min_max(data, n, &lo, &hi);
    printf("min=%d max=%d\n", lo, hi);
    printf("sum=%d\n", sum_walk(data, n));

    int *neg = NULL;
    find_first_negative(data, n, &neg);
    if (neg != NULL) {
        printf("first negative: %d at index %d\n", *neg, (int)(neg - data));
        *neg = 0;   /* write through the pointer we were handed */
    }
    printf("data[1] now %d\n", data[1]);

    find_first_negative(data + 2, 2, &neg);   /* looks at {9, 4} only */
    printf("in {9, 4}: %s\n", neg == NULL ? "none" : "found");
    return 0;
}`,
    expected: String.raw`after swap: x=8 y=3
min=-5 max=9
sum=14
first negative: -2 at index 1
data[1] now 0
in {9, 4}: none`,
    hints: [
      "In `swap`, the temporary is an `int`, not an `int *`: `int t = *a;`.",
      "In `min_max`, start both results from the first element (`arr[0]` or `*arr`) and keep them in local ints; write `*min` and `*max` once at the end.",
      "For `find_first_negative`, set `*out = NULL;` first, then loop with `int *p = arr; p < arr + n; p++` and on a hit do `*out = p; return;`."
    ],
    solution: String.raw`#include <stdio.h>

void swap(int *a, int *b)
{
    int t = *a;
    *a = *b;
    *b = t;
}

void min_max(const int *arr, int n, int *min, int *max)
{
    int lo = arr[0];
    int hi = arr[0];
    for (int i = 1; i < n; i++) {
        if (arr[i] < lo) lo = arr[i];
        if (arr[i] > hi) hi = arr[i];
    }
    *min = lo;
    *max = hi;
}

int sum_walk(const int *arr, int n)
{
    int sum = 0;
    for (const int *p = arr; p < arr + n; p++)
        sum += *p;
    return sum;
}

void find_first_negative(int *arr, int n, int **out)
{
    *out = NULL;
    for (int *p = arr; p < arr + n; p++) {
        if (*p < 0) {
            *out = p;
            return;
        }
    }
}

int main(void)
{
    int x = 3, y = 8;
    swap(&x, &y);
    printf("after swap: x=%d y=%d\n", x, y);

    int data[] = {7, -2, 9, 4, -5, 1};
    int n = (int)(sizeof data / sizeof data[0]);

    int lo = 0, hi = 0;
    min_max(data, n, &lo, &hi);
    printf("min=%d max=%d\n", lo, hi);
    printf("sum=%d\n", sum_walk(data, n));

    int *neg = NULL;
    find_first_negative(data, n, &neg);
    if (neg != NULL) {
        printf("first negative: %d at index %d\n", *neg, (int)(neg - data));
        *neg = 0;   /* write through the pointer we were handed */
    }
    printf("data[1] now %d\n", data[1]);

    find_first_negative(data + 2, 2, &neg);   /* looks at {9, 4} only */
    printf("in {9, 4}: %s\n", neg == NULL ? "none" : "found");
    return 0;
}`,
    explain: "Every function receives copies, but copies of addresses, so writing through them reaches `main`'s variables. `swap` and `min_max` use `int *` out-parameters: one star to change an `int`. `sum_walk` takes `const int *` because it only reads, and the pointer `p` itself moves while the data stays put. `find_first_negative` needs `int **` because its job is to change `main`'s pointer `neg`: `*out = p` writes into `neg`. Setting `*out = NULL` first means the caller always gets a valid answer to test. Notice that `data + 2` is a pointer to `data[2]`, so the second call sees a two-element view of the array, and that `*neg = 0` changed `data[1]` because `neg` pointed right at it."
  }
});
