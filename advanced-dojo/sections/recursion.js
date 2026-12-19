Dojo.section({
  id: "recursion", order: 6, track: "advanced",
  title: "Recursion",
  blurb: "How a function that calls itself really runs: one stack frame per call, a base case that stops it, and work done on the way down or on the way back up.",
  quiz: [
    { kind: "predict",
      q: "What does this print?",
      code: String.raw`#include <stdio.h>
int f(int n) {
    if (n == 0) return 0;
    return n + f(n - 1);
}
int main(void) {
    printf("%d\n", f(4));
}`,
      opts: ["`4`", "`10`", "`24`", "`0`"],
      a: 1,
      why: "`f(4)` is `4 + f(3)`, which is `4 + 3 + f(2)`, and so on down to `f(0)`, which returns 0. So the result is 4+3+2+1+0 = 10. `24` would be the product, not the sum." },
    { kind: "predict",
      q: "What does this print?",
      code: String.raw`#include <stdio.h>
void p(int n) {
    if (n == 0) return;
    p(n - 1);
    printf("%d ", n);
}
int main(void) {
    p(3);
}`,
      opts: ["`3 2 1 `", "`0 1 2 3 `", "`1 2 3 `", "`3 2 1 0 `"],
      a: 2,
      why: "The `printf` comes **after** the recursive call, so it runs on the way back up. `p(3)` first goes all the way down to `p(0)`, which prints nothing, then `p(1)` prints, then `p(2)`, then `p(3)`." },
    { kind: "bug",
      q: "What goes wrong when this is called as `fact(0)`?",
      code: String.raw`int fact(int n) {
    if (n == 1) return 1;
    return n * fact(n - 1);
}`,
      opts: ["It never reaches the base case and recurses until the stack overflows", "It returns 0", "It returns 1, which is correct", "Compile error: not all paths return"],
      a: 0,
      why: "From 0, `n - 1` gives -1, -2, ... and `n == 1` is never true again. Each call adds a frame until the stack runs out. A safe base case covers every input that can reach it: `if (n <= 1) return 1;`." },
    { kind: "read",
      q: "What does `g(a, n)` return?",
      code: String.raw`int g(const int *a, int n) {
    if (n == 0) return 0;
    return (a[0] > 0) + g(a + 1, n - 1);
}`,
      opts: ["The sum of the elements", "The largest element", "The index of the first positive element", "How many elements are positive"],
      a: 3,
      why: "`(a[0] > 0)` is 1 or 0. Each call checks one element, then recurses on the rest of the array (`a + 1`, one shorter). Adding up the 1s counts the positive elements." },
    { kind: "concept",
      q: "When a function calls itself, what happens to its parameters and local variables?",
      opts: ["The new call reuses the caller's variables", "Each call gets its own stack frame with its own copies", "They are moved to the heap until the call returns", "Only `static` locals get a fresh copy per call"],
      a: 1,
      why: "A recursive call is an ordinary call. It pushes a new frame with its own `n` and its own locals. The caller's copies wait untouched in the frame below. Only `static` locals are shared, because they are not on the stack at all." },
    { kind: "eye",
      q: "A seasoned programmer compares these two. What do they notice?",
      code: String.raw`int fact1(int n) {
    if (n <= 1) return 1;
    return n * fact1(n - 1);
}
int fact2(int n, int acc) {
    if (n <= 1) return acc;
    return fact2(n - 1, acc * n);
}`,
      opts: ["`fact2` is a tail call: nothing is left to do after it, so the optimiser can turn it into a loop", "`fact1` is a tail call because the call is on the last line", "Both are tail calls", "Neither can be optimised; C forbids it"],
      a: 0,
      why: "In `fact1` the multiply still has to happen after the call returns, so the frame must stay. In `fact2` the call's result is returned as-is. gcc at `-O2` turns that into a jump, using constant stack. The C standard does not promise it, so do not rely on it at `-O0`." },
    { kind: "predict",
      q: "What does this print?",
      code: String.raw`#include <stdio.h>
static int calls = 0;
int fib(int n) {
    calls++;
    if (n < 2) return n;
    return fib(n - 1) + fib(n - 2);
}
int main(void) {
    fib(5);
    printf("%d\n", calls);
}`,
      opts: ["`5`", "`8`", "`15`", "`6`"],
      a: 2,
      why: "Every call, including base-case calls, increments the one shared `static` counter. Calls(n) = 1 + Calls(n-1) + Calls(n-2), with Calls(0) = Calls(1) = 1. That gives 1, 1, 3, 5, 9, 15. Two recursive calls per level make the count grow exponentially." }
  ],
  lesson: [
    { h: "Why recursion exists" },
    { p: "Some problems are defined in terms of a smaller copy of themselves. The sum of 1..n is n plus the sum of 1..n-1. A tree is a node plus two smaller trees. A sorted search splits a range in half and searches one half. **Recursion** lets the code have the same shape as that definition. You will meet it constantly in the next sections: linked lists and binary trees are recursive data structures. So the goal here is to read recursive code fast and to know exactly what it costs." },
    { h: "The mental model: one stack frame per call" },
    { p: "There is nothing magic about a function calling itself. A call pushes a **stack frame**: the return address, the parameters, and the locals. A recursive call pushes another frame for the same function. Each frame has its **own** `n`. The caller's `n` is not touched; it waits in the frame below until the callee returns." },
    { diagram: String.raw`sum(3) called from main            int sum(int n) {
                                       if (n == 0) return 0;
  higher addresses                     return n + sum(n - 1);
  +----------------------+           }
  | main                 |
  +----------------------+
  | sum   n = 3          |  waiting: 3 + sum(2)
  +----------------------+
  | sum   n = 2          |  waiting: 2 + sum(1)
  +----------------------+
  | sum   n = 1          |  waiting: 1 + sum(0)
  +----------------------+
  | sum   n = 0          |  base case: return 0
  +----------------------+  <- stack pointer (stack grows down)
  lower addresses

  unwinding:  0  ->  1+0 = 1  ->  2+1 = 3  ->  3+3 = 6  -> main gets 6`, caption: "Four frames are alive at the deepest point. Each holds its own n." },
    { p: "Two phases happen. On the way **down**, calls keep pushing frames until a call hits the base case. On the way **back up** (unwinding), each frame finishes the work it left pending and returns. That is why `f(4)` in the quiz gives 10: the additions all happen while unwinding, 0, then 1+0, then 2+1, and so on." },
    { h: "The two rules every recursive function needs" },
    { list: [
      "**A base case** that returns without recursing. Put it first, at the top of the function, so a reader sees it immediately.",
      "**Progress**: every recursive call must move closer to the base case. `n - 1`, `n / 2`, `a + 1` with `len - 1`, `t->left`.",
      "The base case must catch **every** input that can arrive, not only the one you had in mind. Test the smallest inputs: 0, 1, empty, NULL.",
      "Then **trust the recursion**: assume the smaller call returns the right answer, and only check that you combine it correctly. You do not trace all the way down in your head."
    ] },
    { code: String.raw`int fact(int n)
{
    if (n <= 1)          /* base case: covers 0, 1 and (safely) negatives */
        return 1;
    return n * fact(n - 1);   /* progress: n shrinks by 1 every call */
}`, caption: "Base case first, then one line that shrinks the problem and combines." },
    { note: "The quiz bug: `if (n == 1)` as the only base case. `fact(0)` steps to -1, -2, ... and never sees 1 again. Use `<=` style base cases that cover a range, not one exact value, whenever the input can skip past it.", kind: "watch" },
    { h: "Reading recursive code at a glance" },
    { list: [
      "**0. Fixed order.** A pro reads every recursive function in the same five steps. It takes seconds once it is a habit.",
      "**1. Base case.** What is the smallest input and what does it return? (`if (n == 0) return 0;`)",
      "**2. What shrinks.** Look at the arguments of the recursive call. `n - 1`? `a + 1, n - 1`? `lo, mid - 1`?",
      "**3. Where the work is.** Code **before** the call runs on the way down, in call order. Code **after** the call runs on the way back up, in reverse order.",
      "**4. How results combine.** `n + f(n-1)` adds, `n * f(n-1)` multiplies, `(a[0] > 0) + g(...)` counts.",
      "**5. Maximum depth.** How many frames can be alive at once for the largest input? That is the stack cost."
    ] },
    { code: String.raw`void down(int n) {          void up(int n) {
    if (n == 0) return;          if (n == 0) return;
    printf("%d ", n);            up(n - 1);
    down(n - 1);                 printf("%d ", n);
}                            }

down(3) prints: 3 2 1        up(3) prints: 1 2 3`, caption: "Same function, one line moved. Before the call = on the way down. After the call = on the way back." },
    { h: "Recursion over arrays: pointer plus length" },
    { p: "C has no array slices, so the idiom is to pass a pointer and a length. `a + 1` is pointer arithmetic: it points at the next `int`, the same array, one element further in. `n - 1` says the remaining part is one shorter. When `n == 0` the slice is empty: that is the base case." },
    { code: String.raw`int sum_arr(const int *a, int n)
{
    if (n == 0)
        return 0;                       /* empty slice */
    return a[0] + sum_arr(a + 1, n - 1); /* first + sum of the rest */
}

int count_pos(const int *a, int n)
{
    if (n == 0)
        return 0;
    return (a[0] > 0) + count_pos(a + 1, n - 1);  /* comparison is 0 or 1 */
}`, caption: "The quiz's read question. A comparison in C yields an int, 0 or 1, so adding it up counts. `const` says the array is only read; `a + 1` copies nothing, each frame holds one pointer and one int." },
    { h: "Cost: depth and the call tree" },
    { p: "One recursive call per frame (like `sum`) costs depth n and n+1 calls. Two recursive calls per frame (like the naive `fib`) form a **call tree**. Its depth is still about n, but the number of calls explodes because the same subproblems are solved again and again." },
    { diagram: String.raw`                    fib(4)
                  /        \
             fib(3)          fib(2)
            /      \         /     \
        fib(2)   fib(1)  fib(1)   fib(0)
        /    \
    fib(1)  fib(0)

  calls(n) = 1 + calls(n-1) + calls(n-2),  calls(0) = calls(1) = 1
  n:      0  1  2  3  4   5   10    20
  calls:  1  1  3  5  9  15  177  21891`, caption: "fib(2) is computed twice already at n = 4. At n = 5 there are 15 calls, which is the quiz answer." },
    { p: "The quiz counter is `static`, so all frames share one copy, and every call (base cases too) adds 1. The fix for `fib` is a loop, or remembering results (memoization) in an array. A good rule: if two recursive calls work on **overlapping** pieces, expect exponential cost. If they work on **disjoint** halves (merge sort, binary tree), the cost is fine." },
    { note: "A `static` local inside a recursive function is **one** variable shared by every frame, not one per call. Great for a call counter, a bug if you meant it as per-call state. Globals behave the same way.", kind: "watch" },
    { h: "Tail calls" },
    { p: "A call is a **tail call** when its result is returned directly, with no work left after it. `return fact2(n - 1, acc * n);` is a tail call. `return n * fact1(n - 1);` is not: the multiply still waits for the result, so the frame must stay alive." },
    { code: String.raw`int fact2(int n, int acc)          /* call as fact2(5, 1) */
{
    if (n <= 1)
        return acc;                /* answer was built on the way down */
    return fact2(n - 1, acc * n);  /* nothing left to do after this call */
}`, caption: "Accumulator style: carry the partial result down as a parameter." },
    { p: "gcc at `-O2` turns a tail call into a jump back to the top of the function, so the stack does not grow. But the C standard does **not** require this, and at `-O0` (your debug build) every call still pushes a frame. Treat tail-call optimisation as a bonus, never as a guarantee." },
    { h: "Recursion vs iteration" },
    { table: [
      ["", "Recursion", "Loop"],
      ["Stack use", "One frame per active call (depth x frame size)", "Constant"],
      ["Fits naturally", "Trees, nested data, divide and conquer", "Linear walks, counters, lists"],
      ["Failure mode", "Stack overflow on deep input, often silent", "Infinite loop, but no memory growth"],
      ["Speed", "Call overhead per step", "Usually faster"],
      ["Readability", "Mirrors a recursive definition", "Mirrors a step-by-step process"]
    ] },
    { note: "On the STM32F446 the stack is a fixed slice of the 128 KB SRAM. The CubeIDE linker script only checks for `_Min_Stack_Size` (often `0x400`, 1 KB). The stack grows down from the top of RAM, and with no MPU set up, nothing stops it from running into `.bss` and the heap. A deep recursion does not crash cleanly; it silently corrupts globals and you get a HardFault much later. Interrupts push their frames onto the same main stack. That is why MISRA C (Rule 17.2) bans recursion in safety code. On a microcontroller, recurse only when the maximum depth is small and known (like a balanced tree of 100 nodes, depth about 7), otherwise write a loop.", kind: "embedded" },
    { note: "A seasoned programmer finds the base case first, then asks one question: **what is the deepest this can go for the worst input?** Depth n for a list of 10,000 items is a red flag. Depth log2(n) for a binary search is fine. They also spot whether the work sits before or after the call, which tells them the output order without tracing.", kind: "eye" },
    { note: "Every call gets its own frame and its own locals. Base case first, and it must catch every input that can arrive. Each call must shrink the problem. Work before the call runs on the way down; work after it runs on the way back up. Two calls on overlapping pieces mean exponential cost. Tail calls may become loops at `-O2`, but that is not guaranteed. On a microcontroller, know your maximum depth or use a loop.", kind: "remember" }
  ],
  task: {
    title: "Build a recursion toolkit",
    goal: "Write five small recursive functions, each with a different shape: shrinking a number, halving an exponent, printing on the way back up, halving a search range, and two recursive calls with work in between (Towers of Hanoi). Writing each one forces you to choose the base case, the progress step, and where the work goes.",
    steps: [
      "`sum_digits(n)`: base case `n < 10`, otherwise last digit `n % 10` plus `sum_digits(n / 10)`.",
      "`power(base, exp)`: base case `exp == 0` returns 1. Compute `half = power(base, exp / 2)` **once**, then return `half * half`, times `base` if `exp` is odd. Depth is log2(exp).",
      "`print_binary(n)`: recurse on `n / 2` first (only if `n > 1`), then `putchar` the last bit. Printing after the call gives the most significant bit first.",
      "`find(a, lo, hi, key)`: recursive binary search. Base case `lo > hi` returns -1. Use `mid = lo + (hi - lo) / 2`.",
      "`hanoi(n, from, to, via)`: move n-1 disks out of the way, move disk n, move the n-1 disks on top. Number each move with a file-scope counter."
    ],
    starter: String.raw`#include <stdio.h>

int sum_digits(int n)
{
    /* TODO: base case n < 10, else last digit + sum_digits(n / 10) */
    (void)n;
    return 0;
}

long power(long base, unsigned exp)
{
    /* TODO: exp == 0 -> 1; half = power(base, exp / 2); square it; times base if odd */
    (void)base;
    (void)exp;
    return 0;
}

void print_binary(unsigned n)
{
    /* TODO: if n > 1, recurse on n / 2 first; then print the last bit */
    (void)n;
}

int find(const int *a, int lo, int hi, int key)
{
    /* TODO: lo > hi -> -1; check mid; recurse into one half */
    (void)a;
    (void)lo;
    (void)hi;
    (void)key;
    return -1;
}

static int moves = 0;

void hanoi(int n, char from, char to, char via)
{
    /* TODO: n == 0 -> return; hanoi(n-1, from, via, to);
       print "%d: %c -> %c\n" with ++moves; hanoi(n-1, via, to, from); */
    (void)n;
    (void)from;
    (void)to;
    (void)via;
}

int main(void)
{
    const int a[] = {2, 3, 5, 7, 11, 23, 31, 40};
    int n = (int)(sizeof a / sizeof a[0]);

    printf("sum_digits(9045) = %d\n", sum_digits(9045));
    printf("power(3, 5) = %ld\n", power(3, 5));
    printf("power(2, 10) = %ld\n", power(2, 10));
    printf("binary(10) = ");
    print_binary(10);
    putchar('\n');
    printf("binary(0) = ");
    print_binary(0);
    putchar('\n');
    printf("find 23 -> %d\n", find(a, 0, n - 1, 23));
    printf("find 4 -> %d\n", find(a, 0, n - 1, 4));
    printf("hanoi(3):\n");
    hanoi(3, 'A', 'C', 'B');
    printf("total moves = %d\n", moves);
    return 0;
}`,
    expected: String.raw`sum_digits(9045) = 18
power(3, 5) = 243
power(2, 10) = 1024
binary(10) = 1010
binary(0) = 0
find 23 -> 5
find 4 -> -1
hanoi(3):
1: A -> C
2: A -> B
3: C -> B
4: A -> C
5: B -> A
6: B -> C
7: A -> C
total moves = 7`,
    hints: [
      "Write the base case of each function first and run the program. Small inputs like `binary(0)` and `find 4` test the base cases on their own.",
      "For `print_binary`, the base case is \"one bit left\": when `n <= 1`, just print it. Otherwise recurse on `n / 2`, then print `n % 2`. `putchar('0' + n % 2)` turns 0 or 1 into the character.",
      "For `hanoi`, trust the recursion: assume `hanoi(n - 1, ...)` moves a whole stack correctly. Then your job is just three lines: move n-1 to `via`, print the move of disk n from `from` to `to`, move n-1 from `via` to `to`."
    ],
    solution: String.raw`#include <stdio.h>

int sum_digits(int n)
{
    if (n < 10)
        return n;
    return n % 10 + sum_digits(n / 10);
}

long power(long base, unsigned exp)
{
    if (exp == 0)
        return 1;
    long half = power(base, exp / 2);   /* one recursive call, used twice */
    if (exp % 2 == 0)
        return half * half;
    return half * half * base;
}

void print_binary(unsigned n)
{
    if (n > 1)
        print_binary(n / 2);            /* higher bits first ... */
    putchar('0' + (int)(n % 2));        /* ... then this bit, on the way back */
}

int find(const int *a, int lo, int hi, int key)
{
    if (lo > hi)
        return -1;                      /* empty range: not found */
    int mid = lo + (hi - lo) / 2;       /* avoids overflow of lo + hi */
    if (a[mid] == key)
        return mid;
    if (key < a[mid])
        return find(a, lo, mid - 1, key);
    return find(a, mid + 1, hi, key);
}

static int moves = 0;

void hanoi(int n, char from, char to, char via)
{
    if (n == 0)
        return;
    hanoi(n - 1, from, via, to);
    printf("%d: %c -> %c\n", ++moves, from, to);
    hanoi(n - 1, via, to, from);
}

int main(void)
{
    const int a[] = {2, 3, 5, 7, 11, 23, 31, 40};
    int n = (int)(sizeof a / sizeof a[0]);

    printf("sum_digits(9045) = %d\n", sum_digits(9045));
    printf("power(3, 5) = %ld\n", power(3, 5));
    printf("power(2, 10) = %ld\n", power(2, 10));
    printf("binary(10) = ");
    print_binary(10);
    putchar('\n');
    printf("binary(0) = ");
    print_binary(0);
    putchar('\n');
    printf("find 23 -> %d\n", find(a, 0, n - 1, 23));
    printf("find 4 -> %d\n", find(a, 0, n - 1, 4));
    printf("hanoi(3):\n");
    hanoi(3, 'A', 'C', 'B');
    printf("total moves = %d\n", moves);
    return 0;
}`,
    explain: "Each function has its base case on the first lines and a recursive call on a strictly smaller problem. `power` calls itself **once** and squares the result, so `power(2, 10)` needs only 5 calls (exponents 10, 5, 2, 1, 0) instead of 11; calling `power` twice would rebuild the exponential call tree from `fib`. `print_binary` prints after its call, so bits come out most significant first: the same \"after the call = on the way back\" rule as the quiz. `find` halves the range each time, so depth is about log2(n), which is safe even on a small MCU stack. `hanoi` makes two calls on disjoint work, which is why it needs 2^n - 1 moves; the shared `static` counter numbers them across all frames. Notice the `(void)x;` lines in the starter: they silence unused-parameter warnings, a common trick in stub code."
  }
});
