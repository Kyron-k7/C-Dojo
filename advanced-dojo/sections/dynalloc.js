Dojo.section({
  id: "dynalloc", order: 4, track: "advanced",
  title: "Dynamic allocation",
  blurb: "How `malloc`, `calloc`, `realloc` and `free` hand out heap memory, who owns it, and the leaks and dangling pointers a pro spots on sight.",
  quiz: [
    { kind: "predict",
      q: "What does this print on a typical 64-bit PC?",
      code: String.raw`#include <stdio.h>
#include <stdlib.h>
int main(void) {
    int *p = malloc(10 * sizeof *p);
    printf("%zu\n", sizeof p);
    free(p);
}`,
      opts: ["`10`", "`40`", "`8`", "`4`"],
      a: 2,
      why: "`sizeof p` is the size of the pointer variable, 8 bytes on a 64-bit PC. The block it points to is 40 bytes, but C does not track that for you. You must keep the count yourself." },
    { kind: "predict",
      q: "What does this print?",
      code: String.raw`#include <stdio.h>
#include <stdlib.h>
int main(void) {
    int *p = calloc(4, sizeof *p);
    if (!p) return 1;
    printf("%d\n", p[3]);
    free(p);
}`,
      opts: ["Garbage", "`0`", "`4`", "Undefined behaviour: reading uninitialised memory"],
      a: 1,
      why: "`calloc` zeroes the whole block. With `malloc` the contents would be indeterminate, and reading them would be the bug." },
    { kind: "bug",
      q: "What is the bug?",
      code: String.raw`int *p = malloc(sizeof *p);
if (!p) return 1;
*p = 42;
free(p);
printf("%d\n", *p);`,
      opts: ["`malloc` needs a cast to `int *`", "`free` needs the size of the block", "`sizeof *p` dereferences an uninitialised pointer", "`*p` is read after the block was freed: use-after-free, undefined behaviour"],
      a: 3,
      why: "After `free(p)` the block belongs to the allocator again. `p` still holds the old address, so the read may even print 42, but it is undefined behaviour. In C the cast on `malloc` is not needed, and `sizeof *p` never evaluates `*p`." },
    { kind: "read",
      q: "In `int *p = malloc(n * sizeof *p);`, what is `sizeof *p` and why do pros write it this way?",
      opts: ["The size of one `int`, taken from the type without evaluating `*p`; it stays correct if `p`'s type changes later", "The size of the pointer, 8 bytes", "A bug: it reads `*p` before `malloc` returns", "`n` times the size of an `int`"],
      a: 0,
      why: "`sizeof` only looks at the type of its operand; it does not run the expression. `*p` has type `int`, so you get `sizeof(int)`. If someone later changes `p` to `long *`, the line is still right with no edit." },
    { kind: "eye",
      q: "What does a seasoned programmer notice about this line?",
      code: String.raw`buf = realloc(buf, new_size);`,
      opts: ["`realloc` can only shrink a block", "You must `free(buf)` before calling `realloc`", "If `realloc` fails it returns `NULL`, `buf` is overwritten, and the old block leaks", "Nothing; this is the standard idiom"],
      a: 2,
      why: "On failure `realloc` leaves the old block alive and returns `NULL`. Assigning straight to `buf` loses the only pointer to it. Use a temporary: `tmp = realloc(buf, n); if (!tmp) { handle error } buf = tmp;`." },
    { kind: "predict",
      q: "What does this print?",
      code: String.raw`#include <stdio.h>
#include <stdlib.h>
int main(void) {
    int *a = malloc(sizeof *a);
    if (!a) return 1;
    int *b = a;
    *b = 9;
    *a += 1;
    printf("%d\n", *b);
    free(a);
}`,
      opts: ["`9`", "`10`", "`1`", "Undefined behaviour: two pointers to one block"],
      a: 1,
      why: "`b = a` copies the address, not the block. Both point at the same `int`, so `*a += 1` is seen through `b`. Free it exactly once, through either pointer." },
    { kind: "concept",
      q: "Right after `free(p);`, what is true about `p`?",
      opts: ["`p` is set to `NULL` automatically", "`p` itself is freed and can't be assigned", "`*p` still holds the old value safely until the next `malloc`", "`p` still holds the old address, now dangling; pros often set `p = NULL` next"],
      a: 3,
      why: "`free` gets a copy of the pointer, so it cannot change your variable. The address stays, but the memory is no longer yours. Setting `p = NULL` turns a later accidental use into an obvious crash and makes a second `free(p)` harmless." }
  ],
  lesson: [
    { h: "Why the heap exists" },
    { p: "So far every variable had a size fixed at compile time and a lifetime tied to a scope. Locals die when their function returns; globals live forever. Sometimes you need memory whose **size** you learn only at run time (\"read N samples\"), or whose **lifetime** must outlive the function that created it (\"build a list and return it\"). The heap gives you that: you ask for bytes, you get a pointer, and the memory lives until you give it back." },
    { p: "The price: you do the bookkeeping. The compiler will not free it for you, will not tell you the block's size, and will not stop you from using it after you gave it back." },
    { h: "The mental model: three regions" },
    { diagram: String.raw`  high address
+-----------------------+
|        stack          |  locals, parameters; grows down
|  int *p = 0x5000 -----+-----+
+-----------------------+     |
|          |            |     |
|          v   free     |     |
|          ^            |     |
|          |            |     |
+-----------------------+     |
|        heap           |     |
|  0x5000: [ 40 bytes ]<+-----+   malloc(10 * sizeof(int))
+-----------------------+
|  .data / .bss         |  globals and statics
+-----------------------+
|  .text                |  code, string literals
+-----------------------+
  low address`,
      caption: "The pointer `p` is a normal local on the stack. Only the block it points to lives on the heap. When the function returns, `p` dies; the block does not." },
    { p: "Keep the two things apart in your head: the **pointer** (8 bytes on a PC, 4 on the STM32, lives wherever you declared it) and the **block** (lives on the heap until `free`). `sizeof p` measures the pointer. Nothing in C measures the block for you." },
    { h: "The four functions, precisely" },
    { table: [
      ["Call", "Gives you", "Contents", "On failure"],
      ["`malloc(n)`", "a block of `n` bytes", "indeterminate (garbage)", "`NULL`"],
      ["`calloc(count, size)`", "`count * size` bytes, overflow checked", "all zero", "`NULL`"],
      ["`realloc(p, n)`", "a block of `n` bytes holding the old data (may move)", "old bytes kept, new bytes garbage", "`NULL`, old block untouched"],
      ["`free(p)`", "nothing; returns the block", "", "`free(NULL)` is a safe no-op"]
    ] },
    { list: [
      "All return `void *`, which converts to any object pointer in C with no cast. Writing `(int *)malloc(...)` is C++ habit; in C it adds noise.",
      "Always check for `NULL` before using the result.",
      "`free` only accepts pointers that came from `malloc`/`calloc`/`realloc` (or `NULL`), and each block exactly once.",
      "`realloc` may move the block. Any other pointers into the old block are now dangling.",
      "`realloc(NULL, n)` behaves like `malloc(n)`. That lets a growing buffer start empty."
    ] },
    { h: "The idioms pros use" },
    { code: String.raw`int *p = malloc(n * sizeof *p);   /* size from the variable, not the type */
if (p == NULL) {
    /* handle it: return an error, do not continue */
}

struct Frame *f = calloc(1, sizeof *f);   /* one zeroed struct */

free(p);
p = NULL;                          /* no dangling pointer left behind */`,
      caption: "`sizeof *p` is never evaluated; it only reads the type. It stays right if the type changes." },
    { code: String.raw`int *tmp = realloc(buf, new_cap * sizeof *buf);
if (tmp == NULL) {
    /* buf is still valid and still ours: report error, maybe free(buf) */
    return -1;
}
buf = tmp;
cap = new_cap;`,
      caption: "The safe `realloc` pattern: never assign the result straight back to the only pointer." },
    { note: "When you read allocation code, check four things in order: is the size `count * sizeof *p`? Is `NULL` checked? Does every path free it exactly once (look at early returns)? Is anything used after `free`? Most heap bugs fail one of those four, and you can check them in seconds.", kind: "eye" },
    { h: "Ownership: who frees it?" },
    { p: "Every block needs exactly one **owner**: the piece of code responsible for freeing it. Copying a pointer (`int *b = a;`) copies the address, not the block, so now two pointers **alias** one block, but there is still one owner. Make ownership visible in names and comments." },
    { list: [
      "A function that returns a new block (like `strdup`) transfers ownership: the caller must free it. Say so in the comment.",
      "A function that takes `const T *` only borrows. It must not free.",
      "A struct that holds a heap pointer gets a matching `x_free(struct x *)` that frees the inside and resets the fields.",
      "Allocate and free at the same level when you can: the function that called `create` calls `destroy`."
    ] },
    { h: "The classic bugs" },
    { table: [
      ["Bug", "Looks like", "Result"],
      ["Leak", "lost the last pointer, never freed", "memory slowly runs out"],
      ["Use after free", "`free(p); ... *p`", "undefined behaviour, often silent"],
      ["Double free", "`free(p); free(p);`", "heap corruption, crash later"],
      ["Off by one", "`malloc(strlen(s))` then `strcpy`", "writes 1 byte past the block (the `'\\0'`)"],
      ["Unchecked NULL", "`p = malloc(n); p[0] = 1;`", "crash when memory is short"],
      ["Realloc leak", "`p = realloc(p, n);`", "old block lost on failure"],
      ["Freeing a non-heap pointer", "`int x; free(&x);`", "undefined behaviour"]
    ] },
    { note: "The use-after-free trap is cruel because it usually \"works\": the old bytes are still there, so the test prints 42. Then one day another `malloc` reuses the block and you read someone else's data. Undefined behaviour does not mean crash; it means anything. Tools: build with `-fsanitize=address` on Linux, or run under Valgrind, to catch these on your PC.", kind: "watch" },
    { note: "Strings need room for the terminator: `malloc(strlen(s) + 1)`. Missing the `+ 1` is the most common off-by-one in C.", kind: "watch" },
    { h: "Fragmentation and cost" },
    { p: "The allocator keeps lists of free chunks and a small header per block. `malloc` is not constant time, and after many allocations and frees of mixed sizes, free memory gets split into small holes: you may have 4 KB free in total and still fail to get one 1 KB block. On a PC with gigabytes this rarely matters. On a microcontroller it decides your design." },
    { h: "On the STM32" },
    { note: "On the F446 you have 128 KB of RAM shared by stack, heap, globals and DMA buffers. The heap comes from newlib's `malloc`, which grows through `_sbrk` in `syscalls.c`/`sysmem.c` up to the stack limit set in the linker script. Rules most firmware teams follow: never call `malloc` or `free` in an interrupt handler (they are not reentrant and not time-bounded); allocate only at startup if at all, so the heap can never fragment while running (MISRA C forbids dynamic allocation entirely); and prefer static buffers or fixed-size pools, like `static uint8_t rx_buf[256];` or an array of message structs with a free flag. Then a memory problem shows up at link time as \"RAM overflowed\", not at 3 a.m. in the field.", kind: "embedded" },
    { note: "Heap memory has a run-time size and a lifetime you control. `malloc` gives garbage, `calloc` gives zeros, `realloc` may move the block, `free` gives it back. Size with `n * sizeof *p`. Check `NULL`. Realloc into a temporary. Free each block exactly once, then set the pointer to `NULL`. `sizeof p` is the pointer, never the block. On microcontrollers, avoid the heap after startup and never in ISRs.", kind: "remember" }
  ],
  task: {
    title: "Build a growable int vector",
    goal: "You will write the core of a dynamic array: a struct that owns a heap buffer, a push function that doubles the capacity with `realloc` when full, and a free function that releases it. Then you will write a `strdup`-style copy. This trains the safe `realloc` pattern, `sizeof *p` sizing, the `+ 1` for strings, and clear ownership.",
    steps: [
      "Study `struct IntVec { int *data; size_t len; size_t cap; }`. It starts as `{0}`: no buffer, length 0, capacity 0.",
      "In `vec_push`, when `len == cap`, grow to `cap * 2` (or 2 if `cap` is 0) with `realloc` into a temporary, print `grow: cap A -> B`, and return -1 if it fails.",
      "Store the value at `data[len]` and increment `len`.",
      "Write `vec_free` to free the buffer and reset all three fields so the struct can't dangle.",
      "Write `dup_string(const char *s)` that returns a new heap copy (remember the terminator). The caller frees it."
    ],
    starter: String.raw`#include <stdio.h>
#include <stdlib.h>
#include <string.h>

struct IntVec {
    int *data;
    size_t len;
    size_t cap;
};

/* returns 0 on success, -1 if out of memory */
static int vec_push(struct IntVec *v, int value)
{
    /* TODO: grow with realloc when full, then append */
    (void)v; (void)value;
    return -1;
}

static void vec_free(struct IntVec *v)
{
    /* TODO: free the buffer and reset data, len, cap */
    (void)v;
}

/* returns a new heap copy of s; the caller must free it */
static char *dup_string(const char *s)
{
    /* TODO */
    (void)s;
    return NULL;
}

int main(void)
{
    struct IntVec v = {0};

    for (int i = 1; i <= 6; i++) {
        if (vec_push(&v, i * i) != 0) {
            printf("out of memory\n");
            vec_free(&v);
            return 1;
        }
    }

    printf("len=%zu cap=%zu:", v.len, v.cap);
    for (size_t i = 0; i < v.len; i++)
        printf(" %d", v.data[i]);
    printf("\n");

    vec_free(&v);
    printf("after free: data=%s len=%zu\n", v.data ? "set" : "NULL", v.len);

    const char *orig = "nucleo";
    char *copy = dup_string(orig);
    if (copy == NULL)
        return 1;
    copy[0] = 'N';
    printf("copy: %s (original: %s)\n", copy, orig);
    free(copy);
    return 0;
}`,
    expected: String.raw`grow: cap 0 -> 2
grow: cap 2 -> 4
grow: cap 4 -> 8
len=6 cap=8: 1 4 9 16 25 36
after free: data=NULL len=0
copy: Nucleo (original: nucleo)`,
    hints: [
      "`realloc(NULL, n)` acts like `malloc(n)`, so the first push needs no special case beyond choosing the new capacity.",
      "Size the request as `new_cap * sizeof *v->data`, store the result in `int *tmp`, check it for `NULL`, then assign `v->data = tmp; v->cap = new_cap;`.",
      "`dup_string`: `size_t n = strlen(s) + 1; char *p = malloc(n);` then `memcpy(p, s, n);` copies the `'\\0'` too."
    ],
    solution: String.raw`#include <stdio.h>
#include <stdlib.h>
#include <string.h>

struct IntVec {
    int *data;
    size_t len;
    size_t cap;
};

/* returns 0 on success, -1 if out of memory */
static int vec_push(struct IntVec *v, int value)
{
    if (v->len == v->cap) {
        size_t new_cap = v->cap ? v->cap * 2 : 2;
        int *tmp = realloc(v->data, new_cap * sizeof *v->data);
        if (tmp == NULL)
            return -1;              /* v->data is still valid */
        printf("grow: cap %zu -> %zu\n", v->cap, new_cap);
        v->data = tmp;
        v->cap = new_cap;
    }
    v->data[v->len++] = value;
    return 0;
}

static void vec_free(struct IntVec *v)
{
    free(v->data);
    v->data = NULL;
    v->len = 0;
    v->cap = 0;
}

/* returns a new heap copy of s; the caller must free it */
static char *dup_string(const char *s)
{
    size_t n = strlen(s) + 1;       /* + 1 for the terminator */
    char *p = malloc(n);
    if (p == NULL)
        return NULL;
    memcpy(p, s, n);
    return p;
}

int main(void)
{
    struct IntVec v = {0};

    for (int i = 1; i <= 6; i++) {
        if (vec_push(&v, i * i) != 0) {
            printf("out of memory\n");
            vec_free(&v);
            return 1;
        }
    }

    printf("len=%zu cap=%zu:", v.len, v.cap);
    for (size_t i = 0; i < v.len; i++)
        printf(" %d", v.data[i]);
    printf("\n");

    vec_free(&v);
    printf("after free: data=%s len=%zu\n", v.data ? "set" : "NULL", v.len);

    const char *orig = "nucleo";
    char *copy = dup_string(orig);
    if (copy == NULL)
        return 1;
    copy[0] = 'N';
    printf("copy: %s (original: %s)\n", copy, orig);
    free(copy);
    return 0;
}`,
    explain: "The vector owns one heap block, and `len`/`cap` are the bookkeeping C does not do for you. Doubling the capacity means six pushes cost only three reallocations, so pushes are cheap on average. The temporary `tmp` is what keeps the old buffer safe if `realloc` fails, and `sizeof *v->data` sizes the request from the variable, not a hard-coded type. `vec_free` resets every field, so after it the struct reads as empty instead of holding a dangling pointer; calling it twice is harmless because `free(NULL)` does nothing. `dup_string` allocates `strlen + 1` bytes, and its comment states the ownership transfer: `main` frees `copy`. Writing to `copy[0]` is fine because it is your heap copy; writing to the literal `orig` would be undefined behaviour."
  }
});
