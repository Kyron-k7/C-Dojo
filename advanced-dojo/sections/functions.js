Dojo.section({
  id: "functions", order: 8, track: "basics",
  title: "Functions",
  blurb: "What really happens on a call: prototypes, copies on the stack, return values, array decay, headers and the one definition rule.",
  quiz: [
    { kind: "predict",
      q: "What does this print?",
      code: String.raw`#include <stdio.h>
void twice(int x) { x = x * 2; }
int main(void) {
    int n = 5;
    twice(n);
    printf("%d\n", n);
}`,
      opts: ["`10`", "`5`", "`0`", "Compile error: `twice` returns nothing"],
      a: 1,
      why: "`x` is a fresh local initialised with a copy of `n`. Doubling the copy dies with `twice`'s stack frame. To change `n` the function would need its address." },
    { kind: "predict",
      q: "What does this print on a 64-bit PC (4-byte `int`, 8-byte pointers)?",
      code: String.raw`#include <stdio.h>
void f(int a[10]) { printf("%zu ", sizeof a); }
int main(void) {
    int arr[10];
    printf("%zu ", sizeof arr);
    f(arr);
    printf("\n");
}`,
      opts: ["`40 40`", "`10 10`", "`40 8`", "`40 4`"],
      a: 2,
      why: "In `main`, `arr` is a real array of 10 ints: 40 bytes. A parameter declared `int a[10]` is silently rewritten to `int *a`, so inside `f` it is just a pointer: 8 bytes. The `10` is ignored (gcc even warns about it)." },
    { kind: "bug",
      q: "What is wrong with this function?",
      code: String.raw`int *make_counter(void) {
    int count = 0;
    return &count;
}`,
      opts: ["Nothing; `count` lives until the program ends", "It must return `int`, not `int *`", "`count` should be `unsigned`", "It returns the address of a local that dies when the function returns; using it is undefined behaviour"],
      a: 3,
      why: "`count` lives in `make_counter`'s stack frame. After `return`, that frame is gone and the next call reuses the memory. The caller gets a dangling pointer. Return the value, use `static`, or let the caller pass a pointer in." },
    { kind: "concept",
      q: "In C11, what is the difference between these two declarations?",
      code: String.raw`int get_a();
int get_b(void);`,
      opts: ["None; both mean \"takes no arguments\"", "`get_a` has unspecified parameters, so `get_a(1, 2)` still compiles; `get_b(1)` is an error", "`get_a` is variadic like `printf`", "`get_b` cannot be called before it is defined"],
      a: 1,
      why: "Before C23, empty parentheses in a declaration mean \"parameters not specified\", an old K&R style. The compiler cannot check calls. `(void)` says \"exactly zero parameters\", so wrong calls are caught. Always write `(void)` in C." },
    { kind: "eye",
      q: "This header is included by `main.c` and `uart.c`. What does a seasoned programmer spot?",
      code: String.raw`/* util.h */
#ifndef UTIL_H
#define UTIL_H
int clamp(int v, int lo, int hi) {
    return v < lo ? lo : v > hi ? hi : v;
}
#endif`,
      opts: ["The include guard is wrong; it should use `#pragma once`", "`clamp` needs `const` parameters", "A full function definition in a header: each `.c` file gets its own copy, so the linker reports `multiple definition of clamp`", "Nested `?:` is undefined behaviour"],
      a: 2,
      why: "Include guards only stop double inclusion inside one `.c` file. Two `.c` files each compile the definition, and the one definition rule breaks at link time. Put only the prototype in the header, or make it `static inline`." },
    { kind: "predict",
      q: "What does this print?",
      code: String.raw`#include <stdio.h>
int half(double x) { return x / 2; }
int main(void) {
    printf("%d\n", half(7));
}`,
      opts: ["`3`", "`3.5`", "`4`", "Garbage, because `7` is an `int` and `x` is a `double`"],
      a: 0,
      why: "The prototype tells the compiler `x` is a `double`, so `7` is converted to `7.0` at the call. `7.0 / 2` is `3.5`, and the `return` converts it to the declared return type `int`, which truncates to `3`." },
    { kind: "read",
      q: "What does this one line tell you?",
      code: String.raw`static int sum(const int *a, size_t n);`,
      opts: ["It defines `sum` and allocates its stack frame", "It is a prototype only: `sum` is private to this file, reads `n` ints through `a` and does not modify them", "`sum` keeps its result between calls because of `static`", "`a` is a constant pointer that cannot be moved"],
      a: 1,
      why: "A semicolon instead of a body means declaration, not definition. `static` on a function means internal linkage (file-private). `const int *` means the function only reads the ints; the pointer itself could still move." }
  ],
  lesson: [
    { h: "Why functions matter more than they look" },
    { p: "You already write functions. This lesson is about what the compiler does with them: what a prototype buys you, what gets copied on a call, where locals live, and how a project of many `.c` files links into one program. These are exactly the things the advanced topics build on: by-reference arguments, recursion, function pointers." },
    { p: "Seasoned programmers read a function **signature** before the body. The types of the parameters and return value already tell you what data flows in, what flows out, and what may be changed." },
    { h: "Declaration versus definition" },
    { p: "A **declaration** tells the compiler a name and its type. A **definition** also creates the thing: for a function, that means the body. A function can be declared many times but defined exactly once in the whole program." },
    { code: String.raw`int add(int x, int y);          /* declaration (prototype): no body */

int add(int x, int y)           /* definition: has a body */
{
    return x + y;
}`,
      caption: "The semicolon is the giveaway: a prototype ends in `;`, a definition has braces." },
    { h: "Prototypes, and what happens without one" },
    { p: "A **prototype** is a declaration that lists the parameter types. With it, the compiler checks the number of arguments, converts each argument to the parameter type (an `int 7` becomes `7.0` for a `double` parameter) and knows the return type." },
    { list: [
      "Call a function with no declaration in sight: since C99 that is an error (gcc gives `implicit declaration of function`). Old C assumed it returned `int`, which silently broke anything returning `double` or a pointer.",
      "Declare with empty parentheses, `int f();`: before C23 that means \"parameters unknown\". The compiler checks nothing, so `f(1, 2, 3)` compiles even if `f` takes none.",
      "Declare with `int f(void);`: exactly zero parameters, and wrong calls are errors. In C, always write `(void)`. In C++ and in C23 `()` already means no parameters, which is why you see both styles.",
      "Put the prototype before the first call: at the top of the file, or in a header you `#include`."
    ] },
    { h: "Pass by value: every argument is a copy" },
    { p: "C has exactly one way to pass arguments: **by value**. On a call, each argument expression is evaluated and the result is copied into the parameter, which is a brand new local variable of the callee. The callee can change its copy all it likes; the caller never sees it." },
    { diagram: String.raw`int r = add(a, b);     with a = 2, b = 3

high addresses
+-----------------------------+
| main's frame                |
|   a = 2                     |
|   b = 3                     |
|   r = ?   (filled on return)|
+-----------------------------+
| add's frame  (pushed now)   |
|   return address -> main    |
|   x = 2   (copy of a)       |
|   y = 3   (copy of b)       |
+-----------------------------+  <- stack pointer
low addresses   (stack grows down)

after return: add's frame is popped,
x and y no longer exist, r = 5`,
      caption: "Each call pushes a frame with copies of the arguments. Returning pops it." },
    { p: "That is why `twice(n)` in the quiz cannot change `n`. To let a function change the caller's variable you pass its **address** (`twice(&n)` with an `int *` parameter). The address is still copied, but a copy of an address points at the same object. That is the whole next topic, Function arguments by reference." },
    { note: "Even a pointer parameter is passed by value. `void f(int *p) { p = NULL; }` changes only `f`'s copy of the pointer, not the caller's. To change the caller's pointer you need `int **`.", kind: "watch" },
    { h: "Return values" },
    { list: [
      "`return expr;` converts `expr` to the declared return type, like an assignment. `return 3.5;` from an `int` function gives `3`.",
      "A function returns one value. Structs are returned by value (copied), which is fine for small ones. For several results, use out-parameters or a struct.",
      "Falling off the end of a non-void function and then using the result is undefined behaviour. `-Wall` warns with `control reaches end of non-void function`.",
      "`void` as a return type means \"returns nothing\". Do not try to use the result."
    ] },
    { h: "Arrays decay when passed" },
    { p: "You cannot pass an array by value. When you write an array name as an argument it **decays** to a pointer to its first element. And a parameter written as `int a[10]` or `int a[]` is rewritten by the compiler to `int *a`. The size is lost." },
    { code: String.raw`int sum(const int *a, size_t n)   /* the honest signature */
{
    int s = 0;
    for (size_t i = 0; i < n; i++)
        s += a[i];
    return s;
}

int data[5] = {1, 2, 3, 4, 5};
int t = sum(data, sizeof data / sizeof data[0]);  /* size computed here */`,
      caption: "Always pass the length next to the pointer. `sizeof` only knows the array size in the scope where the array was declared." },
    { p: "Two consequences. First, `sizeof a` inside the function is the size of a pointer, not the array. Second, the function works on the caller's array itself, not a copy, so it can change elements. Mark the pointer `const int *` when it only reads." },
    { h: "Headers and the one definition rule" },
    { p: "Each `.c` file is compiled alone into an object file. The linker then joins them. A header is just text pasted in by `#include`, so whatever is in it appears in every `.c` file that includes it." },
    { diagram: String.raw`uart.h:   void uart_send(const char *s);     <- prototype only

main.c:   #include "uart.h"                  uart.c:   #include "uart.h"
          ... uart_send("hi"); ...                     void uart_send(const char *s) { ... }
               |                                                 |
           main.o  (needs uart_send)                    uart.o  (defines uart_send)
               \_______________________ linker ________________/
                                   firmware.elf`,
      caption: "Prototype in the header, definition in exactly one `.c` file." },
    { list: [
      "Headers hold prototypes, type definitions, macros and `extern` variable declarations.",
      "Headers do not hold ordinary function definitions or variable definitions. Two `.c` files including them gives `multiple definition` at link time.",
      "Include guards (`#ifndef X_H / #define X_H / #endif`) stop a header being pasted twice into the same `.c` file. They do nothing across different `.c` files.",
      "The exception: `static inline` functions may live in headers. `static` makes each `.c` file's copy private, so there is no clash."
    ] },
    { h: "The call stack and dangling pointers" },
    { p: "Locals (automatic variables) live in the current stack frame. When the function returns, the stack pointer moves back and that memory is reused by the very next call. A pointer to a local is valid only while that function is running." },
    { code: String.raw`int *bad(void)  { int x = 42; return &x; }   /* dangling: x is gone */
int  good(void) { int x = 42; return x;  }   /* returns a copy: fine */

void fill(int *out) { *out = 42; }           /* caller owns the storage */`,
      caption: "Return a value, or let the caller pass in storage. Never return the address of a local." },
    { note: "gcc warns `function returns address of local variable` for the obvious case, and then often returns NULL on purpose so the bug crashes early. The subtle case, storing `&x` in a global or a struct, gets no warning at all.", kind: "watch" },
    { h: "Small pure functions" },
    { p: "A **pure** function's result depends only on its arguments, and it changes nothing outside itself: no globals, no I/O. `clamp`, `max`, `crc8(buf, n)` are pure. They are trivial to test, safe to call from anywhere (including interrupts) and easy for the compiler to inline. Pros keep the logic in small pure functions and push the side effects (printing, writing registers) to the edges." },
    { h: "static inline helpers" },
    { code: String.raw`/* in a header, safe to include everywhere */
static inline int max_i(int a, int b) { return a > b ? a : b; }`,
      caption: "A tiny helper with no call overhead once the optimiser inlines it." },
    { p: "`inline` is a hint that the compiler may paste the body at the call site. `static` gives each `.c` file its own private copy, so the one definition rule is satisfied. This pair is the standard replacement for function-like macros: you get type checking, and arguments are evaluated exactly once (`MAX(i++, j)` as a macro would evaluate `i++` twice)." },
    { h: "Recursion: a teaser" },
    { p: "A function can call itself. Each call gets its own frame with its own copies of the parameters, so `fact(5)` stacks up five frames before the first one returns. That is both the elegance and the risk: deep recursion uses stack proportional to depth. The Recursion topic goes deep on this." },
    { code: String.raw`int digit_sum(int n)            /* n >= 0 */
{
    if (n < 10) return n;       /* base case first */
    return n % 10 + digit_sum(n / 10);
}`,
      caption: "Base case, then a smaller problem." },
    { table: [
      ["You write", "The compiler sees", "Takeaway"],
      ["`int f();`", "parameters unknown (pre-C23)", "write `int f(void);`"],
      ["`void g(int a[10])`", "`void g(int *a)`", "pass the length separately"],
      ["`void h(struct Big b)`", "copy of the whole struct", "use `const struct Big *`"],
      ["`return 3.9;` in `int` function", "`return 3;`", "return converts like assignment"],
      ["definition in a header", "one copy per `.c` file", "prototype in `.h`, or `static inline`"],
      ["`return &local;`", "dangling pointer", "return the value instead"]
    ] },
    { note: "Read a signature like a contract. `int parse(const char *s, size_t n, int *out)` says: reads `n` chars, does not change them, writes a result through `out`, and the `int` return is almost certainly a status code. You know the data flow before reading a single line of the body.", kind: "eye" },
    { h: "On the STM32" },
    { note: "On Cortex-M the ARM calling convention (AAPCS) passes the first four integer or pointer arguments in registers `r0` to `r3` and returns in `r0`. More arguments, or a big struct by value, spill onto the stack, which on an F446 may be only a few KB. So keep hot functions to four or fewer arguments, pass structs as `const T *`, and be careful with recursion. Interrupt handlers are plain functions with the fixed signature `void USART2_IRQHandler(void)`: no arguments, no return value, and their names must match the vector table exactly, or the linker silently keeps the default handler.", kind: "embedded" },
    { note: "Prototype before use, and `(void)` for no parameters. Every argument is a copy in the callee's frame. Arrays decay to pointers, so pass the length. Return values convert to the return type. Locals die on return: never return their address. Headers hold prototypes; definitions live once in a `.c` file, except `static inline` helpers.", kind: "remember" }
  ],
  task: {
    title: "Split a program into honest functions",
    goal: "You will write a few small functions with prototypes at the top and definitions below `main`, prove that arguments are copies, pass an array with its length, and add a `static inline` helper and a tiny recursive function. This trains prototypes, pass by value, array decay and reading signatures.",
    steps: [
      "Read the prototypes at the top. Predict what each function can and cannot change before you write any body.",
      "Implement `try_change` so it sets its parameter to 99 and prints `try_change: x=99`. Then confirm in `main` that `n` is still 5.",
      "Implement `sum` to add `n` ints through a `const int *`. In `main`, compute the length with `sizeof arr / sizeof arr[0]` and print it.",
      "Implement the `static inline` helper `clamp` and use it on the sum.",
      "Implement the recursive `digit_sum` with a base case for `n < 10`."
    ],
    starter: String.raw`#include <stdio.h>
#include <stddef.h>

/* prototypes: the compiler sees these before main */
void try_change(int x);
int sum(const int *a, size_t n);
int digit_sum(int n);

static inline int clamp(int v, int lo, int hi)
{
    /* TODO: return lo if v < lo, hi if v > hi, else v */
    (void)lo; (void)hi;
    return v;
}

int main(void)
{
    int n = 5;
    try_change(n);
    printf("main: n=%d\n", n);

    int arr[] = {1, 2, 3, 4, 5};
    size_t len = 0;   /* TODO: compute the element count with sizeof */
    printf("len=%zu sizeof arr=%zu\n", len, sizeof arr);

    int s = sum(arr, len);
    printf("sum=%d\n", s);
    printf("clamp(sum, 0, 10)=%d\n", clamp(s, 0, 10));
    printf("digit_sum(9045)=%d\n", digit_sum(9045));
    return 0;
}

void try_change(int x)
{
    /* TODO: set x to 99 and print "try_change: x=99" */
    (void)x;
}

int sum(const int *a, size_t n)
{
    /* TODO: add up n ints */
    (void)a; (void)n;
    return 0;
}

int digit_sum(int n)
{
    /* TODO: base case n < 10, else last digit + digit_sum(rest) */
    return n;
}`,
    expected: String.raw`try_change: x=99
main: n=5
len=5 sizeof arr=20
sum=15
clamp(sum, 0, 10)=10
digit_sum(9045)=18`,
    hints: [
      "`try_change` gets a copy. Setting `x = 99;` and printing it works, but `main`'s `n` keeps 5. That is the point of the exercise.",
      "`sizeof arr` is 20 only in `main`, where `arr` is a real array. Divide by `sizeof arr[0]` to get 5. Inside `sum` you only have a pointer, so the length must be passed in.",
      "`digit_sum(9045)` is `5 + digit_sum(904)`, which is `4 + digit_sum(90)`, and so on down to `digit_sum(9)`, which returns 9."
    ],
    solution: String.raw`#include <stdio.h>
#include <stddef.h>

/* prototypes: the compiler sees these before main */
void try_change(int x);
int sum(const int *a, size_t n);
int digit_sum(int n);

static inline int clamp(int v, int lo, int hi)
{
    return v < lo ? lo : v > hi ? hi : v;
}

int main(void)
{
    int n = 5;
    try_change(n);
    printf("main: n=%d\n", n);

    int arr[] = {1, 2, 3, 4, 5};
    size_t len = sizeof arr / sizeof arr[0];
    printf("len=%zu sizeof arr=%zu\n", len, sizeof arr);

    int s = sum(arr, len);
    printf("sum=%d\n", s);
    printf("clamp(sum, 0, 10)=%d\n", clamp(s, 0, 10));
    printf("digit_sum(9045)=%d\n", digit_sum(9045));
    return 0;
}

void try_change(int x)
{
    x = 99;                       /* changes the copy only */
    printf("try_change: x=%d\n", x);
}

int sum(const int *a, size_t n)
{
    int s = 0;
    for (size_t i = 0; i < n; i++)
        s += a[i];
    return s;
}

int digit_sum(int n)
{
    if (n < 10)
        return n;
    return n % 10 + digit_sum(n / 10);
}`,
    explain: "The prototypes let `main` call functions defined below it, and they let the compiler check every call. `try_change` received a copy of `n` in its own frame, so writing 99 there leaves `main`'s `n` at 5. `sizeof arr` is 20 in `main` because there it is a real array of five 4-byte ints; `sum` sees only a `const int *`, which is why the length travels as a separate argument and why the `const` promises the array is not modified. `clamp` is `static inline`, so it could live in a header without breaking the one definition rule. `digit_sum` stacks up four frames (9045, 904, 90, 9) before the base case returns and the additions unwind: 9 + 0 + 4 + 5 = 18."
  }
});
