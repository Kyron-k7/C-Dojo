Dojo.section({
  id: "unions", order: 9, track: "advanced",
  title: "Unions",
  blurb: "Several members sharing the same bytes: how big a union is, what you get when you read a different member than you wrote, byte order, and the tagged-union pattern.",
  quiz: [
    { kind: "predict",
      q: "What does this print on a typical 64-bit PC?",
      code: String.raw`#include <stdio.h>
union u {
    char c;
    int i;
    double d;
};
int main(void) {
    printf("%zu\n", sizeof(union u));
}`,
      opts: ["`13`", "`1`", "`8`", "`16`"],
      a: 2,
      why: "All members start at offset 0 and overlap. The union is as big as its largest member, `double` (8 bytes), rounded up to the strictest alignment (also 8). `13` is what you would get by adding them up, which is the struct way of thinking (and a struct would be 16 with padding)." },
    { kind: "predict",
      q: "On a little-endian machine (x86 PC, STM32), what does this print?",
      code: String.raw`#include <stdio.h>
#include <stdint.h>
union word { uint32_t w; uint8_t b[4]; };
int main(void) {
    union word u;
    u.w = 0x11223344;
    printf("%02X %02X\n", u.b[0], u.b[3]);
}`,
      opts: ["`44 11`", "`11 44`", "`33 22`", "Undefined behaviour: you must read the member you wrote"],
      a: 0,
      why: "Little-endian stores the least significant byte at the lowest address. So `b[0]` is `0x44` and `b[3]` is `0x11`. Reading a different member than the last one written is allowed in C: you see the same bytes through the other type." },
    { kind: "bug",
      q: "Find the bug in this tagged-union helper.",
      code: String.raw`enum kind { K_INT, K_FLOAT };
struct value {
    enum kind kind;
    union { int i; float f; } as;
};
struct value make_float(float x) {
    struct value v;
    v.kind = K_FLOAT;
    v.as.i = x;
    return v;
}`,
      opts: ["A struct cannot contain a union", "Returning a struct by value is not allowed", "The union needs a `double` to hold a float", "The tag says `K_FLOAT` but the code writes `as.i`; whoever reads `as.f` gets garbage"],
      a: 3,
      why: "`v.as.i = x` converts the float to an int (2.5 becomes 2) and stores it in integer format. Code that trusts the tag reads `v.as.f`, which reinterprets those integer bits as a float: a tiny meaningless number. The tag and the member written must always match." },
    { kind: "read",
      q: "What does `sign_of(x)` return?",
      code: String.raw`#include <stdint.h>
int sign_of(float x) {
    union { float f; uint32_t u; } v = { .f = x };
    return (int)(v.u >> 31);
}`,
      opts: ["`x` rounded to an int", "The sign bit of the float: 1 for negative values (and -0.0f), else 0", "31 if `x` is negative", "Nothing useful: this is undefined behaviour in C"],
      a: 1,
      why: "The union lets you look at the 32 bits of the IEEE-754 float as an integer. Bit 31 is the sign bit. Shifting right by 31 leaves just that bit. Unlike `x < 0`, it also reports 1 for `-0.0f`." },
    { kind: "concept",
      q: "`union { float f; int i; } u;` (both 4 bytes). You write `u.f = 1.0f;` and then read `u.i`. In C11, what do you get?",
      opts: ["Undefined behaviour", "The value `1`", "The bytes of `1.0f` read as an int: `1065353216` (0x3F800000)", "`0`, because writing one member clears the others"],
      a: 2,
      why: "C explicitly allows this (C11 6.5.2.3, footnote 95): the bytes are reinterpreted as the new type. No conversion happens, so you get the raw bit pattern of 1.0f, not 1. (C++ is stricter; this section is about C.)" },
    { kind: "eye",
      q: "This union is laid over a 32-bit hardware register. What does a seasoned embedded programmer point out?",
      code: String.raw`union ctrl {
    uint32_t raw;
    struct {
        uint32_t enable : 1;
        uint32_t mode   : 2;
        uint32_t        : 29;
    } bits;
};`,
      opts: ["Bit-fields are not allowed inside a union", "`raw` must be the last member", "It wastes 29 bits of RAM", "Bit-field order and packing are implementation-defined, so `enable` is not guaranteed to be bit 0"],
      a: 3,
      why: "The C standard leaves bit-field layout (which end is first, how they pack, even `uint32_t` as a bit-field type) to the compiler. gcc on ARM happens to start at bit 0, but code that depends on it is not portable. ST's CMSIS headers use plain `volatile uint32_t` registers with mask and shift macros for exactly this reason." },
    { kind: "predict",
      q: "What does this print on a typical 64-bit PC?",
      code: String.raw`#include <stdio.h>
union u {
    char s[5];
    int i;
};
int main(void) {
    printf("%zu\n", sizeof(union u));
}`,
      opts: ["`8`", "`5`", "`9`", "`4`"],
      a: 0,
      why: "The largest member is 5 bytes, but the union must be aligned for `int` (4). Its size is rounded up to a multiple of 4 so that an array of these unions keeps every `i` aligned: 8." }
  ],
  lesson: [
    { h: "Why unions exist" },
    { p: "A **struct** stores all its members side by side. A **union** stores all its members **in the same place**. Only one of them holds a meaningful value at a time. Unions exist for three jobs:" },
    { list: [
      "**Saving memory** when a value is one of several types but never more than one at once (a message that is either a temperature or an error code).",
      "**Viewing the same bytes two ways**: a `uint32_t` as four `uint8_t`s for sending over UART, a `float` as its raw bits.",
      "**Variant types**: a tag saying which member is live, plus a union holding it. This is how interpreters, JSON values and message protocols are written in C."
    ] },
    { h: "The mental model: overlapping bytes" },
    { code: String.raw`union word {
    uint32_t w;
    uint8_t  b[4];
};

union word u;
u.w = 0x11223344;`, caption: "Both members start at the same address. Writing one changes what you see in the other." },
    { diagram: String.raw`address:      &u+0    &u+1    &u+2    &u+3
             +-------+-------+-------+-------+
  bytes      |  44   |  33   |  22   |  11   |    (little-endian)
             +-------+-------+-------+-------+
  u.w        |<------ 0x11223344 (one uint32_t) ----->|
  u.b[i]     | b[0]  | b[1]  | b[2]  | b[3]  |

  &u == (void *)&u.w == (void *)&u.b == (void *)&u.b[0]   -> every member at offset 0`, caption: "One block of 4 bytes, two names for it." },
    { p: "Compare with a struct holding the same two members: it would be 8 bytes, with `b` stored after `w`, and writing `w` would not touch `b`. In a union, there is only one set of bytes." },
    { h: "Size and alignment" },
    { p: "The rule: a union is at least as big as its **largest** member, then rounded up to a multiple of its **strictest** member alignment. All members begin at offset 0." },
    { table: [
      ["Declaration", "Largest member", "Alignment", "sizeof (64-bit PC)"],
      ["union { char c; int i; double d; }", "8 (double)", "8", "8"],
      ["union { char s[5]; int i; }", "5 (s)", "4 (int)", "8"],
      ["union { uint32_t w; uint8_t b[4]; }", "4", "4", "4"],
      ["struct { char c; int i; double d; }", "(adds up)", "8", "16"]
    ] },
    { p: "The rounding exists so that arrays work. In an array of `union { char s[5]; int i; }`, element 1 starts at offset `sizeof(union u)`. If that were 5, element 1's `i` would be misaligned. So the size becomes 8. Adding the member sizes (13 in the first quiz) is struct thinking, and wrong for a union." },
    { h: "Reading a different member: type punning" },
    { p: "Writing one member and reading another is called **type punning**. In C it is allowed: the bytes of the last written member are reinterpreted as the type you read (C11 6.5.2.3 and its footnote). Nothing is converted. Write `1.0f` and read the `int` member, and you get `0x3F800000` = 1065353216, the IEEE-754 bit pattern, not 1." },
    { code: String.raw`union fbits { float f; uint32_t u; };

union fbits v = { .f = -2.5f };        /* designated initializer: pick the member */
uint32_t sign = v.u >> 31;             /* 1 */
uint32_t exp  = (v.u >> 23) & 0xFFu;   /* 128: biased exponent */
uint32_t mant = v.u & 0x7FFFFFu;       /* 0x200000: fraction bits */`, caption: "Pulling a float apart. -2.5 = -1.25 x 2^1, so exponent field = 1 + 127 = 128 and fraction .25 = bit 21." },
    { note: "Three caveats. **(1)** If you read a member that is **bigger** than the one you last wrote, the extra bytes are unspecified. **(2)** C++ does not allow union punning the same way; this is a C rule. **(3)** Punning through a pointer cast, like `*(uint32_t *)&f`, is **not** the same thing: it breaks the strict aliasing rule and is undefined behaviour. The union, or `memcpy(&u, &f, 4)`, is the correct way.", kind: "watch" },
    { h: "Byte order: endianness" },
    { p: "A byte view shows you how the machine stores multi-byte numbers. **Little-endian** puts the least significant byte at the lowest address; x86 PCs and the STM32 (Cortex-M, little-endian) both do this. **Big-endian** puts the most significant byte first; network protocols and many sensors use it." },
    { diagram: String.raw`value 0x11223344          b[0]  b[1]  b[2]  b[3]
little-endian (PC, STM32)  44    33    22    11
big-endian (network order) 11    22    33    44`, caption: "Same number, different byte order in memory." },
    { p: "So a union byte view is **not portable** across byte orders. Code that must produce a fixed wire format (for example big-endian for a sensor) is safer with shifts: `buf[0] = (uint8_t)(w >> 24);` works the same on every machine. The union is fine when both sides are your own little-endian MCUs, and it is the fastest way to inspect what is really in memory." },
    { h: "The tagged union: the pro pattern" },
    { p: "A union does not remember which member is live. So pros pair it with a **tag**: an enum that says which member was written last. Every write sets the tag and the matching member together. Every read switches on the tag." },
    { code: String.raw`enum kind { K_INT, K_FLOAT, K_TEXT };

struct value {
    enum kind kind;          /* the tag: which member is live */
    union {
        int i;
        float f;
        const char *s;
    } as;                    /* read as v.as.i, v.as.f, v.as.s */
};

void print_value(const struct value *v)
{
    switch (v->kind) {
    case K_INT:   printf("int %d\n", v->as.i);          break;
    case K_FLOAT: printf("float %.2f\n", v->as.f);      break;
    case K_TEXT:  printf("text \"%s\"\n", v->as.s);     break;
    }
}`, caption: "The name `as` makes reads self-documenting: `v.as.f` reads \"v as float\". sizeof is 16 on a 64-bit PC: 4 for the tag, 4 padding, 8 for the union." },
    { list: [
      "Build values with small constructor functions (`make_int`, `make_float`) so the tag and member can never disagree. The quiz bug, `kind = K_FLOAT` with `as.i = x`, is exactly what a hand-written assignment gets wrong.",
      "Use `switch` with no `default` on the tag enum: gcc's `-Wall` then warns if you add a new kind and forget a case.",
      "C11 also allows an **anonymous** union inside a struct (`union { int i; float f; };` with no member name). Then you write `v.i` directly. Handy, but the named `as` makes the union visible when reading code."
    ] },
    { note: "Initialising: `union word u = {0};` and `= { 5 }` set the **first** member only. To start with another member, use a designated initializer: `= { .f = 1.0f }`. An uninitialised local union holds garbage in every member.", kind: "watch" },
    { h: "Bit-field overlays: know the limits" },
    { p: "You will see unions that overlay a `uint32_t raw` with a struct of bit-fields, so you can write `reg.bits.enable = 1` or `reg.raw = 0`. It reads nicely, but the standard leaves bit-field layout to the compiler: which end bit 0 is, how fields pack, whether `uint32_t` is even a permitted bit-field type. One vendor's compiler may agree with the hardware, another may not. And a read-modify-write of one bit-field touches the whole register, which matters for registers with write-1-to-clear bits." },
    { note: "Unions are everyday tools on the STM32. **Byte views**: `union { float f; uint8_t b[4]; }` to send a float over UART or CAN, or to pack a struct into a byte buffer for flash. Both MCU and PC are little-endian, so the bytes line up, but document the byte order of the wire format. **Message variants**: a CAN or UART protocol where a header byte says which payload struct follows is a tagged union. **Registers**: ST's CMSIS header (`stm32f446xx.h`) does **not** use bit-field unions; it uses `volatile uint32_t` fields in a struct plus mask macros, like `GPIOA->ODR |= GPIO_ODR_OD5;`. Follow that style: masks and shifts give you a layout the standard guarantees.", kind: "embedded" },
    { note: "A seasoned programmer seeing a union asks one question first: **how does the code know which member is live?** If there is no tag nearby and it is not a deliberate byte view, that is a bug waiting to happen. For a byte view they immediately think \"which endianness?\". For a bit-field overlay on a register they think \"compiler-defined layout\". And `*(uint32_t *)&f` makes them reach for a union or `memcpy`.", kind: "eye" },
    { note: "All union members share offset 0 and the same bytes. Size = largest member, rounded up to the strictest alignment. Writing one member and reading another is allowed in C and reinterprets the bytes without conversion. Byte views depend on endianness: PC and STM32 are little-endian, low byte first. Pair a union with an enum tag and keep them in sync through constructor functions. Bit-field layout is implementation-defined; for registers, prefer masks and shifts.", kind: "remember" }
  ],
  task: {
    title: "Build a byte inspector and a tagged value",
    goal: "Use unions for both of their real jobs. First, view a `uint32_t` and a `float` as raw bytes and bits: detect endianness at runtime and pull a float apart into sign, exponent and mantissa. Second, build a tagged union that can hold an int, a float or a string, with constructors that keep tag and member in sync and a printer that switches on the tag.",
    steps: [
      "Declare `union word32 { uint32_t w; uint8_t b[4]; }`, set `w = 0x11223344`, print the four bytes from `b[0]` to `b[3]`.",
      "Detect endianness: store `1` in `w` and check whether `b[0] == 1`.",
      "Declare `union fbits { float f; uint32_t u; }`. Print the bits of `1.0f`, then split `-2.5f` into sign (bit 31), exponent (bits 30..23) and mantissa (bits 22..0).",
      "Write `make_int`, `make_float`, `make_text`, each returning a `struct value` with the tag and the matching member set.",
      "Write `print_value` with a `switch` on the tag, print an array of three values, and print `sizeof(struct value)`."
    ],
    starter: String.raw`#include <stdio.h>
#include <stdint.h>
#include <inttypes.h>

union word32 {
    uint32_t w;
    uint8_t b[4];
};

union fbits {
    float f;
    uint32_t u;
};

enum kind { K_INT, K_FLOAT, K_TEXT };

struct value {
    enum kind kind;
    union {
        int i;
        float f;
        const char *s;
    } as;
};

struct value make_int(int i)
{
    struct value v = { .kind = K_INT, .as.i = i };
    return v;
}

struct value make_float(float f)
{
    /* TODO: set kind = K_FLOAT and .as.f */
    struct value v = { .kind = K_INT, .as.i = 0 };
    (void)f;
    return v;
}

struct value make_text(const char *s)
{
    /* TODO */
    struct value v = { .kind = K_INT, .as.i = 0 };
    (void)s;
    return v;
}

void print_value(const struct value *v)
{
    /* TODO: switch on v->kind; float with %.2f; text in double quotes */
    printf("  int %d\n", v->as.i);
}

int main(void)
{
    union word32 x = { .w = 0x11223344 };
    printf("0x%08" PRIX32 " bytes:", x.w);
    /* TODO: print x.b[0] .. x.b[3] with " %02X" */
    printf("\n");

    /* TODO: endianness check with a union word32 holding 1 */
    printf("little-endian: %s\n", "?");

    union fbits fb = { .f = 1.0f };
    printf("1.0f bits: 0x%08" PRIX32 "\n", fb.u);

    fb.f = -2.5f;
    /* TODO: replace the zeros with sign, exponent, mantissa from fb.u */
    uint32_t sign = 0, exp = 0, mant = 0;
    printf("-2.5f: sign=%" PRIu32 " exp=%" PRIu32 " mant=0x%06" PRIX32 "\n",
           sign, exp, mant);

    struct value vals[3];
    vals[0] = make_int(42);
    vals[1] = make_float(3.5f);
    vals[2] = make_text("hi");
    printf("values:\n");
    for (int i = 0; i < 3; i++)
        print_value(&vals[i]);
    printf("sizeof(struct value) = %zu\n", sizeof(struct value));
    return 0;
}`,
    expected: String.raw`0x11223344 bytes: 44 33 22 11
little-endian: yes
1.0f bits: 0x3F800000
-2.5f: sign=1 exp=128 mant=0x200000
values:
  int 42
  float 3.50
  text "hi"
sizeof(struct value) = 16`,
    hints: [
      "Bytes: `for (int i = 0; i < 4; i++) printf(\" %02X\", x.b[i]);`. Endianness: `union word32 one = { .w = 1 };` then `one.b[0] == 1 ? \"yes\" : \"no\"`.",
      "Float fields: `sign = fb.u >> 31; exp = (fb.u >> 23) & 0xFFu; mant = fb.u & 0x7FFFFFu;`. Shift the field down to bit 0, then mask off the bits above it.",
      "Constructors with designated initializers: `struct value v = { .kind = K_FLOAT, .as.f = f };`. In `print_value`, a `case K_TEXT:` prints `\"  text \\\"%s\\\"\\n\"`."
    ],
    solution: String.raw`#include <stdio.h>
#include <stdint.h>
#include <inttypes.h>

union word32 {
    uint32_t w;
    uint8_t b[4];
};

union fbits {
    float f;
    uint32_t u;
};

enum kind { K_INT, K_FLOAT, K_TEXT };

struct value {
    enum kind kind;
    union {
        int i;
        float f;
        const char *s;
    } as;
};

struct value make_int(int i)
{
    struct value v = { .kind = K_INT, .as.i = i };
    return v;
}

struct value make_float(float f)
{
    struct value v = { .kind = K_FLOAT, .as.f = f };
    return v;
}

struct value make_text(const char *s)
{
    struct value v = { .kind = K_TEXT, .as.s = s };
    return v;
}

void print_value(const struct value *v)
{
    switch (v->kind) {
    case K_INT:
        printf("  int %d\n", v->as.i);
        break;
    case K_FLOAT:
        printf("  float %.2f\n", (double)v->as.f);
        break;
    case K_TEXT:
        printf("  text \"%s\"\n", v->as.s);
        break;
    }
}

int main(void)
{
    union word32 x = { .w = 0x11223344 };
    printf("0x%08" PRIX32 " bytes:", x.w);
    for (int i = 0; i < 4; i++)
        printf(" %02X", x.b[i]);
    printf("\n");

    union word32 one = { .w = 1 };
    printf("little-endian: %s\n", one.b[0] == 1 ? "yes" : "no");

    union fbits fb = { .f = 1.0f };
    printf("1.0f bits: 0x%08" PRIX32 "\n", fb.u);

    fb.f = -2.5f;
    uint32_t sign = fb.u >> 31;
    uint32_t exp = (fb.u >> 23) & 0xFFu;
    uint32_t mant = fb.u & 0x7FFFFFu;
    printf("-2.5f: sign=%" PRIu32 " exp=%" PRIu32 " mant=0x%06" PRIX32 "\n",
           sign, exp, mant);

    struct value vals[3];
    vals[0] = make_int(42);
    vals[1] = make_float(3.5f);
    vals[2] = make_text("hi");
    printf("values:\n");
    for (int i = 0; i < 3; i++)
        print_value(&vals[i]);
    printf("sizeof(struct value) = %zu\n", sizeof(struct value));
    return 0;
}`,
    explain: "The byte line shows `44 33 22 11` because the PC is little-endian: the low byte sits at the lowest address, which is `b[0]`. The endianness test uses the same idea with the value 1. Reading `fb.u` after writing `fb.f` is legal type punning in C and gives the raw IEEE-754 bits with no conversion: `0x3F800000` for 1.0f. For -2.5f (= -1.25 x 2^1) the sign is 1, the stored exponent is 1 + 127 = 128, and the fraction .25 is bit 21, `0x200000`. Each field is read with the shift-then-mask pattern you will use on every STM32 register. The tagged union is only safe because the constructors set the tag and the member together; `print_value` trusts the tag. The `(double)` cast on the float is optional (varargs promote float to double anyway) but makes the promotion visible. `sizeof(struct value)` is 16: a 4-byte enum, 4 bytes of padding, then an 8-byte union aligned for the pointer. On an STM32 it would be 8. No memory is allocated, so there is nothing to free."
  }
});
