Dojo.section({
  id: "structs", order: 2, track: "advanced",
  title: "Structures",
  blurb: "How a struct is laid out in memory, how it is copied, passed and pointed to, and how to read `p->x` code at a glance.",
  quiz: [
    { kind: "predict",
      q: "What does this print on a typical 64-bit PC (4-byte `int`)?",
      code: String.raw`#include <stdio.h>
struct S { char c; int i; char d; };
int main(void) {
    printf("%zu\n", sizeof(struct S));
}`,
      opts: ["`6`", "`9`", "`12`", "`16`"],
      a: 2,
      why: "The `int` must start on a 4-byte boundary, so 3 padding bytes follow `c`. Then `d` sits at offset 8, and 3 more tail-padding bytes round the size up to a multiple of 4: 12." },
    { kind: "predict",
      q: "What does this print?",
      code: String.raw`#include <stdio.h>
struct Point { int x, y; };
int main(void) {
    struct Point a = {1, 2};
    struct Point b = a;
    b.x = 9;
    printf("%d %d\n", a.x, b.x);
}`,
      opts: ["`9 9`", "`1 9`", "`1 1`", "Compile error: structs can't be assigned"],
      a: 1,
      why: "`b = a` copies every byte of `a` into `b`. They are two separate objects, so changing `b.x` leaves `a.x` alone." },
    { kind: "bug",
      q: "What is wrong with this code?",
      code: String.raw`struct Point a = {1, 2}, b = {1, 2};
if (a == b)
    puts("same");`,
      opts: ["Nothing; it prints `same`", "It compares the addresses, so it is always false", "Padding bytes differ, so it prints nothing", "`==` is not defined for structs; it does not compile"],
      a: 3,
      why: "C has no struct comparison operator. Compare member by member (`a.x == b.x && a.y == b.y`). `memcmp` is risky because padding bytes may hold anything." },
    { kind: "read",
      q: "What does the line inside `bump` do?",
      code: String.raw`struct Counter { int count; };
void bump(struct Counter *p) {
    p->count++;
}`,
      opts: ["Increments the `count` member of the struct `p` points to", "Moves `p` to the next struct in memory", "Increments a local copy of `count`", "Increments `p`, then reads `count`"],
      a: 0,
      why: "`p->count` means `(*p).count`: follow the pointer, pick the member. The `++` applies to that member, so the caller's struct changes." },
    { kind: "eye",
      q: "What does a seasoned programmer notice first in this signature?",
      code: String.raw`struct Frame { unsigned char data[256]; int len; };

int checksum(struct Frame f);`,
      opts: ["`checksum` cannot read `f.data` because arrays can't be in structs", "Structs cannot be function parameters", "The whole ~260-byte struct is copied on every call; it should take `const struct Frame *`", "It should return `unsigned char`"],
      a: 2,
      why: "A struct parameter is passed by value: the whole thing is copied onto the stack. For anything bigger than a few words, pass a pointer, and add `const` when the function only reads." },
    { kind: "predict",
      q: "What does this print?",
      code: String.raw`#include <stdio.h>
struct Cfg { int baud; int bits; int parity; };
int main(void) {
    struct Cfg c = { .bits = 8 };
    printf("%d %d %d\n", c.baud, c.bits, c.parity);
}`,
      opts: ["`8 0 0`", "Garbage for `baud` and `parity`", "`0 8 0`", "Compile error"],
      a: 2,
      why: "With a designated initializer, `.bits` gets 8 and every member you did not name is set to zero. Once any initializer is present, nothing is left as garbage." },
    { kind: "concept",
      q: "Why does the member say `struct node *next` and not `Node *next`?",
      code: String.raw`typedef struct node {
    int value;
    struct node *next;
} Node;`,
      opts: ["`Node` is a pointer type", "Style only; both compile", "A struct cannot contain a pointer to its own type", "The name `Node` does not exist yet; the typedef only takes effect after the closing brace"],
      a: 3,
      why: "Inside the braces the compiler has only seen the tag `struct node`. The alias `Node` is declared at the end. A pointer to the struct's own type is fine (its size is known), but a full `struct node` member would not be." }
  ],
  lesson: [
    { h: "Why structs exist" },
    { p: "Real data comes in groups. A sensor reading has a value, a timestamp and a status. A UART config has baud, data bits and parity. Without structs you pass five loose variables around and hope they stay in sync. A **struct** glues related values into one object with one name, one size and one address." },
    { p: "That last part is the key for reading code: a struct is just a block of bytes. Each member lives at a fixed **offset** from the start of the block. Once you see it that way, `.`, `->`, copying, padding and pointers to structs all follow." },
    { code: String.raw`struct Reading {
    int value;          /* offset 0 */
    unsigned int time;  /* offset 4 */
    char status;        /* offset 8 */
};                      /* sizeof = 12 (3 bytes tail padding) */

struct Reading r = { 21, 1000, 'K' };
r.value = 22;           /* write the int at offset 0 of r */`,
      caption: "Declaring a struct type, then an object of that type." },
    { h: "The mental model: a block with named offsets" },
    { p: "Picture the struct as a row of bytes. A member name is a label for \"start of block + offset\". The compiler turns `r.status` into \"address of `r` plus 8, read 1 byte\". There is no lookup at run time; the offsets are fixed at compile time." },
    { diagram: String.raw`struct S { char c; int i; char d; };

offset:  0    1    2    3    4    5    6    7    8    9   10   11
       +----+----+----+----+----+----+----+----+----+----+----+----+
       | c  | pad| pad| pad|        i          | d  | pad| pad| pad|
       +----+----+----+----+----+----+----+----+----+----+----+----+
         ^                   ^                   ^
         &s.c (base)         &s.i = base+4       &s.d = base+8

sizeof(struct S) = 12, not 6`,
      caption: "Padding keeps `i` on a 4-byte boundary, and tail padding keeps the next array element aligned too." },
    { h: "Padding and alignment, precisely" },
    { list: [
      "Each type has an **alignment**: on a typical PC and on the Cortex-M4, `char` is 1, `short` 2, `int` and `float` 4, `double` and pointers 8 (pointers are 4 on the STM32).",
      "A member must start at an offset that is a multiple of its alignment, so the compiler inserts padding before it when needed.",
      "The struct's own alignment is the largest member alignment. Its `sizeof` is rounded up to a multiple of that, so in an array every element is aligned. That is the tail padding.",
      "Members stay in the order you wrote them. The compiler never reorders them. So you control the padding: putting larger members first usually removes most of it.",
      "Use `offsetof(type, member)` from `<stddef.h>` to see the real offset. Never guess it."
    ] },
    { code: String.raw`struct Bad  { char a; int b; char c; };   /* 12 bytes */
struct Good { int b; char a; char c; };   /*  8 bytes */

printf("%zu %zu\n", sizeof(struct Bad), sizeof(struct Good));
printf("%zu\n", offsetof(struct Bad, b));  /* 4 */`,
      caption: "Same members, different order, different size." },
    { note: "Padding bytes have unspecified values. That is why `memcmp(&a, &b, sizeof a)` can say two structs differ even when every member is equal. Compare structs member by member.", kind: "watch" },
    { h: "Dot versus arrow" },
    { p: "Use `.` when you have the struct itself. Use `->` when you have a **pointer** to it. `p->x` is exactly `(*p).x`. The parentheses matter: `*p.x` means `*(p.x)` because `.` binds tighter than `*`, which is why `->` was invented." },
    { table: [
      ["You have", "Write", "Means"],
      ["`struct Point s`", "`s.x`", "member `x` of `s`"],
      ["`struct Point *p`", "`p->x`", "member `x` of the struct `p` points to"],
      ["`struct Point *p`", "`(*p).x`", "same as `p->x`, just noisier"],
      ["`struct Point arr[4]`", "`arr[2].x`", "member `x` of element 2"],
      ["`struct Point *p = arr`", "`(p + 2)->x`", "same as `arr[2].x`; `p + 2` jumps `2 * sizeof(struct Point)` bytes"],
      ["`p->count++`", "", "increments the member, not the pointer"]
    ] },
    { h: "Structs are values: assignment copies" },
    { p: "Unlike arrays, structs behave like `int`. You can assign them, pass them to functions and return them. Each of those **copies every byte**. After `b = a;` you have two independent objects. This is also the one legal way to copy an array by assignment: wrap it in a struct." },
    { p: "What you cannot do is compare with `==` or `!=`. The language simply does not define it, so it is a compile error, not a run-time surprise." },
    { code: String.raw`struct Point a = {1, 2};
struct Point b = a;   /* full copy */
b.x = 9;              /* a.x is still 1 */

struct Point make(int x, int y) {
    struct Point p = { x, y };
    return p;         /* returned by value: fine, no dangling */
}`,
      caption: "Copy semantics. Returning a struct by value is safe, unlike returning a pointer to a local." },
    { h: "Passing structs to functions" },
    { p: "Passing by value copies the whole struct onto the stack. For a two-int point that is cheap. For a frame with a 256-byte buffer it is a waste of time and stack, and on a microcontroller with a few KB of stack it is a real risk. The pro habit:" },
    { list: [
      "Function only reads it: `void print(const struct Frame *f)`.",
      "Function changes it: `void reset(struct Frame *f)`.",
      "Small and conceptually a value (a point, a complex number): pass or return by value is fine."
    ] },
    { note: "Reading a signature: a plain `struct X` parameter means \"copied\". A `const struct X *` means \"read only, not copied\". A non-const `struct X *` means \"this function may change your struct\". You learn the data flow before reading the body.", kind: "eye" },
    { h: "Initialization rules" },
    { list: [
      "`struct Cfg c = { 9600, 8, 0 };` fills members in declaration order. Fragile if someone reorders the struct.",
      "`struct Cfg c = { .baud = 9600, .bits = 8 };` is a **designated initializer** (C99). It names each member. Unnamed members become 0.",
      "`struct Cfg c = {0};` is the classic \"zero everything\" idiom.",
      "`struct Cfg c;` inside a function with no initializer leaves members as garbage. Static and global structs are zeroed anyway.",
      "Once any initializer is present, every member you did not mention is zero. There is no partial garbage."
    ] },
    { h: "typedef and self-referential structs" },
    { p: "`typedef struct node { ... } Node;` gives the type a short alias. The alias only exists after the closing brace, so inside, a linked-list node must refer to itself as `struct node *next`. A pointer to an incomplete type is allowed because every pointer has a known size. A member of type `struct node` itself would be infinite, so that is forbidden." },
    { code: String.raw`typedef struct node {
    int value;
    struct node *next;   /* Node is not declared yet here */
} Node;

Node *head = NULL;`,
      caption: "The standard linked-list node." },
    { note: "Common traps: forgetting padding when computing sizes by hand; using `==` on structs; passing large structs by value; writing `*p.x` when you meant `p->x`; and sending a struct's raw bytes over UART or to a file, then reading them on a machine with different padding or endianness.", kind: "watch" },
    { h: "On the STM32" },
    { note: "CMSIS describes every peripheral as a struct laid over its register block, for example `typedef struct { volatile uint32_t MODER; volatile uint32_t OTYPER; ... volatile uint32_t ODR; ... } GPIO_TypeDef;` and then `#define GPIOA ((GPIO_TypeDef *) 0x40020000UL)`. So `GPIOA->ODR |= 1u << 5;` is just \"base address plus the offset of ODR, read-modify-write\". The member order and the `uint32_t` sizes are chosen so the offsets match the reference manual exactly, with no padding. Reserved gaps are filled with `RESERVED` members. The same idea works for your own config structs: pass them as `const struct uart_cfg *` so nothing large gets copied onto a small stack.", kind: "embedded" },
    { note: "A struct is a block of bytes with members at fixed offsets. `sizeof` includes padding; check with `offsetof`. `.` for objects, `->` for pointers. Assignment, parameters and return values copy the whole struct. No `==`. Unnamed members in an initializer become 0. Pass big structs as `const T *`.", kind: "remember" }
  ],
  task: {
    title: "Build a sensor table",
    goal: "You will model three sensors as an array of structs, print the struct's real size and member offsets, then use pointers to find and change one element. This trains layout (padding and `offsetof`), the difference between `.` and `->`, and the difference between a copy and a pointer to the original.",
    steps: [
      "Look at `struct Sensor` and predict its `sizeof` and the offset of each member before you run anything.",
      "In `main`, print `sizeof(struct Sensor)` and the three offsets with `offsetof`.",
      "Write `sensor_print(const struct Sensor *s)` using `->` only, format `[id] name value=N` with `%-6s` for the name.",
      "Write `find_max`, which returns a pointer to the element with the largest `value`.",
      "Through that pointer add 100 to its value. Then copy the struct into a local `copy`, set `copy.value = 0`, and print both to prove the copy is independent."
    ],
    starter: String.raw`#include <stdio.h>
#include <stddef.h>

struct Sensor {
    char name[8];
    int value;
    unsigned char id;
};

static void sensor_print(const struct Sensor *s)
{
    /* TODO: print "[id] name   value=N" using s->... */
    (void)s;
}

static struct Sensor *find_max(struct Sensor *arr, size_t n)
{
    /* TODO: walk the array and return a pointer to the largest value */
    (void)n;
    return &arr[0];
}

int main(void)
{
    struct Sensor sensors[] = {
        { .name = "temp",  .value = 21,   .id = 1 },
        { .name = "press", .value = 1013, .id = 2 },
        { .name = "hum",   .value = 45,   .id = 3 },
    };
    size_t n = sizeof sensors / sizeof sensors[0];

    /* TODO: print sizeof(struct Sensor) and the offsets of each member */

    for (size_t i = 0; i < n; i++)
        sensor_print(&sensors[i]);

    struct Sensor *m = find_max(sensors, n);
    printf("max: %s\n", m->name);

    /* TODO: bump m->value by 100, make a copy, zero the copy, print both */
    return 0;
}`,
    expected: String.raw`sizeof(struct Sensor) = 16
offsets: name=0 value=8 id=12
[1] temp   value=21
[2] press  value=1013
[3] hum    value=45
max: press
after bump:
[2] press  value=1113
copy=0 original=1113`,
    hints: [
      "`name` takes 8 bytes, `value` needs a 4-byte boundary (offset 8), `id` takes 1 byte at offset 12, and tail padding rounds 13 up to 16.",
      "In `find_max`, keep `struct Sensor *best = &arr[0];` and replace it with `&arr[i]` whenever `arr[i].value > best->value`.",
      "`struct Sensor copy = *m;` copies the whole struct. Changing `copy.value` cannot touch `sensors[1]`; changing `m->value` does."
    ],
    solution: String.raw`#include <stdio.h>
#include <stddef.h>

struct Sensor {
    char name[8];
    int value;
    unsigned char id;
};

static void sensor_print(const struct Sensor *s)
{
    printf("[%u] %-6s value=%d\n", (unsigned)s->id, s->name, s->value);
}

static struct Sensor *find_max(struct Sensor *arr, size_t n)
{
    struct Sensor *best = &arr[0];
    for (size_t i = 1; i < n; i++)
        if (arr[i].value > best->value)
            best = &arr[i];
    return best;
}

int main(void)
{
    struct Sensor sensors[] = {
        { .name = "temp",  .value = 21,   .id = 1 },
        { .name = "press", .value = 1013, .id = 2 },
        { .name = "hum",   .value = 45,   .id = 3 },
    };
    size_t n = sizeof sensors / sizeof sensors[0];

    printf("sizeof(struct Sensor) = %zu\n", sizeof(struct Sensor));
    printf("offsets: name=%zu value=%zu id=%zu\n",
           offsetof(struct Sensor, name),
           offsetof(struct Sensor, value),
           offsetof(struct Sensor, id));

    for (size_t i = 0; i < n; i++)
        sensor_print(&sensors[i]);

    struct Sensor *m = find_max(sensors, n);
    printf("max: %s\n", m->name);

    m->value += 100;            /* changes sensors[1] itself */
    struct Sensor copy = *m;    /* independent copy of all 16 bytes */
    copy.value = 0;

    printf("after bump:\n");
    sensor_print(m);
    printf("copy=%d original=%d\n", copy.value, m->value);
    return 0;
}`,
    explain: "The array holds three 16-byte structs back to back, so `&arr[i]` is the base plus `i * 16`. `find_max` returns a pointer into that array, not a copy, so `m->value += 100` changes `sensors[1]` directly. `struct Sensor copy = *m;` dereferences the pointer and copies the whole struct, which is why zeroing `copy.value` leaves the original at 1113. Notice that `sensor_print` takes `const struct Sensor *`: no copy, and the signature promises it only reads. Notice also the 3 padding bytes after `id`: reordering would not help here because the 8-byte name and the int already pack tightly, and tail padding is needed so the next array element's `value` stays aligned."
  }
});
