Dojo.problems("bitmasks", [
  { id: "bitmasks-1", title: "Pack and unpack RGB565", difficulty: "Easy",
    statement: "Small TFT displays use **RGB565**: one `uint16_t` holds red in bits 15..11 (5 bits), green in bits 10..5 (6 bits) and blue in bits 4..0 (5 bits). Write `pack565(r, g, b)`, which takes 8-bit channels, keeps the **top** 5/6/5 bits of each and packs them into one value. Then write `unpack565(c, &r, &g, &b)`, which pulls each field out and expands it back to 8 bits by **copying its top bits into the empty low bits**, so that full scale `0x1F` becomes `255`, not `248`.",
    examples: [
      { input: "pack565(255, 0, 0)", output: "0xF800" },
      { input: "pack565(0x12, 0x34, 0x56)", output: "0x11AA", explain: "r5 = 2, g6 = 13, b5 = 10: (2 << 11) | (13 << 5) | 10" },
      { input: "unpack565(0x11AA)", output: "r = 16, g = 52, b = 82", explain: "r5 = 2 -> (2 << 3) | (2 >> 2) = 16; b5 = 10 -> 80 | 2 = 82" }
    ],
    constraints: ["Channels are `uint8_t` (0..255)", "Use shifts and masks; no bit-fields"],
    starter: String.raw`#include <stdio.h>
#include <stdint.h>

#define R_SHIFT 11u
#define G_SHIFT 5u
#define R_MASK  (0x1Fu << R_SHIFT)   /* bits 15..11 */
#define G_MASK  (0x3Fu << G_SHIFT)   /* bits 10..5  */
#define B_MASK  0x1Fu                /* bits 4..0   */

uint16_t pack565(uint8_t r, uint8_t g, uint8_t b)
{
    /* TODO: drop the low bits of each channel, shift into place, OR together. */
    (void)r;
    (void)g;
    (void)b;
    return 0;
}

void unpack565(uint16_t c, uint8_t *r, uint8_t *g, uint8_t *b)
{
    /* TODO: mask and shift each field down, then expand to 8 bits. */
    (void)c;
    *r = 0;
    *g = 0;
    *b = 0;
}

int main(void)
{
    static const struct { uint8_t r, g, b; uint16_t c; } pk[] = {
        { 255, 255, 255, 0xFFFF }, { 0, 0, 0, 0x0000 }, { 255, 0, 0, 0xF800 },
        { 0, 255, 0, 0x07E0 },     { 0, 0, 255, 0x001F }, { 0x12, 0x34, 0x56, 0x11AA },
    };
    static const struct { uint16_t c; uint8_t r, g, b; } up[] = {
        { 0xF800, 255, 0, 0 }, { 0x11AA, 16, 52, 82 }, { 0x07E0, 0, 255, 0 }, { 0xFFFF, 255, 255, 255 },
    };
    int npk = (int)(sizeof pk / sizeof pk[0]), nup = (int)(sizeof up / sizeof up[0]);
    int n = npk + nup, pass = 0;
    for (int i = 0; i < npk; i++) {
        uint16_t got = pack565(pk[i].r, pk[i].g, pk[i].b);
        if (got == pk[i].c) pass++;
        else printf("FAIL pack565(%d, %d, %d): got 0x%04X, want 0x%04X\n",
                    pk[i].r, pk[i].g, pk[i].b, (unsigned)got, (unsigned)pk[i].c);
    }
    for (int i = 0; i < nup; i++) {
        uint8_t r, g, b;
        unpack565(up[i].c, &r, &g, &b);
        if (r == up[i].r && g == up[i].g && b == up[i].b) pass++;
        else printf("FAIL unpack565(0x%04X): got (%d, %d, %d), want (%d, %d, %d)\n",
                    (unsigned)up[i].c, r, g, b, up[i].r, up[i].g, up[i].b);
    }
    printf("Passed %d/%d tests\n", pass, n);
    return 0;
}`,
    tests: 10,
    hints: [
      "Packing: `r >> 3` keeps the top 5 bits of red, `g >> 2` the top 6 bits of green, `b >> 3` the top 5 of blue. Shift red left by 11 and green by 5, then `|` the three together and cast to `uint16_t`.",
      "Unpacking: the field is `(c & MASK) >> SHIFT`. For red that is `(c & R_MASK) >> R_SHIFT`, a number from 0 to 31.",
      "Expanding 5 bits to 8: `(r5 << 3) | (r5 >> 2)`. For 6 bits: `(g6 << 2) | (g6 >> 4)`. The top bits fill the gap, so 0 stays 0 and the maximum becomes 255."
    ],
    solution: String.raw`#include <stdio.h>
#include <stdint.h>

#define R_SHIFT 11u
#define G_SHIFT 5u
#define R_MASK  (0x1Fu << R_SHIFT)   /* bits 15..11 */
#define G_MASK  (0x3Fu << G_SHIFT)   /* bits 10..5  */
#define B_MASK  0x1Fu                /* bits 4..0   */

uint16_t pack565(uint8_t r, uint8_t g, uint8_t b)
{
    unsigned r5 = r >> 3u, g6 = g >> 2u, b5 = b >> 3u;
    return (uint16_t)((r5 << R_SHIFT) | (g6 << G_SHIFT) | b5);
}

void unpack565(uint16_t c, uint8_t *r, uint8_t *g, uint8_t *b)
{
    unsigned r5 = (c & R_MASK) >> R_SHIFT;
    unsigned g6 = (c & G_MASK) >> G_SHIFT;
    unsigned b5 = c & B_MASK;
    *r = (uint8_t)((r5 << 3) | (r5 >> 2));   /* replicate top bits into the gap */
    *g = (uint8_t)((g6 << 2) | (g6 >> 4));
    *b = (uint8_t)((b5 << 3) | (b5 >> 2));
}

int main(void)
{
    static const struct { uint8_t r, g, b; uint16_t c; } pk[] = {
        { 255, 255, 255, 0xFFFF }, { 0, 0, 0, 0x0000 }, { 255, 0, 0, 0xF800 },
        { 0, 255, 0, 0x07E0 },     { 0, 0, 255, 0x001F }, { 0x12, 0x34, 0x56, 0x11AA },
    };
    static const struct { uint16_t c; uint8_t r, g, b; } up[] = {
        { 0xF800, 255, 0, 0 }, { 0x11AA, 16, 52, 82 }, { 0x07E0, 0, 255, 0 }, { 0xFFFF, 255, 255, 255 },
    };
    int npk = (int)(sizeof pk / sizeof pk[0]), nup = (int)(sizeof up / sizeof up[0]);
    int n = npk + nup, pass = 0;
    for (int i = 0; i < npk; i++) {
        uint16_t got = pack565(pk[i].r, pk[i].g, pk[i].b);
        if (got == pk[i].c) pass++;
        else printf("FAIL pack565(%d, %d, %d): got 0x%04X, want 0x%04X\n",
                    pk[i].r, pk[i].g, pk[i].b, (unsigned)got, (unsigned)pk[i].c);
    }
    for (int i = 0; i < nup; i++) {
        uint8_t r, g, b;
        unpack565(up[i].c, &r, &g, &b);
        if (r == up[i].r && g == up[i].g && b == up[i].b) pass++;
        else printf("FAIL unpack565(0x%04X): got (%d, %d, %d), want (%d, %d, %d)\n",
                    (unsigned)up[i].c, r, g, b, up[i].r, up[i].g, up[i].b);
    }
    printf("Passed %d/%d tests\n", pass, n);
    return 0;
}`,
    complexity: "O(1) time, O(1) space",
    explain: "This is the register-field pattern in miniature: every field has a **shift** (where it starts) and a **mask** (how wide it is). Writing a field is `(value << SHIFT)` combined with `|`; reading it is `(word & MASK) >> SHIFT`. Defining the masks as `0x1Fu << R_SHIFT` keeps the width and position visible and keeps the arithmetic unsigned. Truncating 8 bits to 5 just drops the low bits with `>> 3`. Expanding back is the subtle part: a plain `<< 3` maps the maximum 31 to 248, so pure white would come back slightly grey. Copying the top bits into the empty low bits maps 0 to 0 and 31 to 255 with an even spread in between. A seasoned reader also notices the casts: `uint8_t` and `uint16_t` operands are promoted to `int` before any shift, so the result is cast back to the narrow type on purpose. On the STM32, driving an ILI9341 or ST7789 display over SPI sends exactly these 16-bit values, and the same shift-and-mask code reads or writes fields like `GPIOx->MODER` or `TIMx->CR1`." },

  { id: "bitmasks-2", title: "Reverse the bits", difficulty: "Medium",
    statement: "Reverse the order of the 32 bits of an unsigned integer: bit 0 goes to bit 31, bit 1 to bit 30, and so on. Return the result. (On a Cortex-M4 this is the single `RBIT` instruction; here you build it from shifts and masks.)",
    examples: [
      { input: "x = 0x00000001", output: "0x80000000" },
      { input: "x = 43261596 (0x02941E9C)", output: "964176192 (0x39782940)" },
      { input: "x = 0x0000FFFF", output: "0xFFFF0000" }
    ],
    constraints: ["`x` is any `uint32_t`", "Use unsigned arithmetic only"],
    starter: String.raw`#include <stdio.h>
#include <stdint.h>
#include <inttypes.h>

uint32_t reverse_bits(uint32_t x)
{
    /* TODO: 32 times, shift the result left and drop in x's lowest bit. */
    return x;
}

int main(void)
{
    static const uint32_t in[]  = { 0x00000000u, 0x00000001u, 0x80000000u, 0xFFFFFFFFu, 0x00000002u,
                                    0x02941E9Cu, 0xFFFFFFFDu, 0x0000FFFFu, 0x12345678u };
    static const uint32_t out[] = { 0x00000000u, 0x80000000u, 0x00000001u, 0xFFFFFFFFu, 0x40000000u,
                                    0x39782940u, 0xBFFFFFFFu, 0xFFFF0000u, 0x1E6A2C48u };
    int n = (int)(sizeof in / sizeof in[0]), pass = 0;
    for (int i = 0; i < n; i++) {
        uint32_t got = reverse_bits(in[i]);
        if (got == out[i]) pass++;
        else printf("FAIL reverse_bits(0x%08" PRIX32 "): got 0x%08" PRIX32 ", want 0x%08" PRIX32 "\n",
                    in[i], got, out[i]);
    }
    printf("Passed %d/%d tests\n", pass, n);
    return 0;
}`,
    tests: 9,
    hints: [
      "Keep `uint32_t r = 0;`. Each step: `r = (r << 1) | (x & 1u);` then `x >>= 1;`.",
      "Run the step exactly 32 times, not `while (x)`. Stopping early when `x` becomes 0 leaves the result shifted too little (try `x = 1`).",
      "Faster version for later: swap neighbouring bits, then pairs, then nibbles, bytes and halves, using masks like `0x55555555u` and `0x33333333u`. Five steps instead of 32."
    ],
    solution: String.raw`#include <stdio.h>
#include <stdint.h>
#include <inttypes.h>

uint32_t reverse_bits(uint32_t x)
{
    uint32_t r = 0;
    for (int i = 0; i < 32; i++) {
        r = (r << 1) | (x & 1u);   /* take x's lowest bit onto r's low end */
        x >>= 1;
    }
    return r;
}

int main(void)
{
    static const uint32_t in[]  = { 0x00000000u, 0x00000001u, 0x80000000u, 0xFFFFFFFFu, 0x00000002u,
                                    0x02941E9Cu, 0xFFFFFFFDu, 0x0000FFFFu, 0x12345678u };
    static const uint32_t out[] = { 0x00000000u, 0x80000000u, 0x00000001u, 0xFFFFFFFFu, 0x40000000u,
                                    0x39782940u, 0xBFFFFFFFu, 0xFFFF0000u, 0x1E6A2C48u };
    int n = (int)(sizeof in / sizeof in[0]), pass = 0;
    for (int i = 0; i < n; i++) {
        uint32_t got = reverse_bits(in[i]);
        if (got == out[i]) pass++;
        else printf("FAIL reverse_bits(0x%08" PRIX32 "): got 0x%08" PRIX32 ", want 0x%08" PRIX32 "\n",
                    in[i], got, out[i]);
    }
    printf("Passed %d/%d tests\n", pass, n);
    return 0;
}`,
    complexity: "O(32) = O(1) time, O(1) space",
    explain: "Think of two shift registers: `x` shifts right and drops its lowest bit out, `r` shifts left and takes that bit in at the bottom. After 32 steps the first bit taken (old bit 0) has been pushed all the way to bit 31, so the order is reversed. The loop must run a fixed 32 times; a `while (x)` loop is a common bug that stops early and leaves the result too far to the right. Everything is `uint32_t` and the constant is `1u`, so no shift ever touches a sign bit; with a signed `int`, shifting a 1 into bit 31 is undefined behaviour. A seasoned programmer also knows the divide-and-conquer form: `x = ((x >> 1) & 0x55555555u) | ((x & 0x55555555u) << 1);` swaps neighbours, then the same with `0x33333333u` and a shift of 2, `0x0F0F0F0Fu` and 4, `0x00FF00FFu` and 8, and finally the two halves. On the STM32, CMSIS gives you `__RBIT()`, which is one instruction; it is used for bit-reversed addressing in FFTs and for CRC peripherals that work LSB-first." },

  { id: "bitmasks-3", title: "Maximum product of word lengths", difficulty: "Medium",
    statement: "Given `n` lowercase words, find two words that share **no letter** and return the largest `strlen(a) * strlen(b)` over such pairs, or `0` if no pair exists. Comparing letters pair by pair is slow. Instead, turn each word into a 26-bit **letter set**: bit `c - 'a'` is set if letter `c` appears. Two words share no letter exactly when `(mask[i] & mask[j]) == 0`.",
    examples: [
      { input: "words = [\"abcw\",\"baz\",\"foo\",\"bar\",\"xtfn\",\"abcdef\"]", output: "16", explain: "\"abcw\" and \"xtfn\" share no letter: 4 * 4" },
      { input: "words = [\"a\",\"ab\",\"abc\",\"d\",\"cd\",\"bcd\",\"abcd\"]", output: "4", explain: "\"ab\" and \"cd\"" },
      { input: "words = [\"a\",\"aa\",\"aaa\",\"aaaa\"]", output: "0", explain: "every pair shares 'a'" }
    ],
    constraints: ["`0 <= n <= 64`", "`1 <= strlen(words[i]) <= 1000`", "Words contain only `'a'` to `'z'`"],
    starter: String.raw`#include <stdio.h>
#include <stdint.h>
#include <string.h>

#define MAX_WORDS 64

/* Largest strlen(a) * strlen(b) over pairs of words with no common letter. */
int max_product(const char *const *words, int n)
{
    /* TODO: build uint32_t mask[MAX_WORDS] (one bit per letter), then test
       every pair with (mask[i] & mask[j]) == 0. */
    (void)words;
    (void)n;
    return 0;
}

int main(void)
{
    static const char *w1[] = { "abcw", "baz", "foo", "bar", "xtfn", "abcdef" };
    static const char *w2[] = { "a", "ab", "abc", "d", "cd", "bcd", "abcd" };
    static const char *w3[] = { "a", "aa", "aaa", "aaaa" };
    static const char *w5[] = { "x" };
    static const char *w6[] = { "abc", "def" };
    static const char *w7[] = { "zzzz", "yy", "zy" };
    static const char *w8[] = { "ab", "cd", "abcd", "efgh" };
    static const char *w9[] = { "abcdefghijklmnopqrstuvwxyz", "z" };
    static const char *w10[] = { "aaaaaaaaaa", "bbbbbbbbbb", "ab" };
    static const struct { const char *const *w; int n; int want; } cases[] = {
        { w1, 6, 16 }, { w2, 7, 4 }, { w3, 4, 0 }, { NULL, 0, 0 }, { w5, 1, 0 },
        { w6, 2, 9 },  { w7, 3, 8 }, { w8, 4, 16 }, { w9, 2, 0 },  { w10, 3, 100 },
    };
    int n = (int)(sizeof cases / sizeof cases[0]), pass = 0;
    for (int i = 0; i < n; i++) {
        int got = max_product(cases[i].w, cases[i].n);
        if (got == cases[i].want) pass++;
        else printf("FAIL case %d: got %d, want %d\n", i + 1, got, cases[i].want);
    }
    printf("Passed %d/%d tests\n", pass, n);
    return 0;
}`,
    tests: 10,
    hints: [
      "Build the masks first: for each word, start with `uint32_t m = 0;` and for each character do `m |= 1u << (*p - 'a');`. Store `m` and `strlen(word)` in two arrays.",
      "Then a double loop over pairs `i < j`: if `(mask[i] & mask[j]) == 0`, the words share no letter, so try `len[i] * len[j]` as the new best.",
      "Mind the parentheses: `mask[i] & mask[j] == 0` parses as `mask[i] & (mask[j] == 0)`, because `==` binds tighter than `&`."
    ],
    solution: String.raw`#include <stdio.h>
#include <stdint.h>
#include <string.h>

#define MAX_WORDS 64

/* Largest strlen(a) * strlen(b) over pairs of words with no common letter. */
int max_product(const char *const *words, int n)
{
    uint32_t mask[MAX_WORDS];
    int len[MAX_WORDS];
    for (int i = 0; i < n; i++) {
        uint32_t m = 0;
        for (const char *p = words[i]; *p != '\0'; p++)
            m |= 1u << (*p - 'a');            /* set the bit for this letter */
        mask[i] = m;
        len[i] = (int)strlen(words[i]);
    }

    int best = 0;
    for (int i = 0; i < n; i++)
        for (int j = i + 1; j < n; j++)
            if ((mask[i] & mask[j]) == 0 && len[i] * len[j] > best)
                best = len[i] * len[j];
    return best;
}

int main(void)
{
    static const char *w1[] = { "abcw", "baz", "foo", "bar", "xtfn", "abcdef" };
    static const char *w2[] = { "a", "ab", "abc", "d", "cd", "bcd", "abcd" };
    static const char *w3[] = { "a", "aa", "aaa", "aaaa" };
    static const char *w5[] = { "x" };
    static const char *w6[] = { "abc", "def" };
    static const char *w7[] = { "zzzz", "yy", "zy" };
    static const char *w8[] = { "ab", "cd", "abcd", "efgh" };
    static const char *w9[] = { "abcdefghijklmnopqrstuvwxyz", "z" };
    static const char *w10[] = { "aaaaaaaaaa", "bbbbbbbbbb", "ab" };
    static const struct { const char *const *w; int n; int want; } cases[] = {
        { w1, 6, 16 }, { w2, 7, 4 }, { w3, 4, 0 }, { NULL, 0, 0 }, { w5, 1, 0 },
        { w6, 2, 9 },  { w7, 3, 8 }, { w8, 4, 16 }, { w9, 2, 0 },  { w10, 3, 100 },
    };
    int n = (int)(sizeof cases / sizeof cases[0]), pass = 0;
    for (int i = 0; i < n; i++) {
        int got = max_product(cases[i].w, cases[i].n);
        if (got == cases[i].want) pass++;
        else printf("FAIL case %d: got %d, want %d\n", i + 1, got, cases[i].want);
    }
    printf("Passed %d/%d tests\n", pass, n);
    return 0;
}`,
    complexity: "O(L + n^2) time where L is the total length of all words, O(n) space",
    explain: "The trick is to stop thinking of a word as a string and think of it as a **set of letters**, and a set of at most 26 things fits in the bits of one `uint32_t`. Building the set is the set-bit idiom `m |= 1u << (c - 'a')`; repeated letters just set the same bit again. After that, \"do these two words share a letter?\" is a single AND: the intersection of two sets is `a & b`, and it is empty when the result is 0. That turns each pair check from a nested character scan into one instruction. A seasoned reader checks three details: the letter index `c - 'a'` is 0..25, so the shift is always safe on a 32-bit value; the comparison needs parentheses, `(mask[i] & mask[j]) == 0`, because `==` binds tighter than `&` (the classic precedence trap); and the product of two lengths up to 1000 is at most 10^6, well inside `int`. On a microcontroller the same set-as-bits idea is how you track which of up to 32 channels, tasks or event flags are active, and test two sets for overlap in one AND." }
]);
