Dojo.section({
  id: "static", order: 9, track: "basics",
  title: "Static",
  blurb: "One keyword, three jobs: locals that survive between calls, names that stay private to a file, and array parameters with a guaranteed minimum size.",
  quiz: [
    { kind: "predict",
      q: "What does this print?",
      code: String.raw`#include <stdio.h>
int next(void) {
    static int n = 0;
    return ++n;
}
int main(void) {
    next();
    next();
    printf("%d\n", next());
}`,
      opts: ["`1`", "`0`", "`3`", "Undefined: `n` is reset on every call"],
      a: 2,
      why: "A static local is initialised once, before the program starts, and keeps its value between calls. The three calls return 1, 2 and 3. The `= 0` is not re-run on each call." },
    { kind: "predict",
      q: "What does the third call of `f` print?",
      code: String.raw`#include <stdio.h>
void f(void) {
    int a = 0;
    static int s = 0;
    a++;
    s++;
    printf("%d %d\n", a, s);
}
int main(void) { f(); f(); f(); }`,
      opts: ["`1 3`", "`3 3`", "`1 1`", "`3 1`"],
      a: 0,
      why: "`a` is an automatic local: a new one, set to 0, in every call, so it is always 1. `s` lives in `.bss` for the whole program and was set to 0 once, so it counts 1, 2, 3." },
    { kind: "predict",
      q: "What does this print?",
      code: String.raw`#include <stdio.h>
static int table[3];
int main(void) {
    static int x;
    printf("%d %d\n", x, table[2]);
}`,
      opts: ["Garbage values", "`0 0`", "Compile error: static needs an initialiser", "Undefined behaviour: reading uninitialised memory"],
      a: 1,
      why: "Every object with static storage duration, whether a global or a static local, is zero-initialised if you give no initialiser. Only automatic locals start as garbage." },
    { kind: "bug",
      q: "What is wrong here?",
      code: String.raw`const char *fmt(int v) {
    static char buf[16];
    sprintf(buf, "%d", v);
    return buf;
}
/* ... */
printf("%s %s\n", fmt(1), fmt(2));`,
      opts: ["Returning `buf` is a dangling pointer", "Both calls return the same buffer, so both `%s` print the same number", "`sprintf` cannot write to a static array", "Nothing; it prints `1 2`"],
      a: 1,
      why: "Returning a static buffer is legal (it outlives the call), but there is only one buffer. Both arguments are evaluated before `printf` runs, so the second call overwrites the first and both pointers show the same text. Classic `asctime`/`strtok` style trap." },
    { kind: "concept",
      q: "What does `static` mean on this file-scope function?",
      code: String.raw`/* in uart.c */
static void uart_wait_tx(void) {
    /* ... */
}`,
      opts: ["The function is stored in RAM instead of flash", "The function can only be called once", "The function keeps its local variables between calls", "Internal linkage: the name is visible only inside `uart.c`; other files cannot call it"],
      a: 3,
      why: "At file scope, `static` changes linkage, not lifetime. The name is not exported to the linker, so another file can have its own `uart_wait_tx` without a clash. It is C's way of making a function private." },
    { kind: "eye",
      q: "`to_hex` is called from the main loop and from a UART interrupt. What does a seasoned programmer notice?",
      code: String.raw`const char *to_hex(uint8_t b) {
    static char s[3];
    static const char d[] = "0123456789ABCDEF";
    s[0] = d[b >> 4];
    s[1] = d[b & 0x0F];
    return s;
}`,
      opts: ["It is not reentrant: the interrupt can overwrite `s` while the main loop is still using it", "`d` should not be `static`", "`b >> 4` is undefined for `uint8_t`", "It returns a dangling pointer"],
      a: 0,
      why: "Static locals are shared by every caller. If the interrupt fires between the main loop's call and its use of the string, the main loop prints the ISR's byte. Let the caller pass the buffer in. The `static const` table is fine: it is read only." },
    { kind: "read",
      q: "What does `static` inside the brackets promise?",
      code: String.raw`void fill(int a[static 4]);`,
      opts: ["`a` is a static array stored in `.bss`", "`fill` keeps `a` between calls", "Every call must pass a non-null pointer to at least 4 ints", "`a` is a constant pointer"],
      a: 2,
      why: "C99 added `static` in array parameters. It is a promise from the caller: the pointer is not null and points to at least 4 elements. The compiler may optimise on it and warn when you pass a smaller array or NULL." }
  ],
  lesson: [
    { h: "One keyword, three meanings" },
    { p: "`static` confuses people because it does different jobs depending on where you write it. Learn the three places and it stops being mysterious:" },
    { list: [
      "Inside a function, on a local variable: changes **lifetime**. The variable lives for the whole program and keeps its value between calls.",
      "At file scope, on a global variable or a function: changes **linkage**. The name becomes private to that `.c` file.",
      "Inside array brackets of a parameter, `int a[static 4]`: a **promise** that the caller passes at least 4 elements."
    ] },
    { p: "To understand the first two you need to know where variables actually live in memory." },
    { h: "The memory map" },
    { p: "A compiled program is split into **sections**. The linker places each one at a region of memory. Code goes in `.text`. Globals and statics with a non-zero initialiser go in `.data`. Globals and statics that are zero or have no initialiser go in `.bss`. Automatic locals live on the **stack**. `malloc` memory comes from the **heap**." },
    { diagram: String.raw`PC process (virtual memory)

high  +---------------------+
      | stack  (locals)     |  grows down
      |         v           |
      |                     |
      |         ^           |
      | heap   (malloc)     |  grows up
      +---------------------+
      | .bss   (zeroed)     |  static int n;      static int z = 0;
      | .data  (init vals)  |  static int k = 7;
      | .rodata(constants)  |  "string literals", static const tables
      | .text  (code)       |  your functions
low   +---------------------+`,
      caption: "On a PC the OS loads the file, maps these regions and zeroes `.bss` for you." },
    { diagram: String.raw`STM32F446  (512 KB flash, 128 KB SRAM)

FLASH 0x0800_0000                      SRAM 0x2000_0000
+----------------------+               +----------------------+
| vector table         |               | .data  (copied here) |<--+
| .text   (code)       |               | .bss   (zeroed here) |   |
| .rodata (const)      |               | heap   ->            |   |
| .data init values ---+-- startup ----+----------------------+   |
+----------------------+   copies      |         <-  stack    |   |
                           them        +----------------------+   |
                                            0x2002_0000 (top)     |
Reset_Handler: copy .data from flash to RAM, zero .bss, call main-+`,
      caption: "On a microcontroller nobody loads the program. The startup code does the copy and the zeroing before `main`." },
    { h: "Meaning 1: static locals keep their value" },
    { p: "A normal local is **automatic**: it is created in the stack frame on each call and destroyed on return. A `static` local has **static storage duration**: it lives in `.data` or `.bss` for the whole run of the program. Its name is still visible only inside the function, but its value survives between calls." },
    { code: String.raw`int next_id(void)
{
    static int id = 100;   /* set once, before main runs */
    return id++;
}
/* next_id() -> 100, then 101, then 102 ... */`,
      caption: "The initialiser is baked into `.data`. It is not executed on each call." },
    { list: [
      "The initialiser runs **once**, conceptually before `main`. It is not a statement executed each time the line is reached.",
      "Because of that, the initialiser must be a **constant expression**. `static int f = k * 2;` with a parameter `k` is a compile error in C.",
      "No initialiser means zero. `static int count;` starts at 0, guaranteed.",
      "Returning a pointer to a static local is legal (it never dies), unlike returning a pointer to an automatic local. But every caller shares that one object."
    ] },
    { h: "Zero-initialisation, precisely" },
    { p: "Every object with static storage duration (globals, file-scope statics, static locals) that has no initialiser is set to zero: integers to 0, floating values to 0.0, pointers to NULL, every member of a struct and every element of an array likewise. Automatic locals get no such guarantee; reading one before writing it gives garbage." },
    { note: "That is why `static int x;` and `static int x = 0;` both land in `.bss` and cost no flash for the initial value. A non-zero initialiser like `static int x = 7;` lands in `.data` and the 7 has to be stored in flash and copied to RAM at startup.", kind: "remember" },
    { h: "Meaning 2: static at file scope makes names private" },
    { p: "Every global name has **linkage**. By default, a file-scope function or variable has **external linkage**: the linker exports the name, and any other `.c` file can use it with an `extern` declaration. Add `static` and it gets **internal linkage**: the name stays inside its own `.c` file." },
    { code: String.raw`/* uart.c */
static int tx_count;                 /* private: only uart.c sees it */
static void wait_tx(void) { /* */ }  /* private helper */

int uart_tx_count(void)              /* public: listed in uart.h */
{
    return tx_count;
}`,
      caption: "A module with private state and one public accessor." },
    { p: "This is C's version of `private`. Make everything `static` by default and remove it only for the functions you list in the header. Two benefits: no name clashes between modules (two files can each have a private `init`), and the compiler knows nobody else can call the function, so it can inline it or warn when it is unused." },
    { h: "extern versus static" },
    { table: [
      ["Written at file scope", "Storage", "Linkage", "Meaning"],
      ["`int g;`", "static (`.bss`)", "external", "a definition other files can see"],
      ["`int g = 5;`", "static (`.data`)", "external", "same, with an initial value"],
      ["`extern int g;`", "none created", "external", "a declaration: g is defined elsewhere"],
      ["`static int g;`", "static (`.bss`)", "internal", "private to this file"],
      ["`static void f(void)`", "code in `.text`", "internal", "private helper function"],
      ["`static int n;` inside a function", "static (`.bss`)", "none", "keeps value, visible only in the function"]
    ] },
    { p: "The rule for sharing a global between files: define it in exactly one `.c` file (`int g_ticks;`), declare it in the header (`extern int g_ticks;`). `extern` never creates storage; it just says \"this exists somewhere\". Note the trap of the word: a file-scope variable already lives forever, so `static` there does not change lifetime at all, only visibility." },
    { h: "Meaning 3: static in array parameters" },
    { p: "`void fill(int a[static 4]);` still receives a plain `int *`, because arrays decay. But the caller now promises that the pointer is not NULL and points to at least 4 elements. gcc may warn if you pass a shorter array or a literal NULL. You will see it rarely; recognise it and move on." },
    { h: "Idioms pros use" },
    { code: String.raw`/* 1. call counter */
void on_tick(void) { static unsigned calls; calls++; }

/* 2. init once (lazy setup) */
void log_init_once(void)
{
    static int done;            /* starts 0 */
    if (done) return;
    done = 1;
    /* ... expensive setup ... */
}

/* 3. read-only lookup table, not rebuilt on every call */
int bit_count4(unsigned v)
{
    static const unsigned char t[16] = {0,1,1,2,1,2,2,3,1,2,2,3,2,3,3,4};
    return t[v & 0xF];
}`,
      caption: "Counter, init-once flag, and a static const table." },
    { p: "Recognise them at a glance: a `static` local plus `++` is a counter; a `static` flag checked at the top and set right after is init-once; a `static const` array is a table that lives in flash and is built at compile time, not copied onto the stack on every call." },
    { note: "Static locals are **shared state hidden inside a function**. That makes the function non-reentrant: if an interrupt (or another thread) calls it while the main code is halfway through it, both see the same variable. A counter can lose an increment, a returned static buffer can be overwritten. Safe options: let the caller pass the storage, or make the state `volatile` and protect the update by briefly disabling interrupts. A `static const` table is always safe because nobody writes it.", kind: "watch" },
    { note: "Other traps: assuming the initialiser runs on each call; returning a static buffer and calling the function twice in one expression; forgetting that `static` at file scope means private, so the linker says `undefined reference` from another file; putting `static int g;` in a header, which gives every `.c` file its own separate copy instead of one shared variable.", kind: "watch" },
    { note: "When you open a `.c` file, scan for `static`. The non-static functions are the module's public API, and they should all appear in its header. Static file-scope variables are the module's private state. Static locals are hidden state inside one function: ask immediately whether that function is called from an interrupt.", kind: "eye" },
    { h: "On the STM32" },
    { note: "The startup file (`startup_stm32f446xx.s`) runs `Reset_Handler`: it copies `.data` initial values from flash to SRAM, fills `.bss` with zeros, then calls `SystemInit` and `main`. So the C guarantee that statics start at zero is literally a loop in the startup code. The linker map (`.map` file) shows how many bytes each section takes: `.data` costs both flash and RAM, `.bss` costs only RAM. A large `static const` table lives in flash and costs no RAM at all, which is why lookup tables are always `static const`. Any static shared with an interrupt handler must also be `volatile`, or the optimiser may keep it in a register.", kind: "embedded" },
    { note: "Inside a function, `static` means: lives forever, initialised once (to zero by default), shared by all callers. At file scope, `static` means: private to this `.c` file. In `a[static n]`, it means: at least n elements, not NULL. `extern` declares, it never defines. `.data` holds non-zero initial values, `.bss` holds zeros, the stack holds automatic locals.", kind: "remember" },

    { h: "Level project" },
    { p: "**Goal:** build a tiny drink machine using functions and `static`. The money put in and the number of cans stay private, and only your functions change them. Call them from `main` with fixed values." },
    { list: [
      "Keep `static int credit;` and `static int cans = 3;` at the top of the file.",
      "Write `insert(coin)`. Accept only 1, 5 and 10.",
      "Write `buy()`. A can costs 15. Check the credit and the stock.",
      "Write `refund()` that returns the credit and sets it to 0.",
      "Count sales with a `static` local inside `buy`.",
      "Test the sad cases: a bad coin, too little money, an empty machine."
    ] },
    { diagram: String.raw`insert 10: credit 10
buy: need 5 more
insert 3: coin refused
insert 10: credit 20
buy: can number 1, credit 5
refund: 5`,
      caption: "A sample run." }
  ],
  task: {
    title: "Build a tiny event logger module",
    goal: "You will write a small logging module with private file-scope state, an ID generator that keeps its value between calls, an init-once guard, and a side-by-side comparison of an automatic and a static counter. This trains static lifetime, internal linkage and zero-initialisation.",
    steps: [
      "Notice `log_count` is a file-scope `static` with no initialiser. Predict its starting value.",
      "Implement `next_id` with a static local that starts at 100 and returns 100, 101, 102 on successive calls.",
      "Implement `log_init_once` so it prints `init` only on the first call, using a static flag.",
      "Make `log_event` call the init guard, bump `log_count`, and print `#ID message`.",
      "Implement `count_static` so it returns 1, 2, 3 on successive calls, while `count_auto` (already written) always returns 1."
    ],
    starter: String.raw`#include <stdio.h>

static int log_count;            /* file-private, starts at ... ? */

static int next_id(void)
{
    /* TODO: a static local starting at 100; return it, then increment */
    return 100;
}

static void log_init_once(void)
{
    /* TODO: print "init" only the first time */
    printf("init\n");
}

static void log_event(const char *msg)
{
    log_init_once();
    /* TODO: increment log_count */
    printf("#%d %s\n", next_id(), msg);
}

static int count_auto(void)
{
    int n = 0;
    return ++n;
}

static int count_static(void)
{
    /* TODO: make this count 1, 2, 3 across calls */
    int n = 0;
    return ++n;
}

int main(void)
{
    log_event("boot");
    log_event("adc ready");
    log_event("uart ready");
    printf("events logged: %d\n", log_count);

    int a1 = count_auto(), a2 = count_auto(), a3 = count_auto();
    int s1 = count_static(), s2 = count_static(), s3 = count_static();
    printf("auto: %d %d %d\n", a1, a2, a3);
    printf("static: %d %d %d\n", s1, s2, s3);
    return 0;
}`,
    expected: String.raw`init
#100 boot
#101 adc ready
#102 uart ready
events logged: 3
auto: 1 1 1
static: 1 2 3`,
    hints: [
      "`log_count` has static storage and no initialiser, so it starts at 0. You only need `log_count++;` in `log_event`.",
      "`static int id = 100; return id++;` returns the old value and leaves the incremented one for the next call. The `= 100` is applied once, not on every call.",
      "For init-once: `static int done; if (done) return; done = 1;` then the print. For `count_static`, adding the single word `static` to `n` is the whole fix."
    ],
    solution: String.raw`#include <stdio.h>

static int log_count;            /* file-private, starts at 0 (.bss) */

static int next_id(void)
{
    static int id = 100;         /* .data: initialised once */
    return id++;
}

static void log_init_once(void)
{
    static int done;             /* .bss: starts at 0 */
    if (done)
        return;
    done = 1;
    printf("init\n");
}

static void log_event(const char *msg)
{
    log_init_once();
    log_count++;
    printf("#%d %s\n", next_id(), msg);
}

static int count_auto(void)
{
    int n = 0;                   /* new n on every call */
    return ++n;
}

static int count_static(void)
{
    static int n = 0;            /* one n for the whole program */
    return ++n;
}

int main(void)
{
    log_event("boot");
    log_event("adc ready");
    log_event("uart ready");
    printf("events logged: %d\n", log_count);

    int a1 = count_auto(), a2 = count_auto(), a3 = count_auto();
    int s1 = count_static(), s2 = count_static(), s3 = count_static();
    printf("auto: %d %d %d\n", a1, a2, a3);
    printf("static: %d %d %d\n", s1, s2, s3);
    return 0;
}`,
    explain: "Every function and the `log_count` variable are `static` at file scope, so the whole module is private: in a real project only the functions listed in a header would drop the keyword. `log_count` has no initialiser, so it sits in `.bss` and starts at 0. `next_id`'s `id` sits in `.data` with the value 100 stored once; `id++` hands out 100, 101, 102. The `done` flag makes `log_init_once` print only on the first call. `count_auto` builds a fresh `n` in every stack frame, so it always returns 1, while `count_static`'s `n` is one object for the whole program. Notice the calls are stored in separate variables before printing: the order in which `printf` arguments are evaluated is unspecified, so `printf(\"%d %d\", count_static(), count_static())` could print `2 1`."
  }
});
