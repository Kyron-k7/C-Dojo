Dojo.section({
  id: "funcptr", order: 11, track: "advanced",
  title: "Function pointers",
  blurb: "Treat code as data: declare, read and call function pointers, and build callbacks, dispatch tables and state machines with them.",
  quiz: [
    { kind: "predict",
      q: "What does this print?",
      code: String.raw`#include <stdio.h>
int sub(int a, int b) { return a - b; }
int main(void) {
    int (*op)(int, int) = sub;
    printf("%d\n", (*op)(7, 2) + op(4, 1));
}`,
      opts: ["Compile error: you must write `(*op)` both times", "`8`", "`5`", "Undefined behaviour"],
      a: 1,
      why: "`(*op)(7, 2)` and `op(4, 1)` are the same kind of call. The `*` is optional when calling through a function pointer. 5 + 3 = 8." },

    { kind: "concept",
      q: "Which line declares `f` as a pointer to a function that takes an `int` and returns an `int`?",
      opts: ["`int *f(int);`", "`int *(f)(int);`", "`int (*f)(int);`", "`int f*(int);`"],
      a: 2,
      why: "Without the parentheses, `()` binds first and `int *f(int)` declares a **function** returning `int *`. `(*f)` forces \"f is a pointer\" first, then `(int)` says \"to a function taking int\"." },

    { kind: "read",
      q: "What value ends up in `r`?",
      code: String.raw`int add(int a, int b) { return a + b; }
int sub(int a, int b) { return a - b; }
int mul(int a, int b) { return a * b; }

int (*const ops[])(int, int) = { add, sub, mul };

int r = ops[2](ops[1](9, 4), 2);`,
      opts: ["`10`", "`7`", "`26`", "`13`"],
      a: 0,
      why: "`ops` is an array of function pointers. `ops[1]` is `sub`, so the inner call is `9 - 4 = 5`. `ops[2]` is `mul`, so `r = 5 * 2 = 10`." },

    { kind: "bug",
      q: "What goes wrong when this runs?",
      code: String.raw`#include <stdio.h>
void on_a(void) { puts("A"); }
void on_b(void) { puts("B"); }
void (*handlers[3])(void) = { on_a, on_b };
int main(void) {
    for (int i = 0; i < 3; i++)
        handlers[i]();
}`,
      opts: ["Compile error: the initializer is too short", "It prints `A B A`", "It prints `A B` and the loop stops on its own", "It prints `A B`, then calls a NULL function pointer: undefined behaviour, usually a crash"],
      a: 3,
      why: "Missing initializers are zero, so `handlers[2]` is a null pointer. Calling it is undefined behaviour. Tables of handlers need a size check, or a NULL check before each call." },

    { kind: "eye",
      q: "How does a seasoned programmer read this?",
      code: String.raw`typedef void (*callback_t)(int event);

void button_register(callback_t cb);`,
      opts: ["`callback_t` is a function that returns `void *`", "`callback_t` is a pointer to a function that takes an `int` and returns nothing", "`callback_t` is a `void` pointer with a cast", "`callback_t` is a function that takes a pointer"],
      a: 1,
      why: "A typedef reads like a declaration with `typedef` in front: the name being defined is `callback_t`, and `(*callback_t)` makes it a pointer type. `button_register` stores a function to call later." },

    { kind: "predict",
      q: "What does this print?",
      code: String.raw`#include <stdio.h>
#include <stdlib.h>
static int cmp(const void *x, const void *y) {
    int a = *(const int *)x, b = *(const int *)y;
    return (b > a) - (b < a);
}
int main(void) {
    int v[] = {2, 9, 1, 5};
    qsort(v, 4, sizeof v[0], cmp);
    printf("%d %d %d %d\n", v[0], v[1], v[2], v[3]);
}`,
      opts: ["`1 2 5 9`", "`2 9 1 5`", "`9 5 2 1`", "Compile error: `cmp` has the wrong type"],
      a: 2,
      why: "`qsort` calls `cmp` back to compare pairs. This comparator returns positive when `b > a`, which means \"a goes after b\". Bigger values come first: descending order." },

    { kind: "concept",
      q: "Why do both `void (*fp)(void) = on_a;` and `void (*fp)(void) = &on_a;` compile?",
      opts: ["A function name decays to a pointer to the function, so the `&` is optional", "`&on_a` is a pointer to a pointer, and the compiler fixes it", "Only the first is standard C; the second is a gcc extension", "Both copy the machine code of `on_a` into `fp`"],
      a: 0,
      why: "Just like an array name, a function name in an expression becomes a pointer to that function. `&on_a` gives the same pointer explicitly. Nothing is copied; `fp` holds an address." }
  ],

  lesson: [
    { h: "Why function pointers exist" },
    { p: "Sometimes the code that runs must be chosen **at run time**, or chosen by someone else. A sort routine does not know how you want things compared. A button driver does not know what your app does when the button is pressed. A command parser should not need a giant `switch` that grows forever." },
    { p: "Functions live in memory too, so they have addresses. A **function pointer** holds the address of a function. You can store it, pass it, put it in a table, and call through it later. That turns behaviour into data." },
    { list: [
      "**Callbacks**: hand a function to a library, which calls it back (`qsort`, timers, interrupt hooks).",
      "**Dispatch tables**: map a command, opcode or event to a handler with a lookup instead of a `switch`.",
      "**State machines**: each state is a function; the current state is a pointer.",
      "**Driver interfaces**: a struct of function pointers (`init`, `read`, `write`) so the same code runs on different hardware."
    ] },

    { h: "The mental model: code has an address" },
    { diagram: String.raw`  FLASH (code)                          RAM (data)
 +-------------------------+           +----------------------+
 | 0x08000400  add:        |<----+     | op   = 0x08000400    |
 |   ADD r0, r0, r1        |     +-----|   (int (*)(int,int)) |
 |   BX  lr                |           +----------------------+
 +-------------------------+
 | 0x08000410  sub:        |
 |   SUB r0, r0, r1        |    op(2, 3)  ->  jump to 0x08000400
 |   BX  lr                |              with r0=2, r1=3
 +-------------------------+`,
      caption: "A function pointer is a variable holding the address where the function's instructions start. Calling through it is an indirect jump." },
    { p: "The pointer does not hold the code, only its address. And the pointer's **type** records the function's signature, so the compiler can check the arguments and the return value at every call." },

    { h: "Declaring one: parentheses matter" },
    { p: "Write the function's prototype, then replace the name with `(*name)`. That is the whole recipe." },
    { code: String.raw`int add(int a, int b);          /* a function                          */
int (*op)(int a, int b);        /* a pointer to such a function        */
int (*op2)(int, int) = add;     /* parameter names are optional        */

int *g(int);                    /* NOT a pointer: g is a function      */
                                /* that returns int*                   */`,
      caption: "`()` binds tighter than `*`. Without the parentheses you declared a function." },
    { p: "Read it from the name outward: `op` ... `(*op)` is a pointer ... `(int, int)` to a function taking two ints ... `int` returning int. Inside parentheses first, then right, then left." },
    { table: [
      ["Declaration", "Read it as"],
      ["`void (*f)(void)`", "f is a pointer to a function taking nothing, returning nothing"],
      ["`int (*f)(int, int)`", "f is a pointer to a function taking two ints, returning int"],
      ["`int *(*f)(int)`", "f is a pointer to a function taking int, returning `int *`"],
      ["`void (*t[4])(void)`", "t is an array of 4 pointers to `void (void)` functions"],
      ["`void (*const t[4])(void)`", "same, but the array entries are const (can live in flash)"],
      ["`void (*set(void (*cb)(int)))(int)`", "set takes a callback and returns the old one (needs a typedef!)"]
    ] },

    { h: "typedef makes it readable" },
    { p: "Real code almost always names the type once with a `typedef` and then uses the name. The typedef reads exactly like the declaration of a variable, with `typedef` in front." },
    { code: String.raw`typedef int (*binop_t)(int, int);
typedef void (*callback_t)(int event);

binop_t op = add;                       /* reads like any variable    */
callback_t set_handler(callback_t cb);  /* the monster from the table */`,
      caption: "Some codebases typedef the function type instead: `typedef void handler_fn(int);` then use `handler_fn *h;`. Same thing, the star is just visible at the use." },

    { h: "Assigning and calling" },
    { p: "A function name **decays** to a pointer to the function, the same way an array name decays. So `op = add` and `op = &add` are identical. When calling, `op(2, 3)` and `(*op)(2, 3)` are identical too: the call operator works on a function pointer directly." },
    { code: String.raw`int (*op)(int, int);

op = add;            /* same as op = &add       */
int r1 = op(2, 3);   /* same as (*op)(2, 3)     */
int r2 = (*op)(2, 3);

if (op != NULL)      /* a function pointer can be NULL */
    op(4, 5);`,
      caption: "Pros usually write the short forms: `op = add;` and `op(2, 3);`." },
    { note: "The pointer's type must match the function's real signature. Assigning a `void (*)(int)` to a `void (*)(void)` with a cast compiles, but calling through the wrong type is undefined behaviour. Never cast a handler to make the compiler quiet; fix the signature.", kind: "watch" },

    { h: "Callbacks" },
    { p: "A callback is a function you pass to other code so it can call you back. The standard example is `qsort`: it knows how to sort, you tell it how to compare." },
    { code: String.raw`static int cmp_asc(const void *x, const void *y)
{
    int a = *(const int *)x;
    int b = *(const int *)y;
    return (a > b) - (a < b);   /* -1, 0 or 1; no overflow */
}

qsort(v, n, sizeof v[0], cmp_asc);`,
      caption: "Negative means \"a first\", positive means \"b first\". Swap a and b in the return to sort descending." },
    { p: "Notice `(a > b) - (a < b)` instead of `a - b`. The subtraction can overflow for large values, which is undefined behaviour and gives the wrong sign. Pros spot `return a - b;` in a comparator immediately." },
    { p: "Callbacks often take a **context pointer**, a `void *` that the library passes back unchanged. It lets one callback function serve many objects without globals." },
    { code: String.raw`typedef void (*timer_cb)(void *ctx);

struct timer { timer_cb cb; void *ctx; };

void timer_fire(struct timer *t)
{
    if (t->cb)
        t->cb(t->ctx);      /* call back, hand the context back */
}`,
      caption: "The library stores `cb` and `ctx` and never looks inside `ctx`." },

    { h: "Dispatch tables" },
    { p: "Put function pointers in an array or in a table of structs, and a lookup replaces a long `switch`. Adding a command is one line in the table." },
    { code: String.raw`struct command {
    const char *name;
    void (*fn)(int arg);
};

static const struct command table[] = {
    { "on",    cmd_on    },
    { "off",   cmd_off   },
    { "blink", cmd_blink },
};

for (size_t i = 0; i < sizeof table / sizeof table[0]; i++)
    if (strcmp(table[i].name, name) == 0)
        table[i].fn(arg);`,
      caption: "`table[i].fn(arg)` reads: take entry i, take its function pointer, call it." },
    { note: "Size tables with `sizeof table / sizeof table[0]` and loop with `<`. If you index a table with a number from outside (a received opcode, an event id), check it is in range first. An out-of-range index calls whatever garbage address sits after the table.", kind: "watch" },

    { h: "State machines with function pointers" },
    { p: "One clean pattern: each state is a function that handles an event and returns the next state. The current state is just a pointer. Because a function cannot return its own pointer type directly, wrap it in a struct, or use an enum with a table of handlers." },
    { code: String.raw`typedef enum { IDLE, RUNNING, ERROR, N_STATES } state_t;
typedef state_t (*state_fn)(int event);

static state_t on_idle(int ev)    { return ev == 1 ? RUNNING : IDLE; }
static state_t on_running(int ev) { return ev == 0 ? IDLE : ev < 0 ? ERROR : RUNNING; }
static state_t on_error(int ev)   { (void)ev; return ERROR; }

static state_fn const handlers[N_STATES] = { on_idle, on_running, on_error };

state_t s = IDLE;
s = handlers[s](event);     /* one step of the machine */`,
      caption: "The table is indexed by the state enum. `N_STATES` keeps the table and enum in sync." },
    { table: [
      ["", "`switch` on a value", "function-pointer table"],
      ["Adding a case", "edit the switch body", "add a function and one table entry"],
      ["Choosing at run time", "always the same switch", "can swap tables or register new handlers"],
      ["Speed", "jump table or compare chain", "one indexed load plus an indirect call"],
      ["Inlining", "compiler can inline", "usually not inlined"],
      ["Bad index", "falls to `default`", "jumps to garbage unless you check"]
    ] },

    { h: "Rules worth knowing precisely" },
    { list: [
      "Two function pointers compare equal if they point to the same function, or are both NULL.",
      "ISO C does not allow converting a function pointer to `void *` or back. POSIX and most compilers allow it, but `-pedantic` warns. Use a specific function pointer type, or any function pointer type as a generic slot.",
      "There is no arithmetic on function pointers.",
      "A `const` table of function pointers (`void (*const t[])(void)`) can be placed in flash by the linker. Without `const` it is copied to RAM at startup."
    ] },

    { note: "The Cortex-M **vector table** is an array of function pointers. In the STM32 startup file, `g_pfnVectors` lists the initial stack pointer and then `Reset_Handler`, `NMI_Handler`, ... `EXTI15_10_IRQHandler`. On an interrupt, the hardware itself reads the entry for that IRQ and jumps there. The HAL then uses callbacks on top: `HAL_GPIO_EXTI_IRQHandler` calls `HAL_GPIO_EXTI_Callback(pin)`, a weak function you override. Many drivers also let you register a callback pointer (`HAL_UART_RegisterCallback`). And a firmware state machine (idle, sampling, sending) is a natural `handlers[state](event)` table. Keep ISR callbacks short, and declare shared variables `volatile`.", kind: "embedded" },
    { note: "Pros read a function-pointer call site as \"something else decides what runs here\". They check: is the pointer ever NULL here, does every function in the table really have the table's signature (no casts hiding a mismatch), is the index range-checked, and is the table `const`. A comparator that returns `a - b` and a cast on a handler are both red flags.", kind: "eye" },

    { h: "Common traps" },
    { list: [
      "Missing parentheses: `int *f(int)` declares a function, not a pointer.",
      "Calling a NULL entry in a partly filled table.",
      "Casting a handler to the table's type to silence a warning: undefined behaviour at the call.",
      "Indexing a handler table with an unchecked number.",
      "Writing `cb()` when you meant to pass the function: `register(cb())` passes its **result**; `register(cb)` passes the function.",
      "`return a - b;` in a comparator: overflow for large values."
    ] },
    { note: "A function pointer holds the address of a function, and its type is the function's signature. Declare it by writing the prototype and replacing the name with `(*name)`; typedef it for readability. A function name decays to its pointer, so `&` on assignment and `*` on the call are optional. Use them for callbacks (often with a `void *ctx`), dispatch tables, and state machines. Check for NULL, check table indexes, never cast a mismatched signature, and make tables `const`.", kind: "remember" }
  ],

  task: {
    title: "Build a command dispatcher and a map-with-callback",
    goal: "Write a tiny command interpreter like the one you might run over a UART: a `const` table of `{name, handler}` structs and a `dispatch` function that finds the name and calls the handler through its pointer. Then write `apply`, which takes a callback and runs it on every element of an array. Together they cover tables of function pointers, calling through a struct member, and passing a function as an argument.",
    steps: [
      "Fill in `table[]` with entries for `\"on\"`, `\"off\"` and `\"blink\"` pointing at `cmd_on`, `cmd_off` and `cmd_blink`.",
      "Implement `dispatch`: loop over the table with `sizeof table / sizeof table[0]`, compare names with `strcmp`, and call `table[i].fn(arg)` on a match. Print `unknown command: NAME` if nothing matches.",
      "Implement `apply(int *v, size_t n, int (*f)(int))` so it replaces each `v[i]` with `f(v[i])`.",
      "In `main`, the calls `apply(v, 4, square)` and `apply(v, 4, twice)` pass the functions themselves, with no parentheses after the name.",
      "Compile with warnings on and compare with the expected output."
    ],
    starter: String.raw`#include <stdio.h>
#include <string.h>

typedef void (*handler_t)(int arg);

int led = 0;
int blinks = 0;

void cmd_on(int arg)    { (void)arg; led = 1; printf("led on\n"); }
void cmd_off(int arg)   { (void)arg; led = 0; printf("led off\n"); }
void cmd_blink(int arg) { blinks += arg; printf("blink x%d (total %d)\n", arg, blinks); }

struct command {
    const char *name;
    handler_t fn;
};

/* TODO: add the three commands: on, off, blink */
static const struct command table[] = {
    { "on", cmd_on },
};

/* TODO: find name in table and call its handler; else print unknown */
int dispatch(const char *name, int arg)
{
    (void)table;
    (void)arg;
    printf("unknown command: %s\n", name);
    return -1;
}

int square(int x) { return x * x; }
int twice(int x)  { return 2 * x; }

/* TODO: replace each element with f(element) */
void apply(int *v, size_t n, int (*f)(int))
{
    (void)v;
    (void)n;
    (void)f;
}

void print_array(const char *label, const int *v, size_t n)
{
    printf("%s:", label);
    for (size_t i = 0; i < n; i++)
        printf(" %d", v[i]);
    printf("\n");
}

int main(void)
{
    dispatch("on", 0);
    dispatch("blink", 3);
    dispatch("blink", 2);
    dispatch("reset", 0);
    dispatch("off", 0);
    printf("led=%d\n", led);

    int v[] = {1, 2, 3, 4};
    apply(v, 4, square);
    print_array("squared", v, 4);
    apply(v, 4, twice);
    print_array("doubled", v, 4);
    return 0;
}`,
    expected: String.raw`led on
blink x3 (total 3)
blink x2 (total 5)
unknown command: reset
led off
led=0
squared: 1 4 9 16
doubled: 2 8 18 32`,
    hints: [
      "Each table entry is `{ \"name\", function_name }`: the bare function name decays to a pointer.",
      "In `dispatch`: `for (size_t i = 0; i < sizeof table / sizeof table[0]; i++) if (strcmp(table[i].name, name) == 0) { table[i].fn(arg); return 0; }`.",
      "`apply` is one loop: `v[i] = f(v[i]);`. Calling `f` looks exactly like calling a normal function."
    ],
    solution: String.raw`#include <stdio.h>
#include <string.h>

typedef void (*handler_t)(int arg);

int led = 0;
int blinks = 0;

void cmd_on(int arg)    { (void)arg; led = 1; printf("led on\n"); }
void cmd_off(int arg)   { (void)arg; led = 0; printf("led off\n"); }
void cmd_blink(int arg) { blinks += arg; printf("blink x%d (total %d)\n", arg, blinks); }

struct command {
    const char *name;
    handler_t fn;
};

static const struct command table[] = {
    { "on",    cmd_on    },
    { "off",   cmd_off   },
    { "blink", cmd_blink },
};

int dispatch(const char *name, int arg)
{
    for (size_t i = 0; i < sizeof table / sizeof table[0]; i++) {
        if (strcmp(table[i].name, name) == 0) {
            table[i].fn(arg);
            return 0;
        }
    }
    printf("unknown command: %s\n", name);
    return -1;
}

int square(int x) { return x * x; }
int twice(int x)  { return 2 * x; }

void apply(int *v, size_t n, int (*f)(int))
{
    for (size_t i = 0; i < n; i++)
        v[i] = f(v[i]);
}

void print_array(const char *label, const int *v, size_t n)
{
    printf("%s:", label);
    for (size_t i = 0; i < n; i++)
        printf(" %d", v[i]);
    printf("\n");
}

int main(void)
{
    dispatch("on", 0);
    dispatch("blink", 3);
    dispatch("blink", 2);
    dispatch("reset", 0);
    dispatch("off", 0);
    printf("led=%d\n", led);

    int v[] = {1, 2, 3, 4};
    apply(v, 4, square);
    print_array("squared", v, 4);
    apply(v, 4, twice);
    print_array("doubled", v, 4);
    return 0;
}`,
    explain: "The table holds data (a name) next to behaviour (a function pointer), so `dispatch` never names a handler directly: adding a command is one new line in the table, and the loop does not change. `table[i].fn(arg)` reads left to right: entry i, its `fn` member, call it. Sizing the loop with `sizeof table / sizeof table[0]` keeps it correct as the table grows, and unknown names fall through to an error instead of a bad call. The table is `static const`, so on a microcontroller it can live in flash. `apply` shows the callback side: it knows how to walk an array but not what to do to each element; the caller decides by passing `square` or `twice` (the names decay to pointers, no `&` or `()` needed)."
  }
});
