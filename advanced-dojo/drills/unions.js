Dojo.drills("unions", {
  intro: "LeetCode never says \"use a union\", but the moves behind them show up constantly: looking at a word one byte at a time, packing two coordinates into one hash key, and storing \"either a number or a list\" in one node. In C those are union jobs, and writing them quickly saves you from clumsy workarounds.",
  map: [
    { concept: "Overlapping bytes: view a `uint32_t` as `uint8_t b[4]`",
      pattern: "Bit manipulation with a byte lookup table",
      problems: ["191. Number of 1 Bits", "461. Hamming Distance", "190. Reverse Bits"],
      move: "Put the word in `union { uint32_t u; uint8_t b[4]; }` and add up `table[w.b[0]] + ... + table[w.b[3]]` from a 256-entry table." },
    { concept: "Two members sharing the same bytes: a struct of two `int32_t` overlaid on a `uint64_t`",
      pattern: "Hash set of grid coordinates",
      problems: ["1496. Path Crossing", "874. Walking Robot Simulation", "149. Max Points on a Line"],
      move: "Write `k.p.x = x; k.p.y = y;` and use `k.key` as one 64-bit hash key for the point (x, y)." },
    { concept: "The tagged union: an enum tag says which member is valid",
      pattern: "Nested or mixed data",
      problems: ["341. Flatten Nested List Iterator", "385. Mini Parser", "150. Evaluate Reverse Polish Notation"],
      move: "`struct { enum kind kind; union { int num; struct { ... } list; } as; }` and always `switch` on `kind` before reading `as`." },
    { concept: "Reading a float's raw bits (sign, exponent, fraction)",
      pattern: "Math with bits",
      problems: ["69. Sqrt(x)", "367. Valid Perfect Square"],
      move: "`union { float f; uint32_t u; }` then `(u >> 23) & 0xFF` is the biased exponent, which gives a good first guess for a square root." }
  ],
  drills: [
    { id: "unions-d1",
      title: "Pack a point into one 64-bit key",
      minutes: 3,
      prompt: "Declare `typedef union { struct { int32_t x, y; } p; uint64_t key; } PairKey;`. Write `uint64_t pair_key(int32_t x, int32_t y)` and `void key_pair(uint64_t key, int32_t *x, int32_t *y)` that go through the union both ways. This is the key you would put in a hash set for LeetCode 1496. Path Crossing or 874. Walking Robot Simulation. In `main`, check that `sizeof(PairKey)` is 8, that (1, 2) and (2, 1) give different keys, that (0, -1) and (-1, 0) differ, and that several points including `INT32_MIN` and `INT32_MAX` round-trip. Print `OK`.",
      solution: String.raw`#include <stdio.h>
#include <stdint.h>

typedef union {
    struct { int32_t x, y; } p;    /* 4 + 4 bytes, no padding */
    uint64_t key;                  /* the same 8 bytes as one number */
} PairKey;

uint64_t pair_key(int32_t x, int32_t y)
{
    PairKey k;
    k.p.x = x;
    k.p.y = y;
    return k.key;
}

void key_pair(uint64_t key, int32_t *x, int32_t *y)
{
    PairKey k;
    k.key = key;
    *x = k.p.x;
    *y = k.p.y;
}

int main(void)
{
    int ok = sizeof(PairKey) == 8
          && pair_key(1, 2) != pair_key(2, 1)
          && pair_key(0, -1) != pair_key(-1, 0);

    int32_t xs[] = { 0, 1, -1, INT32_MIN, INT32_MAX, 12345 };
    int32_t ys[] = { 0, -1, 1, INT32_MAX, INT32_MIN, -678 };
    for (int i = 0; i < 6; i++) {
        int32_t x, y;
        key_pair(pair_key(xs[i], ys[i]), &x, &y);
        if (x != xs[i] || y != ys[i])
            ok = 0;
    }

    if (ok)
        printf("OK\n");
    return ok ? 0 : 1;
}`,
      tip: "This works because two `int32_t` fill exactly 8 bytes with no padding; with a `short` and an `int` the padding bytes would be garbage and equal points could get different keys. The portable alternative is `((uint64_t)(uint32_t)x << 32) | (uint32_t)y`, worth knowing as a second reflex." },
    { id: "unions-d2",
      title: "Byte-table popcount and Hamming distance",
      minutes: 5,
      prompt: "Declare `typedef union { uint32_t u; uint8_t b[4]; } Word;` and a `static uint8_t bits_in[256]`. Write `void build_table(void)` that fills `bits_in[i]` with the number of 1 bits in `i` using `bits_in[i] = bits_in[i >> 1] + (i & 1)`. Write `int popcount32(uint32_t x)` that loads `x` into a `Word` and adds the table entries of its 4 bytes, and `int hamming(uint32_t a, uint32_t b)` (LeetCode 461. Hamming Distance) on top of it. In `main`, check popcount of 0, 11, 0x80000001 and 0xFFFFFFFF, and hamming(1, 4) == 2, hamming(3, 1) == 1. Print `OK`.",
      solution: String.raw`#include <stdio.h>
#include <stdint.h>

typedef union {
    uint32_t u;
    uint8_t  b[4];       /* the same 4 bytes, one at a time */
} Word;

static uint8_t bits_in[256];

void build_table(void)
{
    bits_in[0] = 0;
    for (int i = 1; i < 256; i++)
        bits_in[i] = (uint8_t)(bits_in[i >> 1] + (i & 1));
}

int popcount32(uint32_t x)
{
    Word w;
    w.u = x;
    return bits_in[w.b[0]] + bits_in[w.b[1]] + bits_in[w.b[2]] + bits_in[w.b[3]];
}

int hamming(uint32_t a, uint32_t b)
{
    return popcount32(a ^ b);    /* 1 bits of a ^ b are the differing bits */
}

int main(void)
{
    build_table();
    int ok = popcount32(0) == 0
          && popcount32(11) == 3
          && popcount32(0x80000001u) == 2
          && popcount32(0xFFFFFFFFu) == 32
          && hamming(1, 4) == 2
          && hamming(3, 1) == 1;
    if (ok)
        printf("OK\n");
    return ok ? 0 : 1;
}`,
      tip: "The recurrence `bits[i] = bits[i >> 1] + (i & 1)` is exactly LeetCode 338. Counting Bits, so you get two problems from one line. Byte order does not matter here because you add all four bytes; it would matter if you needed the bytes in a specific order." },
    { id: "unions-d3",
      title: "Flatten a nested list (tagged union)",
      minutes: 9,
      prompt: "Declare a tagged union `Value` with `enum kind { V_INT, V_LIST }` and a member `as` that is either `int num` or `struct { const struct Value *items; int n; } list`. Write `void flatten(const Value *v, int *out, int *len)` that appends every integer in `v` to `out` in left-to-right order, recursing into lists (the core of LeetCode 341. Flatten Nested List Iterator). In `main`, build `[[1,1],2,[1,1]]`, `[1,[4,[6]]]` and `[]` from `static const` arrays with designated initialisers (no malloc), check the flattened outputs `1 1 2 1 1`, `1 4 6` and an empty result, and print `OK`.",
      solution: String.raw`#include <stdio.h>
#include <stddef.h>

enum kind { V_INT, V_LIST };

typedef struct Value {
    enum kind kind;
    union {
        int num;
        struct { const struct Value *items; int n; } list;
    } as;
} Value;

#define VINT(x)        { .kind = V_INT,  .as.num = (x) }
#define VLIST(arr, n)  { .kind = V_LIST, .as.list = { (arr), (n) } }

void flatten(const Value *v, int *out, int *len)
{
    switch (v->kind) {
    case V_INT:
        out[(*len)++] = v->as.num;
        break;
    case V_LIST:
        for (int i = 0; i < v->as.list.n; i++)
            flatten(&v->as.list.items[i], out, len);
        break;
    }
}

static int same(const int *a, int na, const int *b, int nb)
{
    if (na != nb) return 0;
    for (int i = 0; i < na; i++)
        if (a[i] != b[i]) return 0;
    return 1;
}

/* [[1,1],2,[1,1]] */
static const Value ones[]  = { VINT(1), VINT(1) };
static const Value ex1[]   = { VLIST(ones, 2), VINT(2), VLIST(ones, 2) };
/* [1,[4,[6]]] */
static const Value six[]   = { VINT(6) };
static const Value four6[] = { VINT(4), VLIST(six, 1) };
static const Value ex2[]   = { VINT(1), VLIST(four6, 2) };

int main(void)
{
    const Value a = VLIST(ex1, 3);
    const Value b = VLIST(ex2, 2);
    const Value empty = VLIST(NULL, 0);
    int out[16], len;
    int ok = 1;

    const int want1[] = { 1, 1, 2, 1, 1 };
    len = 0; flatten(&a, out, &len);
    ok = ok && same(out, len, want1, 5);

    const int want2[] = { 1, 4, 6 };
    len = 0; flatten(&b, out, &len);
    ok = ok && same(out, len, want2, 3);

    len = 0; flatten(&empty, out, &len);
    ok = ok && len == 0;

    if (ok)
        printf("OK\n");
    return ok ? 0 : 1;
}`,
      tip: "Read `as` only after checking `kind`, and let the `switch` list every enum value so `-Wall` warns if you add a kind and forget it. `out[(*len)++]` is the append idiom: the parentheses matter, since `*len++` would move the pointer instead." }
  ]
});
