Dojo.section({
  id: "bitmasks", order: 12, track: "advanced",
  title: "Bitmasks",
  blurb: "Set, clear, toggle, test and pack bits with `|`, `&`, `^`, `~` and shifts, the way register code does it, without the signed-shift and precedence traps.",
  quiz: [
    { kind: "predict",
      q: "What does this print?",
      code: String.raw`#include <stdio.h>
int main(void) {
    unsigned x = 0x0Fu;
    x |= 1u << 6;
    x &= ~(1u << 0);
    printf("0x%02X\n", x);
}`,
      opts: ["`0x4F`", "`0x40`", "`0x4E`", "`0x0E`"],
      a: 2,
      why: "`0x0F` is `0000 1111`. Setting bit 6 adds `0x40`: `0100 1111` = `0x4F`. Clearing bit 0 removes `0x01`: `0100 1110` = `0x4E`." },

    { kind: "predict",
      q: "What does this print?",
      code: String.raw`#include <stdio.h>
int main(void) {
    unsigned v = 0xABCDu;
    v ^= 0x00F0u;
    printf("%X %X\n", v, (v >> 8) & 0xFu);
}`,
      opts: ["`AB3D B`", "`ABCD B`", "`AB3D A`", "`AB0D B`"],
      a: 0,
      why: "XOR with `0xF0` flips the 4 bits of the second nibble: `C` (1100) becomes `3` (0011), so `v` is `0xAB3D`. Then `(v >> 8) & 0xF` moves the third nibble down and keeps it: `B`." },

    { kind: "concept",
      q: "Assume 32-bit `int`. Why do pros write `1u << 31` and not `1 << 31`?",
      opts: ["`1 << 31` is always zero", "`1u` is faster on ARM", "There is no difference; it is only style", "`1` is a signed `int`, and shifting a 1 into its sign bit is undefined behaviour in C11"],
      a: 3,
      why: "`1` has type `int`. `1 << 31` would need the value 2147483648, which does not fit in a 32-bit signed int, so C11 calls it undefined. `1u` is `unsigned int`, where the result is well defined: `0x80000000`." },

    { kind: "bug",
      q: "`reg` is 0, yet this prints `bit 3 set`. Why?",
      code: String.raw`#include <stdio.h>
int main(void) {
    unsigned reg = 0x00u;
    if (reg & 1u << 3 == 0)
        puts("bit 3 clear");
    else
        puts("bit 3 set");
}`,
      opts: ["`1u << 3` is 3, not 8", "`==` binds tighter than `&`, so it computes `reg & ((1u << 3) == 0)`, which is always 0", "`&` should be `&&`", "`reg` must be a signed type"],
      a: 1,
      why: "Precedence is `<<`, then `==`, then `&`. `(1u << 3) == 0` is 0, and `reg & 0` is 0, so the test is always false. Write `(reg & (1u << 3)) == 0`. gcc's `-Wall` warns about exactly this." },

    { kind: "read",
      q: "What do these two lines do to `m`?",
      code: String.raw`uint32_t m = 0xFFFFFFFFu;
m &= ~(3u << (5 * 2));
m |=  (1u << (5 * 2));`,
      opts: ["Bit 5 is set and bit 10 is cleared", "Bits 11:10 become `10`", "Bits 11:10 become `01`; every other bit is unchanged", "Every bit except bit 10 is cleared"],
      a: 2,
      why: "`3u << 10` is a 2-bit mask over bits 11:10. The first line clears both. The second sets bit 10. The field is now `01` and `m` is `0xFFFFF7FF`. This is the clear-then-set pattern for a multi-bit field." },

    { kind: "eye",
      q: "What does a seasoned programmer see in tests A and B?",
      code: String.raw`#define FLAG_RX  (1u << 0)
#define FLAG_ERR (1u << 3)
#define MASK     (FLAG_RX | FLAG_ERR)

if (status & MASK)           { /* A */ }
if ((status & MASK) == MASK) { /* B */ }`,
      opts: ["A and B are the same test", "A: at least one of the two bits is set. B: both bits are set", "A: both bits are set. B: at least one is set", "B is a precedence bug"],
      a: 1,
      why: "`status & MASK` is non-zero if **any** masked bit is set. Comparing the result with `MASK` is true only if **all** of them are set. With a single-bit mask the two are the same; with several bits they are not." },

    { kind: "predict",
      q: "What does this print?",
      code: String.raw`#include <stdio.h>
int main(void) {
    unsigned x = 0xB4u;   /* 1011 0100 */
    int n = 0;
    while (x) {
        x &= x - 1;
        n++;
    }
    printf("%d\n", n);
}`,
      opts: ["`8`", "`3`", "`5`", "`4`"],
      a: 3,
      why: "`x & (x - 1)` clears the lowest set bit. The loop runs once per set bit, so it counts them. `1011 0100` has four 1s." }
  ],

  lesson: [
    { h: "Why bitmasks exist" },
    { p: "Hardware talks in bits. One 32-bit register can hold 32 on/off switches, or sixteen 2-bit fields, or a mix. You cannot write \"pin 5\" directly; you write a whole word in which bit 5 means pin 5. Bitmasks are how you change **some** bits of a word and leave the rest alone." },
    { p: "They are also everywhere off-chip: status flags, permission bits, packed protocol headers, sets of small options. The toolbox is only six operators, but the idioms built from them are worth knowing by sight." },

    { h: "The mental model: a word is a row of switches" },
    { diagram: String.raw`  bit:  7   6   5   4   3   2   1   0
       +---+---+---+---+---+---+---+---+
  x =  | 0 | 1 | 0 | 0 | 1 | 1 | 1 | 0 |   = 0x4E
       +---+---+---+---+---+---+---+---+
         |___________|   |___________|
          high nibble      low nibble
             = 4              = E

  1u << 5:
       | 0 | 0 | 1 | 0 | 0 | 0 | 0 | 0 |   = 0x20  (a mask for bit 5)`,
      caption: "Bit n has value 2 to the n. Each hex digit is exactly 4 bits, which is why masks are written in hex." },
    { table: [
      ["Hex", "Binary", "Hex", "Binary"],
      ["`0`", "`0000`", "`8`", "`1000`"],
      ["`1`", "`0001`", "`9`", "`1001`"],
      ["`2`", "`0010`", "`A`", "`1010`"],
      ["`3`", "`0011`", "`B`", "`1011`"],
      ["`4`", "`0100`", "`C`", "`1100`"],
      ["`5`", "`0101`", "`D`", "`1101`"],
      ["`6`", "`0110`", "`E`", "`1110`"],
      ["`7`", "`0111`", "`F`", "`1111`"]
    ] },
    { note: "Learn this table cold. Reading `0xA8000000` as `1010 1000 0000 ...` in your head is the single most useful bit skill in embedded work.", kind: "remember" },

    { h: "The operators" },
    { table: [
      ["Operator", "Per bit", "Used for"],
      ["`a | b`", "1 if either is 1", "setting bits"],
      ["`a & b`", "1 if both are 1", "keeping (testing) bits, clearing with `~`"],
      ["`a ^ b`", "1 if they differ", "toggling bits"],
      ["`~a`", "flips every bit", "turning a mask into \"everything except\""],
      ["`a << n`", "moves bits up n places, zeros come in", "building masks, placing fields"],
      ["`a >> n`", "moves bits down n places", "bringing a field down to bit 0"]
    ] },
    { p: "Do not mix up `&` with `&&` or `|` with `||`. The doubled ones are **logical**: they treat the whole value as true or false and give 0 or 1. `0x2 & 0x1` is 0, but `0x2 && 0x1` is 1." },

    { h: "The four core idioms" },
    { code: String.raw`unsigned reg = 0;

reg |=  (1u << n);          /* SET bit n:    OR with the mask           */
reg &= ~(1u << n);          /* CLEAR bit n:  AND with everything-but    */
reg ^=  (1u << n);          /* TOGGLE bit n: XOR flips it               */
if (reg & (1u << n)) { }    /* TEST bit n:   non-zero if set            */
unsigned b = (reg >> n) & 1u;  /* READ bit n as 0 or 1                  */`,
      caption: "Read these at a glance: `|=` sets, `&= ~` clears, `^=` toggles, `&` tests." },
    { p: "Why does each work? OR with 0 leaves a bit unchanged and OR with 1 forces it to 1. AND with 1 leaves a bit unchanged and AND with 0 forces it to 0, so `~mask` has 0 only where you want to clear. XOR with 0 leaves a bit unchanged and XOR with 1 flips it." },
    { note: "`if (reg & (1u << n))` gives a non-zero value like `0x20`, not 1. That is fine in an `if`, but if you store it in a `bool`-like int and compare with 1, it fails. Use `(reg >> n) & 1u` or `!!(reg & mask)` when you need exactly 0 or 1.", kind: "watch" },

    { h: "Use unsigned, and write `1u`" },
    { p: "Always do bit work on **unsigned** types (`unsigned`, `uint32_t`, `uint8_t`). For signed types, shifting into or out of the sign bit and right-shifting negative values are undefined or implementation-defined. Unsigned arithmetic is fully defined." },
    { p: "A plain `1` is a signed `int`. On a 32-bit int, `1 << 31` would produce 2147483648, which does not fit, so it is undefined behaviour in C11. Shifting by 32 or more, or by a negative amount, is undefined for any type. `1u << 31` is well defined: `0x80000000`." },
    { note: "Small unsigned types are promoted to `int` before any operator. `uint8_t b = 0x0F; ~b` is the **int** `0xFFFFFFF0`, not `0xF0`. Assigning back to a `uint8_t` truncates it correctly, but comparing `~b == 0xF0` is false. Cast or mask: `(uint8_t)~b`.", kind: "watch" },

    { h: "Precedence: the classic trap" },
    { p: "The bitwise operators bind **weaker** than comparison. The order, from tight to loose, is: shifts, then relational `< >`, then `== !=`, then `&`, then `^`, then `|`, then `&&`, then `||`." },
    { code: String.raw`if (reg & 1u << 3 == 0)      /* parsed: reg & ((1u << 3) == 0)  -> always 0 */
if ((reg & (1u << 3)) == 0)  /* correct: is bit 3 clear?                   */

x = a & 0xF + 1;             /* parsed: a & (0xF + 1) = a & 0x10           */
x = (a & 0xF) + 1;           /* probably what was meant                    */`,
      caption: "Rule: parenthesise every bitwise sub-expression. It costs nothing." },

    { h: "Multi-bit fields: clear, then set" },
    { p: "Many registers pack small numbers into groups of bits. To write a field you must clear the whole field first, then OR in the new value. To read it, shift it down and mask off the width." },
    { code: String.raw`/* field of WIDTH bits starting at bit POS */
#define FIELD_MASK(pos, width)  (((1u << (width)) - 1u) << (pos))

/* write */
reg = (reg & ~FIELD_MASK(pos, width)) | ((value << pos) & FIELD_MASK(pos, width));

/* read */
value = (reg >> pos) & ((1u << width) - 1u);`,
      caption: "`(1u << width) - 1u` is `width` ones: 2 gives `0b11`, 4 gives `0xF`. (Width 32 would be UB; handle it separately.)" },
    { diagram: String.raw`write value 01 into bits 11:10 (pin 5 of a 2-bit-per-pin register)

 bits:      ... 13 12 | 11 10 |  9  8 ...
 before:    ...  1  1 |  1  0 |  1  1 ...
 mask 3u<<10        0 0 | 1 1 | 0 0
 & ~mask:   ...  1  1 |  0  0 |  1  1 ...   field cleared, rest untouched
 | 1u<<10:  ...  1  1 |  0  1 |  1  1 ...   field = 01`,
      caption: "If you only OR, an old `10` becomes `11`. Clear first." },
    { p: "Read-modify-write like this is three steps: read, change, write. If an interrupt changes the same register between the read and the write, its change is lost. Hardware gives you ways around that, like the BSRR register below." },

    { h: "More idioms worth recognising" },
    { table: [
      ["Idiom", "Meaning"],
      ["`x & (x - 1)`", "x with its lowest set bit cleared"],
      ["`x & -x` (unsigned)", "only the lowest set bit of x"],
      ["`(x & (x - 1)) == 0`", "x is a power of two (or zero)"],
      ["`(x & m) == m`", "all bits of m are set"],
      ["`x & m`", "any bit of m is set"],
      ["`x & ~m`", "x with the bits of m removed"],
      ["`(x >> 4) & 0xFu`", "the second nibble"],
      ["`(a ^ b) & m`", "which bits of m differ between a and b"],
      ["`x & (n - 1)` (n a power of 2)", "`x % n`, for ring-buffer indexes"]
    ] },
    { p: "`while (x) { x &= x - 1; n++; }` counts set bits: each pass removes exactly one 1. gcc also offers `__builtin_popcount`, and Cortex-M has `CLZ` for count-leading-zeros." },

    { h: "Naming masks" },
    { code: String.raw`#define LED_PIN      5u
#define LED_MASK     (1u << LED_PIN)

#define FLAG_RX      (1u << 0)
#define FLAG_TX      (1u << 1)
#define FLAG_ERR     (1u << 3)

status |= FLAG_RX | FLAG_TX;                /* set two flags at once     */
if ((status & (FLAG_RX | FLAG_ERR)) == (FLAG_RX | FLAG_ERR)) { }  /* both */`,
      caption: "Masks are built once, named, and fully parenthesised so they survive any surrounding expression." },

    { note: "On the STM32F446, GPIO registers are bitmask territory. **MODER** has 2 bits per pin (`00` input, `01` output, `10` alternate, `11` analog), so pin 5 lives at bits 11:10: `GPIOA->MODER &= ~(3u << (5 * 2)); GPIOA->MODER |= (1u << (5 * 2));`. GPIOA's reset value `0xA8000000` already has PA13 and PA14 (the debug pins) in alternate mode; clobbering it with `=` instead of a masked write kills your debugger link. **ODR** has one bit per pin, but writing it with `|=` is a read-modify-write that an ISR can interrupt. **BSRR** fixes that: writing `1u << n` sets pin n, writing `1u << (n + 16)` resets it, zeros do nothing, and the write is a single store. So `GPIOA->BSRR = 1u << 5;` turns the LED on and `GPIOA->BSRR = 1u << (5 + 16);` turns it off, with no read at all. CMSIS names like `GPIO_BSRR_BS5` and `GPIO_MODER_MODER5_Msk` are just these masks pre-built.", kind: "embedded" },
    { note: "A seasoned reader checks every mask line for: an unsigned literal (`1u`, `0xFFu`), parentheses around each `&` sub-expression, clear-before-set on multi-bit fields, `|=` vs `=` (does this line wipe other bits?), and whether a read-modify-write could race an interrupt. They read `&= ~` as \"clear\" instantly, and they treat a mask test against `== 1` with suspicion.", kind: "eye" },

    { h: "Common traps" },
    { list: [
      "`1 << 31` on a signed int: undefined. Use `1u << 31`.",
      "Shifting by the full width or more (`x << 32` on a 32-bit value): undefined.",
      "`reg & mask == 0`: precedence. Parenthesise.",
      "Setting a multi-bit field with only `|=`: old bits stay set.",
      "`reg = mask;` when you meant `reg |= mask;`: wipes every other bit.",
      "`&&` / `||` where you meant `&` / `|`.",
      "`~` on a `uint8_t` gives a wide `int` because of promotion.",
      "Comparing a mask test with 1: `(reg & (1u << 5)) == 1` is never true."
    ] },
    { note: "Work on unsigned types and write `1u << n`. Set with `|= mask`, clear with `&= ~mask`, toggle with `^= mask`, test with `& mask`, read one bit with `(x >> n) & 1u`. For a field: clear the whole field, then OR in `(value << pos)`; read with `(x >> pos) & ((1u << width) - 1u)`. `x & m` means any, `(x & m) == m` means all. Parenthesise every bitwise expression. On the STM32, prefer BSRR for pins and masked writes for MODER.", kind: "remember" }
  ],

  task: {
    title: "Simulate a GPIO port with bit helpers",
    goal: "Build the helpers you will use on every register: set, clear, toggle and read a bit, read and write a multi-bit field, apply a BSRR-style set/reset word, and print a value in binary. You run them on plain `uint32_t` variables that stand in for `GPIOA->ODR` and `GPIOA->MODER`, so you can see every bit change on your PC before doing it on the board.",
    steps: [
      "Implement `print_bits(v, width)`: print the low `width` bits, most significant first, with a space after every group of 4 (none at the end).",
      "Implement `set_bit`, `clear_bit`, `toggle_bit` (they take `uint32_t *reg`) and `read_bit` (returns 0 or 1).",
      "Implement `write_field(reg, pos, width, value)` with clear-then-set, and `read_field(reg, pos, width)`.",
      "Implement `apply_bsrr(odr, bsrr)`: the low 16 bits set pins, the high 16 bits reset pins. Apply the resets, then the sets.",
      "Run it and compare every line with the expected output."
    ],
    starter: String.raw`#include <stdio.h>
#include <stdint.h>

/* TODO: print the low 'width' bits, MSB first, a space between groups of 4 */
void print_bits(uint32_t v, unsigned width)
{
    (void)v;
    (void)width;
}

void show(const char *label, uint32_t v, unsigned width)
{
    printf("%-16s", label);
    print_bits(v, width);
    printf("\n");
}

/* TODO: one-bit helpers (use 1u << n) */
void set_bit(uint32_t *reg, unsigned n)    { (void)reg; (void)n; }
void clear_bit(uint32_t *reg, unsigned n)  { (void)reg; (void)n; }
void toggle_bit(uint32_t *reg, unsigned n) { (void)reg; (void)n; }
unsigned read_bit(uint32_t reg, unsigned n) { (void)reg; (void)n; return 0; }

/* TODO: multi-bit field helpers (width < 32) */
void write_field(uint32_t *reg, unsigned pos, unsigned width, uint32_t value)
{
    (void)reg; (void)pos; (void)width; (void)value;
}
uint32_t read_field(uint32_t reg, unsigned pos, unsigned width)
{
    (void)reg; (void)pos; (void)width;
    return 0;
}

/* TODO: low 16 bits of bsrr set pins, high 16 bits reset pins */
void apply_bsrr(uint32_t *odr, uint32_t bsrr)
{
    (void)odr; (void)bsrr;
}

int main(void)
{
    uint32_t odr = 0;
    show("odr start", odr, 16);
    set_bit(&odr, 5);     show("odr set 5", odr, 16);
    set_bit(&odr, 0);     show("odr set 0", odr, 16);
    toggle_bit(&odr, 5);  show("odr toggle 5", odr, 16);
    toggle_bit(&odr, 15); show("odr toggle 15", odr, 16);
    clear_bit(&odr, 0);   show("odr clear 0", odr, 16);
    printf("bit 15 = %u, bit 5 = %u\n", read_bit(odr, 15), read_bit(odr, 5));

    apply_bsrr(&odr, (1u << 3) | (1u << (15 + 16)));   /* set pin 3, reset pin 15 */
    show("odr bsrr", odr, 16);

    uint32_t moder = 0xA8000000u;                       /* GPIOA reset value */
    show("moder reset", moder, 32);
    write_field(&moder, 5 * 2, 2, 1u);                  /* pin 5 -> output  */
    show("moder pin5=01", moder, 32);
    write_field(&moder, 0 * 2, 2, 3u);                  /* pin 0 -> analog  */
    show("moder pin0=11", moder, 32);
    printf("pin15 mode = %u, pin5 mode = %u\n",
           (unsigned)read_field(moder, 15 * 2, 2),
           (unsigned)read_field(moder, 5 * 2, 2));
    return 0;
}`,
    expected: String.raw`odr start       0000 0000 0000 0000
odr set 5       0000 0000 0010 0000
odr set 0       0000 0000 0010 0001
odr toggle 5    0000 0000 0000 0001
odr toggle 15   1000 0000 0000 0001
odr clear 0     1000 0000 0000 0000
bit 15 = 1, bit 5 = 0
odr bsrr        0000 0000 0000 1000
moder reset     1010 1000 0000 0000 0000 0000 0000 0000
moder pin5=01   1010 1000 0000 0000 0000 0100 0000 0000
moder pin0=11   1010 1000 0000 0000 0000 0100 0000 0011
pin15 mode = 2, pin5 mode = 1`,
    hints: [
      "`print_bits`: loop `for (unsigned i = width; i-- > 0; )` so `i` runs from `width - 1` down to 0. Print `(v >> i) & 1u`, and print a space when `i % 4 == 0 && i != 0`.",
      "Build the field mask once: `uint32_t mask = ((1u << width) - 1u) << pos;` then `*reg = (*reg & ~mask) | ((value << pos) & mask);`.",
      "`apply_bsrr`: `uint32_t set = bsrr & 0xFFFFu; uint32_t reset = bsrr >> 16; *odr &= ~reset; *odr |= set;`."
    ],
    solution: String.raw`#include <stdio.h>
#include <stdint.h>

void print_bits(uint32_t v, unsigned width)
{
    for (unsigned i = width; i-- > 0; ) {
        putchar(((v >> i) & 1u) ? '1' : '0');
        if (i % 4 == 0 && i != 0)
            putchar(' ');
    }
}

void show(const char *label, uint32_t v, unsigned width)
{
    printf("%-16s", label);
    print_bits(v, width);
    printf("\n");
}

void set_bit(uint32_t *reg, unsigned n)    { *reg |=  (1u << n); }
void clear_bit(uint32_t *reg, unsigned n)  { *reg &= ~(1u << n); }
void toggle_bit(uint32_t *reg, unsigned n) { *reg ^=  (1u << n); }
unsigned read_bit(uint32_t reg, unsigned n) { return (reg >> n) & 1u; }

void write_field(uint32_t *reg, unsigned pos, unsigned width, uint32_t value)
{
    uint32_t mask = ((1u << width) - 1u) << pos;
    *reg = (*reg & ~mask) | ((value << pos) & mask);
}

uint32_t read_field(uint32_t reg, unsigned pos, unsigned width)
{
    return (reg >> pos) & ((1u << width) - 1u);
}

void apply_bsrr(uint32_t *odr, uint32_t bsrr)
{
    uint32_t set = bsrr & 0xFFFFu;
    uint32_t reset = bsrr >> 16;
    *odr &= ~reset;
    *odr |= set;          /* set wins if both bits are given, like the hardware */
}

int main(void)
{
    uint32_t odr = 0;
    show("odr start", odr, 16);
    set_bit(&odr, 5);     show("odr set 5", odr, 16);
    set_bit(&odr, 0);     show("odr set 0", odr, 16);
    toggle_bit(&odr, 5);  show("odr toggle 5", odr, 16);
    toggle_bit(&odr, 15); show("odr toggle 15", odr, 16);
    clear_bit(&odr, 0);   show("odr clear 0", odr, 16);
    printf("bit 15 = %u, bit 5 = %u\n", read_bit(odr, 15), read_bit(odr, 5));

    apply_bsrr(&odr, (1u << 3) | (1u << (15 + 16)));   /* set pin 3, reset pin 15 */
    show("odr bsrr", odr, 16);

    uint32_t moder = 0xA8000000u;                       /* GPIOA reset value */
    show("moder reset", moder, 32);
    write_field(&moder, 5 * 2, 2, 1u);                  /* pin 5 -> output  */
    show("moder pin5=01", moder, 32);
    write_field(&moder, 0 * 2, 2, 3u);                  /* pin 0 -> analog  */
    show("moder pin0=11", moder, 32);
    printf("pin15 mode = %u, pin5 mode = %u\n",
           (unsigned)read_field(moder, 15 * 2, 2),
           (unsigned)read_field(moder, 5 * 2, 2));
    return 0;
}`,
    explain: "Each one-bit helper is one of the four idioms: `|=` sets, `&= ~` clears, `^=` toggles, and `(reg >> n) & 1u` reads a clean 0 or 1. All masks start from `1u`, so even bit 31 is defined. `write_field` builds a mask of `width` ones at `pos`, clears the whole field, then ORs in the new value; masking the value too stops an oversized value from spilling into neighbouring fields. Note how the MODER writes keep the `10 10 10` at the top (PA15, PA14, PA13 in alternate mode): a masked write never disturbs other pins. `apply_bsrr` mimics the hardware: the low half sets, the high half resets, and zeros do nothing, which is why the real BSRR needs no read-modify-write. `print_bits` uses `i-- > 0` to count down safely with an unsigned index."
  }
});
