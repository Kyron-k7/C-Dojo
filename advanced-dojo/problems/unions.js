Dojo.problems("unions", [
  { id: "unions-1", title: "Swap the byte order", difficulty: "Easy",
    statement: "Write `swap32(x)` that returns `x` with its **4 bytes in reverse order** (the classic endianness swap, like `__builtin_bswap32` or the ARM `REV` instruction). Do it with a **union view**: put `x` into a `Word32` union and swap the bytes through the `bytes[]` member. No shifts needed.",
    examples: [
      { input: "x = 0x12345678", output: "0x78563412", explain: "bytes 12 34 56 78 become 78 56 34 12" },
      { input: "x = 0x000000FF", output: "0xFF000000" },
      { input: "x = 0xDEADBEEF", output: "0xEFBEADDE" }
    ],
    constraints: ["`x` is any `uint32_t`", "Use the union, not `>>` / `<<`"],
    starter: String.raw`#include <stdio.h>
#include <stdint.h>
#include <inttypes.h>

typedef union {
    uint32_t word;
    uint8_t  bytes[4];
} Word32;

/* Return x with its 4 bytes in reverse order. */
uint32_t swap32(uint32_t x)
{
    /* TODO: store x in a Word32, swap bytes[0]<->bytes[3] and bytes[1]<->bytes[2],
       then read the word back. */
    return x;
}

int main(void)
{
    static const uint32_t in[]  = { 0x12345678u, 0x00000000u, 0xFFFFFFFFu, 0x000000FFu,
                                    0xFF000000u, 0xDEADBEEFu, 0x00010000u, 0x11223344u };
    static const uint32_t out[] = { 0x78563412u, 0x00000000u, 0xFFFFFFFFu, 0xFF000000u,
                                    0x000000FFu, 0xEFBEADDEu, 0x00000100u, 0x44332211u };
    int n = (int)(sizeof in / sizeof in[0]), pass = 0;
    for (int i = 0; i < n; i++) {
        uint32_t got = swap32(in[i]);
        if (got == out[i]) pass++;
        else printf("FAIL swap32(0x%08" PRIX32 "): got 0x%08" PRIX32 ", want 0x%08" PRIX32 "\n",
                    in[i], got, out[i]);
    }
    printf("Passed %d/%d tests\n", pass, n);
    return 0;
}`,
    tests: 8,
    hints: [
      "Declare `Word32 v;` and write `v.word = x;`. Now `v.bytes[0]` .. `v.bytes[3]` are the same 4 bytes, seen one at a time.",
      "Swap two pairs with a temporary: `bytes[0]` with `bytes[3]`, `bytes[1]` with `bytes[2]`. Then return `v.word`.",
      "You never need to know if the machine is little or big endian: reversing the byte array reverses the value either way."
    ],
    solution: String.raw`#include <stdio.h>
#include <stdint.h>
#include <inttypes.h>

typedef union {
    uint32_t word;
    uint8_t  bytes[4];
} Word32;

/* Return x with its 4 bytes in reverse order. */
uint32_t swap32(uint32_t x)
{
    Word32 v;
    v.word = x;

    uint8_t t = v.bytes[0];
    v.bytes[0] = v.bytes[3];
    v.bytes[3] = t;

    t = v.bytes[1];
    v.bytes[1] = v.bytes[2];
    v.bytes[2] = t;

    return v.word;   /* type punning: read back the bytes as a word */
}

int main(void)
{
    static const uint32_t in[]  = { 0x12345678u, 0x00000000u, 0xFFFFFFFFu, 0x000000FFu,
                                    0xFF000000u, 0xDEADBEEFu, 0x00010000u, 0x11223344u };
    static const uint32_t out[] = { 0x78563412u, 0x00000000u, 0xFFFFFFFFu, 0xFF000000u,
                                    0x000000FFu, 0xEFBEADDEu, 0x00000100u, 0x44332211u };
    int n = (int)(sizeof in / sizeof in[0]), pass = 0;
    for (int i = 0; i < n; i++) {
        uint32_t got = swap32(in[i]);
        if (got == out[i]) pass++;
        else printf("FAIL swap32(0x%08" PRIX32 "): got 0x%08" PRIX32 ", want 0x%08" PRIX32 "\n",
                    in[i], got, out[i]);
    }
    printf("Passed %d/%d tests\n", pass, n);
    return 0;
}`,
    complexity: "O(1) time, O(1) space",
    explain: "The union lays a `uint8_t[4]` over the same 4 bytes as the `uint32_t`, so writing `word` and then touching `bytes[]` is a byte-level view of the number. C allows reading a different member than the one last written (type punning through a union). Reversing the array reverses the value on any machine: on little-endian `bytes[0]` is the low byte, on big-endian it is the high byte, but either way the first and last bytes trade places. A seasoned reader notices the palindromic tests (`0`, `0xFFFFFFFF`) pass even with the wrong stub, so they never trust a test set made only of symmetric values. On the STM32 you meet this when a sensor or a network packet sends big-endian data to a little-endian Cortex-M4; in production code you would use `__REV()` from CMSIS, which compiles to one instruction." },

  { id: "unions-2", title: "Run the command stream", difficulty: "Medium",
    statement: "A robot starts at `(0, 0)`. It receives an array of `Cmd` messages. Each `Cmd` is a **tagged union**: `kind` says which member of `u` is valid. `CMD_MOVE` adds `u.move.dx` and `u.move.dy` to the position. `CMD_JUMP` sets the position to `u.jump.x`, `u.jump.y`. `CMD_SCALE` multiplies both coordinates by `u.factor`. `CMD_RESET` goes back to `(0, 0)` and has no payload. Any other `kind` is corrupt: **ignore it** and do not read `u`. Return the final position as a `Point`.",
    examples: [
      { input: "MOVE(2,3), SCALE(3)", output: "(6, 9)" },
      { input: "MOVE(5,5), RESET, MOVE(1,2)", output: "(1, 2)" },
      { input: "JUMP(4,4), <kind 7>, MOVE(1,0)", output: "(5, 4)", explain: "the unknown message is skipped" }
    ],
    constraints: ["`0 <= n <= 100`", "Coordinates stay within `int` range", "Read only the union member that `kind` selects"],
    starter: String.raw`#include <stdio.h>

typedef enum { CMD_MOVE, CMD_JUMP, CMD_SCALE, CMD_RESET } CmdKind;

typedef struct {
    CmdKind kind;                      /* the tag: which member of u is valid */
    union {
        struct { int dx, dy; } move;   /* CMD_MOVE  */
        struct { int x, y; }   jump;   /* CMD_JUMP  */
        int factor;                    /* CMD_SCALE */
    } u;                               /* CMD_RESET has no payload */
} Cmd;

typedef struct { int x, y; } Point;

Point run(const Cmd *cmds, int n)
{
    /* TODO: loop over cmds, switch on kind, read only the matching member. */
    (void)cmds;
    (void)n;
    Point p = { 0, 0 };
    return p;
}

typedef struct { const Cmd *cmds; int n; Point want; } Case;

int main(void)
{
    static const Cmd t2[] = { { .kind = CMD_MOVE, .u.move = { 2, 3 } },
                              { .kind = CMD_MOVE, .u.move = { -1, 4 } } };
    static const Cmd t3[] = { { .kind = CMD_JUMP, .u.jump = { 10, -5 } },
                              { .kind = CMD_MOVE, .u.move = { 1, 1 } } };
    static const Cmd t4[] = { { .kind = CMD_MOVE, .u.move = { 2, 3 } },
                              { .kind = CMD_SCALE, .u.factor = 3 } };
    static const Cmd t5[] = { { .kind = CMD_MOVE, .u.move = { 5, 5 } },
                              { .kind = CMD_RESET },
                              { .kind = CMD_MOVE, .u.move = { 1, 2 } } };
    static const Cmd t6[] = { { .kind = CMD_JUMP, .u.jump = { 4, 4 } },
                              { .kind = (CmdKind)7, .u.factor = 1000 },
                              { .kind = CMD_MOVE, .u.move = { 1, 0 } } };
    static const Cmd t7[] = { { .kind = CMD_MOVE, .u.move = { 1, -2 } },
                              { .kind = CMD_SCALE, .u.factor = -2 },
                              { .kind = CMD_MOVE, .u.move = { 1, 1 } } };
    static const Cmd t8[] = { { .kind = CMD_SCALE, .u.factor = 5 },
                              { .kind = CMD_JUMP, .u.jump = { -3, 7 } },
                              { .kind = CMD_SCALE, .u.factor = 2 },
                              { .kind = CMD_RESET },
                              { .kind = CMD_JUMP, .u.jump = { 9, 9 } } };
    static const Cmd t9[] = { { .kind = CMD_MOVE, .u.move = { 3, 4 } },
                              { .kind = CMD_SCALE, .u.factor = 0 } };
    const Case cases[] = {
        { NULL, 0, { 0, 0 } },
        { t2, 2, { 1, 7 } },
        { t3, 2, { 11, -4 } },
        { t4, 2, { 6, 9 } },
        { t5, 3, { 1, 2 } },
        { t6, 3, { 5, 4 } },
        { t7, 3, { -1, 5 } },
        { t8, 5, { 9, 9 } },
        { t9, 2, { 0, 0 } },
    };
    int n = (int)(sizeof cases / sizeof cases[0]), pass = 0;
    for (int i = 0; i < n; i++) {
        Point got = run(cases[i].cmds, cases[i].n);
        if (got.x == cases[i].want.x && got.y == cases[i].want.y) pass++;
        else printf("FAIL case %d: got (%d, %d), want (%d, %d)\n", i + 1,
                    got.x, got.y, cases[i].want.x, cases[i].want.y);
    }
    printf("Passed %d/%d tests\n", pass, n);
    return 0;
}`,
    tests: 9,
    hints: [
      "Keep a `Point p = {0, 0};` and walk the array with a `for` loop over `i < n`. Note that `n == 0` with `cmds == NULL` must not touch `cmds`.",
      "Inside the loop, `switch (cmds[i].kind)`. Each `case` reads exactly one member: `u.move`, `u.jump` or `u.factor`.",
      "Add a `default: break;` so a corrupt tag is skipped. Reading `u.factor` for an unknown tag is exactly the bug the tag exists to prevent."
    ],
    solution: String.raw`#include <stdio.h>

typedef enum { CMD_MOVE, CMD_JUMP, CMD_SCALE, CMD_RESET } CmdKind;

typedef struct {
    CmdKind kind;                      /* the tag: which member of u is valid */
    union {
        struct { int dx, dy; } move;   /* CMD_MOVE  */
        struct { int x, y; }   jump;   /* CMD_JUMP  */
        int factor;                    /* CMD_SCALE */
    } u;                               /* CMD_RESET has no payload */
} Cmd;

typedef struct { int x, y; } Point;

Point run(const Cmd *cmds, int n)
{
    Point p = { 0, 0 };
    for (int i = 0; i < n; i++) {
        const Cmd *c = &cmds[i];
        switch (c->kind) {
        case CMD_MOVE:
            p.x += c->u.move.dx;
            p.y += c->u.move.dy;
            break;
        case CMD_JUMP:
            p.x = c->u.jump.x;
            p.y = c->u.jump.y;
            break;
        case CMD_SCALE:
            p.x *= c->u.factor;
            p.y *= c->u.factor;
            break;
        case CMD_RESET:
            p.x = 0;
            p.y = 0;
            break;
        default:
            break;                     /* corrupt tag: ignore, never read u */
        }
    }
    return p;
}

typedef struct { const Cmd *cmds; int n; Point want; } Case;

int main(void)
{
    static const Cmd t2[] = { { .kind = CMD_MOVE, .u.move = { 2, 3 } },
                              { .kind = CMD_MOVE, .u.move = { -1, 4 } } };
    static const Cmd t3[] = { { .kind = CMD_JUMP, .u.jump = { 10, -5 } },
                              { .kind = CMD_MOVE, .u.move = { 1, 1 } } };
    static const Cmd t4[] = { { .kind = CMD_MOVE, .u.move = { 2, 3 } },
                              { .kind = CMD_SCALE, .u.factor = 3 } };
    static const Cmd t5[] = { { .kind = CMD_MOVE, .u.move = { 5, 5 } },
                              { .kind = CMD_RESET },
                              { .kind = CMD_MOVE, .u.move = { 1, 2 } } };
    static const Cmd t6[] = { { .kind = CMD_JUMP, .u.jump = { 4, 4 } },
                              { .kind = (CmdKind)7, .u.factor = 1000 },
                              { .kind = CMD_MOVE, .u.move = { 1, 0 } } };
    static const Cmd t7[] = { { .kind = CMD_MOVE, .u.move = { 1, -2 } },
                              { .kind = CMD_SCALE, .u.factor = -2 },
                              { .kind = CMD_MOVE, .u.move = { 1, 1 } } };
    static const Cmd t8[] = { { .kind = CMD_SCALE, .u.factor = 5 },
                              { .kind = CMD_JUMP, .u.jump = { -3, 7 } },
                              { .kind = CMD_SCALE, .u.factor = 2 },
                              { .kind = CMD_RESET },
                              { .kind = CMD_JUMP, .u.jump = { 9, 9 } } };
    static const Cmd t9[] = { { .kind = CMD_MOVE, .u.move = { 3, 4 } },
                              { .kind = CMD_SCALE, .u.factor = 0 } };
    const Case cases[] = {
        { NULL, 0, { 0, 0 } },
        { t2, 2, { 1, 7 } },
        { t3, 2, { 11, -4 } },
        { t4, 2, { 6, 9 } },
        { t5, 3, { 1, 2 } },
        { t6, 3, { 5, 4 } },
        { t7, 3, { -1, 5 } },
        { t8, 5, { 9, 9 } },
        { t9, 2, { 0, 0 } },
    };
    int n = (int)(sizeof cases / sizeof cases[0]), pass = 0;
    for (int i = 0; i < n; i++) {
        Point got = run(cases[i].cmds, cases[i].n);
        if (got.x == cases[i].want.x && got.y == cases[i].want.y) pass++;
        else printf("FAIL case %d: got (%d, %d), want (%d, %d)\n", i + 1,
                    got.x, got.y, cases[i].want.x, cases[i].want.y);
    }
    printf("Passed %d/%d tests\n", pass, n);
    return 0;
}`,
    complexity: "O(n) time, O(1) space",
    explain: "This is a simulation problem where the data structure is the point: a tagged union stores several message shapes in the space of the largest one, and the tag says which shape is live. The whole algorithm is one `switch` on the tag, and each `case` reads only its own member. A seasoned programmer checks three things at a glance: every enum value has a `case`, there is a `default` for corrupt tags (data from a wire or a file can hold any number), and no case falls through by accident (each ends in `break`). Note also the `n == 0`, `cmds == NULL` test: a loop guarded by `i < n` never dereferences the pointer, so that is safe. On the STM32 this is exactly how you decode UART or CAN frames: a type byte, then a union of payloads, decoded with one switch." },

  { id: "unions-3", title: "Floor of log2 from the float bits", difficulty: "Hard",
    statement: "Given a **positive, finite** `float x`, return `floor(log2(x))` without calling any math function. Read the IEEE-754 bits through a union `{ float f; uint32_t u; }`. A `float` is 1 sign bit, 8 exponent bits (bits 30..23) and 23 mantissa bits (bits 22..0). For a **normal** number (exponent field `e` from 1 to 254) the value is `1.m * 2^(e - 127)`. For a **subnormal** number (`e == 0`) the value is `m * 2^-149`, so you must look at the highest set bit of the mantissa.",
    examples: [
      { input: "x = 8.0", output: "3" },
      { input: "x = 0.75", output: "-1", explain: "0.75 = 1.5 * 2^-1" },
      { input: "x = FLT_TRUE_MIN", output: "-149", explain: "the smallest subnormal: mantissa bits 0..01, value 2^-149" }
    ],
    constraints: ["`x > 0` and finite", "No `<math.h>`, no `frexpf`, no `ilogbf`", "Assume `float` is IEEE-754 binary32 (true on gcc and on the Cortex-M4F)"],
    starter: String.raw`#include <stdio.h>
#include <stdint.h>
#include <float.h>

typedef union {
    float    f;
    uint32_t u;
} FloatBits;

/* x > 0 and finite. Return floor(log2(x)). */
int floor_log2(float x)
{
    /* TODO: put x in a FloatBits, pull out the exponent field (bits 30..23).
       Normal: answer is e - 127. Subnormal (e == 0): use the mantissa's top bit. */
    (void)x;
    return 0;
}

int main(void)
{
    static const float in[] = { 1.0f, 2.0f, 0.75f, 1.5f, 1000.0f, 1024.0f, 0.1f,
                                FLT_MAX, FLT_MIN, FLT_TRUE_MIN, 3e-39f };
    static const int out[]  = { 0, 1, -1, 0, 9, 10, -4, 127, -126, -149, -128 };
    int n = (int)(sizeof in / sizeof in[0]), pass = 0;
    for (int i = 0; i < n; i++) {
        int got = floor_log2(in[i]);
        if (got == out[i]) pass++;
        else printf("FAIL floor_log2(%g): got %d, want %d\n", (double)in[i], got, out[i]);
    }
    printf("Passed %d/%d tests\n", pass, n);
    return 0;
}`,
    tests: 11,
    hints: [
      "`FloatBits v; v.f = x;` then `int e = (int)((v.u >> 23) & 0xFFu);` is the biased exponent. For normal numbers the mantissa is in [1, 2), so it never changes the floor: the answer is just `e - 127`.",
      "If `e == 0` the number is subnormal: value = `m * 2^-149` where `m = v.u & 0x7FFFFFu`. Then `floor(log2(x))` = (index of the highest set bit of `m`) - 149.",
      "Find the highest set bit with a loop: `int msb = 0; while (m >>= 1) msb++;`. `m` is never 0 because `x > 0`."
    ],
    solution: String.raw`#include <stdio.h>
#include <stdint.h>
#include <float.h>

typedef union {
    float    f;
    uint32_t u;
} FloatBits;

/* x > 0 and finite. Return floor(log2(x)). */
int floor_log2(float x)
{
    FloatBits v;
    v.f = x;

    int e = (int)((v.u >> 23) & 0xFFu);     /* biased exponent field */
    if (e != 0)
        return e - 127;                      /* normal: 1.m * 2^(e-127) */

    uint32_t m = v.u & 0x7FFFFFu;            /* subnormal: m * 2^-149 */
    int msb = 0;
    while (m >>= 1)
        msb++;
    return msb - 149;
}

int main(void)
{
    static const float in[] = { 1.0f, 2.0f, 0.75f, 1.5f, 1000.0f, 1024.0f, 0.1f,
                                FLT_MAX, FLT_MIN, FLT_TRUE_MIN, 3e-39f };
    static const int out[]  = { 0, 1, -1, 0, 9, 10, -4, 127, -126, -149, -128 };
    int n = (int)(sizeof in / sizeof in[0]), pass = 0;
    for (int i = 0; i < n; i++) {
        int got = floor_log2(in[i]);
        if (got == out[i]) pass++;
        else printf("FAIL floor_log2(%g): got %d, want %d\n", (double)in[i], got, out[i]);
    }
    printf("Passed %d/%d tests\n", pass, n);
    return 0;
}`,
    complexity: "O(1) time (at most 23 loop steps for subnormals), O(1) space",
    explain: "A float already stores its base-2 exponent; the union lets you read it as an integer instead of computing a logarithm. For normal numbers the mantissa is `1.m`, which lies in [1, 2), so `log2(x)` = `(e - 127) + log2(1.m)` and the second part is in [0, 1): the floor is exactly `e - 127`. This also works for values below 1, like `0.75` giving `-1`, which is where a naive `(int)log2(x)` goes wrong, because a cast truncates toward zero instead of flooring. The trap pros notice is the subnormal range (`e == 0`): there is no hidden leading 1, the scale is fixed at `2^-149`, and the answer comes from the mantissa's top bit. Writing the masks as `0xFFu` and `0x7FFFFFu` keeps all the bit work unsigned. A union is the C way to do this; `memcpy` into a `uint32_t` is the other safe way, while casting `(uint32_t *)&x` breaks the strict aliasing rule. On the Cortex-M4F this trick gives a fast integer log for things like auto-ranging an ADC gain or picking a lookup-table segment." }
]);
