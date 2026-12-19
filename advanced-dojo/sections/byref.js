Dojo.section({
  id: "byref", order: 3, track: "advanced",
  title: "Function arguments by reference",
  blurb: "C copies every argument; learn how passing an address lets a function change the caller's data, and how to read a signature's data flow at a glance.",
  quiz: [
    { kind: "predict",
      q: "What does this print?",
      code: String.raw`#include <stdio.h>
void swap(int a, int b) { int t = a; a = b; b = t; }
int main(void) {
    int x = 1, y = 2;
    swap(x, y);
    printf("%d %d\n", x, y);
}`,
      opts: ["`2 1`", "`2 2`", "`1 2`", "Compile error"],
      a: 2,
      why: "`swap` gets copies of `x` and `y`. It swaps its own copies and they vanish when it returns. To swap the caller's variables, pass `&x, &y` and swap through `int *`." },
    { kind: "predict",
      q: "What does this print?",
      code: String.raw`#include <stdio.h>
void inc(int *p) { *p++; }
int main(void) {
    int n = 5;
    inc(&n);
    printf("%d\n", n);
}`,
      opts: ["`5`", "`6`", "`7`", "Undefined behaviour"],
      a: 0,
      why: "Postfix `++` binds tighter than `*`, so `*p++` means `*(p++)`: it moves the local pointer and reads (then discards) the old value. `n` is untouched. You wanted `(*p)++`. gcc even warns \"value computed is not used\"." },
    { kind: "bug",
      q: "What is the bug?",
      code: String.raw`int *make_counter(void) {
    int count = 0;
    return &count;
}`,
      opts: ["`count` should be `unsigned`", "It returns the address of a local variable that dies when the function returns", "It must return `*count`", "Nothing; the caller gets a valid pointer to 0"],
      a: 1,
      why: "`count` lives in this call's stack frame. After `return`, that memory is reused, so the caller holds a dangling pointer; using it is undefined behaviour. Let the caller own the storage and pass in a pointer, or use `static`." },
    { kind: "read",
      q: "What does this function do?",
      code: String.raw`void minmax(const int *a, int n, int *lo, int *hi) {
    *lo = *hi = a[0];
    for (int i = 1; i < n; i++) {
        if (a[i] < *lo) *lo = a[i];
        if (a[i] > *hi) *hi = a[i];
    }
}`,
      opts: ["Sorts the array `a`", "Changes where `lo` and `hi` point", "Overwrites `a[0]` with the minimum", "Reports the smallest and largest elements through the out-parameters `lo` and `hi`"],
      a: 3,
      why: "`const int *a` is input only. `lo` and `hi` are out-parameters: the function writes through them (`*lo = ...`), so the caller's two variables receive the results. This is how C returns more than one value." },
    { kind: "eye",
      q: "From this signature alone, what does a seasoned reader conclude?",
      code: String.raw`int read_temp(const uint8_t *buf, size_t len, int16_t *out);`,
      opts: ["`buf` will be modified and `out` is read", "All three arguments are copied, so nothing changes in the caller", "`buf` is input only, `*out` receives the result, and the `int` return is a status code", "`len` is an output"],
      a: 2,
      why: "`const` pointer means read-only input. A non-const pointer to a single value is an output. When the result goes out through a pointer, the return value is almost always an error code (0 for success)." },
    { kind: "predict",
      q: "What does this print?",
      code: String.raw`#include <stdio.h>
static int other = 7;
void retarget(int *p) { p = &other; }
int main(void) {
    int x = 1;
    int *q = &x;
    retarget(q);
    printf("%d\n", *q);
}`,
      opts: ["`7`", "`1`", "Garbage", "Undefined behaviour"],
      a: 1,
      why: "The pointer itself was passed by value. `retarget` changes its own copy `p`; `q` in `main` still points to `x`. To change the caller's pointer you need its address: `void retarget(int **pp) { *pp = &other; }`." },
    { kind: "concept",
      q: "C passes every argument by value. So how does `scanf(\"%d\", &n)` change `n`?",
      opts: ["The address of `n` is copied in, and `scanf` writes through that copied address into `n`", "C secretly passes `n` by reference when it sees `&`", "`&n` temporarily makes `n` a global", "`scanf` is a macro, so it can see `n` directly"],
      a: 0,
      why: "There is no real pass-by-reference in C. You pass a value that happens to be an address. The copy of the address points at the same memory, so writing through it changes the original." }
  ],
  lesson: [
    { h: "Why this matters" },
    { p: "A C function gets **copies** of its arguments. Always. There are no exceptions and no reference parameters like C++ `int &`. That is a good default: a function cannot secretly change your variables. But often you want it to: swap two values, fill in a result, update a struct, return two things at once." },
    { p: "The trick is to pass the **address** of the thing. The address is still copied, but a copy of an address points to the same place. Writing through it changes the original. Every \"by reference\" pattern in C is this one idea." },
    { h: "The mental model: copies on the stack" },
    { diagram: String.raw`main's frame                      swap's frame (by value)
+---------+                       +---------+
| x  =  1 |   value copied --->   | a  =  1 |   swap changes a, b only
| y  =  2 |   value copied --->   | b  =  2 |   then the frame is gone
+---------+                       +---------+

main's frame                      swap's frame (by address)
+---------+  0x1000               +-----------+
| x  =  1 | <-------------------- | a = 0x1000|   *a = ... writes into x
| y  =  2 | <-------------------- | b = 0x1004|   *b = ... writes into y
+---------+  0x1004               +-----------+`,
      caption: "Top: the function works on private copies. Bottom: it gets copies of the addresses, which still point into main's variables." },
    { code: String.raw`void swap(int *a, int *b)
{
    int t = *a;   /* read what a points to */
    *a = *b;      /* write into the caller's x */
    *b = t;       /* write into the caller's y */
}

int x = 1, y = 2;
swap(&x, &y);     /* now x == 2, y == 1 */`,
      caption: "The canonical example. `&` at the call site, `*` inside the function." },
    { h: "The rules, precisely" },
    { list: [
      "Every argument is evaluated and its **value** is copied into the parameter. The parameter is a new local variable.",
      "Assigning to a parameter (`p = something`) changes only the local copy. The caller never sees it.",
      "Writing through a pointer parameter (`*p = something`, `p->x = something`, `p[i] = something`) changes the object it points to, which can be the caller's.",
      "To change the caller's **pointer** (make it point somewhere else), you need a pointer to that pointer: `int **pp`, then `*pp = ...`.",
      "Arrays are the apparent exception: `f(arr)` passes `&arr[0]`, so `f` can change the elements. It is still pass by value; the value is an address. The Arrays and Pointers section covers this.",
      "Structs are copied whole when passed by value. Pass `struct T *` to change them, `const struct T *` to read big ones cheaply."
    ] },
    { h: "Reading the star correctly" },
    { p: "Most \"by reference\" bugs are precedence bugs. Postfix `++` and `[]` and `->` bind tighter than unary `*`. So `*p++` moves the pointer, and `(*p)++` increments the value. When in doubt, add parentheses; pros do." },
    { table: [
      ["Expression", "Means", "Changes"],
      ["`p = q`", "make my copy point elsewhere", "local `p` only"],
      ["`*p = 5`", "store 5 where `p` points", "the caller's object"],
      ["`(*p)++`", "increment the pointed-to value", "the caller's object"],
      ["`*p++`", "read `*p`, then move `p` forward", "local `p` only"],
      ["`*pp = &z`", "make the caller's pointer point at `z`", "the caller's pointer"],
      ["`p->n += 1`", "add 1 to member `n` of the pointed-to struct", "the caller's struct"]
    ] },
    { h: "Out-parameters: returning more than one value" },
    { p: "C returns one value. When you need two, or when you need a result plus a success flag, the caller passes addresses where the function should store results. Those parameters are called **out-parameters**." },
    { code: String.raw`/* returns 0 on success, -1 on error; results go through quot and rem */
int safe_div(int num, int den, int *quot, int *rem)
{
    if (den == 0)
        return -1;
    *quot = num / den;
    *rem  = num % den;
    return 0;
}

int q, r;
if (safe_div(17, 5, &q, &r) == 0)
    printf("%d %d\n", q, r);   /* 3 2 */`,
      caption: "The status-plus-out-parameter pattern. HAL functions on the STM32 use exactly this shape." },
    { note: "Read a signature before the body. `const T *` = input, read only. Non-const `T *` to one object = output or in/out. `T **` = the function will hand you back a pointer (it may allocate, or point you into a buffer). An `int` return next to out-parameters = status code. You know the data flow in two seconds.", kind: "eye" },
    { h: "Pointer to pointer: changing the caller's pointer" },
    { p: "Sometimes the result is itself a pointer: \"where is the first negative number?\" or \"give me a buffer\". Then the caller passes the address of its pointer variable, and the function writes the pointer through it." },
    { diagram: String.raw`main:   int *where = NULL;         find(data, n, &where);

        +----------------+        +----------------------+
 where  | 0x2004 (after) | <----- | pp = &where           |   *pp = &a[1];
        +----------------+        +----------------------+
              |
              v
 data   [ 12 ][ -4 ][ 30 ][ 7 ]
        0x2000 0x2004 ...`,
      caption: "`*pp = &a[1]` stores an address into main's `where`." },
    { code: String.raw`int find_first_neg(int *a, size_t n, int **where)
{
    for (size_t i = 0; i < n; i++) {
        if (a[i] < 0) {
            *where = &a[i];   /* change the caller's pointer */
            return 1;
        }
    }
    *where = NULL;
    return 0;
}`,
      caption: "`int **where`: the function sets the caller's `int *`." },
    { h: "Never return the address of a local" },
    { p: "A local variable lives in the function's stack frame. When the function returns, that frame is reused by the next call. Returning `&local` hands the caller a **dangling pointer**. It may even seem to work until an interrupt or another call overwrites the memory. gcc warns about the simple case; it cannot catch them all." },
    { list: [
      "Let the caller own the storage: `void fill(int *out)`, called with `fill(&x)`.",
      "Use `static` storage when one shared instance is fine (not reentrant, so careful in ISRs and threads).",
      "Return the value itself, or a struct by value, when it is small.",
      "Allocate it, and document that the caller must free it (next section)."
    ] },
    { note: "Traps: `*p++` instead of `(*p)++`; assigning to a pointer parameter and expecting the caller's pointer to move; forgetting `&` at the call site (`scanf(\"%d\", n)` passes garbage as an address); returning `&local`; writing through a pointer the caller passed as `NULL`. If NULL is allowed, check it; if not, document it.", kind: "watch" },
    { h: "On the STM32" },
    { note: "The HAL is built on this pattern. `HAL_UART_Receive(&huart2, rx_buf, len, timeout)` takes the address of the handle struct (so it can update state and error fields) and the address of your buffer (so it can fill it), and returns a `HAL_StatusTypeDef` status. `HAL_I2C_Mem_Read(..., uint8_t *pData, ...)` is the same: data out through the pointer, status in the return value. Register access is the extreme case: `volatile uint32_t *reg` is a pointer through which every write lands in hardware. And never return the address of a local buffer from a driver function: the next interrupt can reuse that stack.", kind: "embedded" },
    { note: "C copies every argument. To let a function change something, pass its address and write through `*p` or `p->`. Assigning to the parameter only changes the copy. To change the caller's pointer, pass `T **`. Use out-parameters plus a status return to give back several results. Read `const T *` as input and `T *` as output. Never return the address of a local.", kind: "remember" }
  ],
  task: {
    title: "Build a small results toolkit",
    goal: "You will write four functions that hand results back to the caller only through pointers: a swap, a min/max finder with two out-parameters, a division with a status return, and a search that returns a pointer through a pointer-to-pointer. Each one forces you to decide at every line whether you are changing a copy or the caller's data.",
    steps: [
      "Write `swap(int *a, int *b)` and use it to swap `x` and `y`.",
      "Write `minmax(const int *a, size_t n, int *lo, int *hi)`.",
      "Write `safe_div` returning 0 on success and -1 when `den` is 0, with results through `quot` and `rem`.",
      "Write `find_first_neg(int *a, size_t n, int **where)`, which sets `*where` to the first negative element (or `NULL`) and returns 1 or 0.",
      "In `main`, print the index of the found element with pointer subtraction (`neg - data`, printed with `%td`), then set it to 0 through the pointer and print the array."
    ],
    starter: String.raw`#include <stdio.h>
#include <stddef.h>

static void swap(int *a, int *b)
{
    /* TODO: swap the two ints a and b point to */
    (void)a; (void)b;
}

static void minmax(const int *a, size_t n, int *lo, int *hi)
{
    /* TODO: store the smallest element in *lo and the largest in *hi */
    (void)a; (void)n; (void)lo; (void)hi;
}

static int safe_div(int num, int den, int *quot, int *rem)
{
    /* TODO: return -1 if den is 0, else fill *quot and *rem and return 0 */
    (void)num; (void)den; (void)quot; (void)rem;
    return -1;
}

static int find_first_neg(int *a, size_t n, int **where)
{
    /* TODO: set *where to the first negative element and return 1,
       or set *where to NULL and return 0 */
    (void)a; (void)n;
    *where = NULL;
    return 0;
}

int main(void)
{
    int x = 3, y = 7;
    swap(&x, &y);
    printf("swap: x=%d y=%d\n", x, y);

    int data[] = {12, -4, 30, 7, -9};
    size_t n = sizeof data / sizeof data[0];

    int lo = 0, hi = 0;
    minmax(data, n, &lo, &hi);
    printf("minmax: lo=%d hi=%d\n", lo, hi);

    int q = 0, r = 0;
    if (safe_div(17, 5, &q, &r) == 0)
        printf("17/5: q=%d r=%d\n", q, r);
    if (safe_div(1, 0, &q, &r) != 0)
        printf("1/0: error\n");

    int *neg = NULL;
    if (find_first_neg(data, n, &neg)) {
        /* TODO: print the value and its index (neg - data), then zero it */
    }

    printf("data:");
    for (size_t i = 0; i < n; i++)
        printf(" %d", data[i]);
    printf("\n");
    return 0;
}`,
    expected: String.raw`swap: x=7 y=3
minmax: lo=-9 hi=30
17/5: q=3 r=2
1/0: error
first negative: -4 at index 1
data: 12 0 30 7 -9`,
    hints: [
      "Inside every function, ask: am I assigning to the parameter (local only) or through it with `*` (caller's data)? Results must always go through `*`.",
      "`minmax`: start with `*lo = *hi = a[0];` then loop from index 1.",
      "`find_first_neg`: `*where = &a[i];` stores an address into the caller's `int *`. In `main`, call it as `find_first_neg(data, n, &neg)` and the index is `neg - data`."
    ],
    solution: String.raw`#include <stdio.h>
#include <stddef.h>

static void swap(int *a, int *b)
{
    int t = *a;
    *a = *b;
    *b = t;
}

static void minmax(const int *a, size_t n, int *lo, int *hi)
{
    *lo = *hi = a[0];
    for (size_t i = 1; i < n; i++) {
        if (a[i] < *lo) *lo = a[i];
        if (a[i] > *hi) *hi = a[i];
    }
}

static int safe_div(int num, int den, int *quot, int *rem)
{
    if (den == 0)
        return -1;
    *quot = num / den;
    *rem  = num % den;
    return 0;
}

static int find_first_neg(int *a, size_t n, int **where)
{
    for (size_t i = 0; i < n; i++) {
        if (a[i] < 0) {
            *where = &a[i];
            return 1;
        }
    }
    *where = NULL;
    return 0;
}

int main(void)
{
    int x = 3, y = 7;
    swap(&x, &y);
    printf("swap: x=%d y=%d\n", x, y);

    int data[] = {12, -4, 30, 7, -9};
    size_t n = sizeof data / sizeof data[0];

    int lo = 0, hi = 0;
    minmax(data, n, &lo, &hi);
    printf("minmax: lo=%d hi=%d\n", lo, hi);

    int q = 0, r = 0;
    if (safe_div(17, 5, &q, &r) == 0)
        printf("17/5: q=%d r=%d\n", q, r);
    if (safe_div(1, 0, &q, &r) != 0)
        printf("1/0: error\n");

    int *neg = NULL;
    if (find_first_neg(data, n, &neg)) {
        printf("first negative: %d at index %td\n", *neg, neg - data);
        *neg = 0;   /* writes into data[1] */
    }

    printf("data:");
    for (size_t i = 0; i < n; i++)
        printf(" %d", data[i]);
    printf("\n");
    return 0;
}`,
    explain: "Every result travels through a pointer the caller supplied. `swap` and `minmax` write with `*a`, `*lo`, `*hi`, so `main`'s variables change. `safe_div` uses the status-plus-out-parameter shape: on error it returns -1 and leaves `q` and `r` alone, so `main` only prints when the call succeeded. `find_first_neg` needs `int **` because its result is a pointer: `*where = &a[i]` stores an address into `main`'s `neg`. That pointer points into `data`, so `neg - data` gives the index (pointer subtraction counts elements, not bytes) and `*neg = 0` changes `data[1]`. Notice the `const` on `minmax`'s array: the signature alone tells a reader which arguments are inputs."
  }
});
