Dojo.problems("ptrarith", [
  { id: "ptrarith-1", title: "Find the needle", difficulty: "Easy",
    statement: "Implement your own `strstr`: return a pointer to the **first occurrence** of string `needle` inside string `hay`, or `NULL` if it does not occur. An empty `needle` matches at the start of `hay`. Walk the strings with **pointers** (`*p`, `p++`), not with `strlen` and indexes. The tests turn your pointer into an offset with `result - hay`.",
    examples: [
      { input: "hay = \"hello\", needle = \"ll\"", output: "2" },
      { input: "hay = \"mississippi\", needle = \"issip\"", output: "4", explain: "a first try at offset 1 fails, the match starts at offset 4" },
      { input: "hay = \"abc\", needle = \"abcd\"", output: "-1 (NULL)" }
    ],
    constraints: ["`0 <= strlen(hay), strlen(needle) <= 10^4`", "Both strings are NUL-terminated", "Do not call `strstr`, `strlen` or `strncmp`"],
    starter: String.raw`#include <stdio.h>
#include <stddef.h>

/* Return a pointer to the first place needle occurs in hay, or NULL. */
const char *find(const char *hay, const char *needle)
{
    /* TODO: for each start position in hay, walk two pointers forward
       while the characters match. */
    (void)hay;
    (void)needle;
    return NULL;
}

int main(void)
{
    static const char *hays[]    = { "hello", "aaaaa", "abc", "", "", "mississippi",
                                     "abc", "sadbutsad", "abab" };
    static const char *needles[] = { "ll", "bba", "", "", "a", "issip",
                                     "abcd", "sad", "bab" };
    static const int want[]      = { 2, -1, 0, 0, -1, 4, -1, 0, 1 };
    int n = (int)(sizeof want / sizeof want[0]), pass = 0;
    for (int i = 0; i < n; i++) {
        const char *r = find(hays[i], needles[i]);
        int got = r ? (int)(r - hays[i]) : -1;
        if (got == want[i]) pass++;
        else printf("FAIL find(\"%s\", \"%s\"): got %d, want %d\n", hays[i], needles[i], got, want[i]);
    }
    printf("Passed %d/%d tests\n", pass, n);
    return 0;
}`,
    tests: 9,
    hints: [
      "Handle the empty needle first: `if (*needle == '\\0') return hay;`.",
      "Outer loop: `for (; *hay != '\\0'; hay++)`. Inner: copy the two pointers, `h = hay, n = needle`, and advance both while `*n != '\\0' && *h == *n`.",
      "If the inner loop stopped because `*n == '\\0'`, the whole needle matched: return `hay`. When `hay` runs out first, `*h` is the NUL byte, which never equals a needle character, so the inner loop stops safely."
    ],
    solution: String.raw`#include <stdio.h>
#include <stddef.h>

/* Return a pointer to the first place needle occurs in hay, or NULL. */
const char *find(const char *hay, const char *needle)
{
    if (*needle == '\0')
        return hay;
    for (; *hay != '\0'; hay++) {
        const char *h = hay, *n = needle;
        while (*n != '\0' && *h == *n) {
            h++;
            n++;
        }
        if (*n == '\0')
            return hay;          /* walked off the end of needle: full match */
    }
    return NULL;
}

int main(void)
{
    static const char *hays[]    = { "hello", "aaaaa", "abc", "", "", "mississippi",
                                     "abc", "sadbutsad", "abab" };
    static const char *needles[] = { "ll", "bba", "", "", "a", "issip",
                                     "abcd", "sad", "bab" };
    static const int want[]      = { 2, -1, 0, 0, -1, 4, -1, 0, 1 };
    int n = (int)(sizeof want / sizeof want[0]), pass = 0;
    for (int i = 0; i < n; i++) {
        const char *r = find(hays[i], needles[i]);
        int got = r ? (int)(r - hays[i]) : -1;
        if (got == want[i]) pass++;
        else printf("FAIL find(\"%s\", \"%s\"): got %d, want %d\n", hays[i], needles[i], got, want[i]);
    }
    printf("Passed %d/%d tests\n", pass, n);
    return 0;
}`,
    complexity: "O(n * m) time worst case, O(1) space",
    explain: "The brute-force search tries every start position and compares character by character, which is what most C libraries do for short strings. The pointer version never computes a length: the NUL byte ends each loop. The inner loop needs **copies** (`h`, `n`) so the outer pointer `hay` still marks the candidate start; moving `hay` itself in the inner loop is the classic bug. Notice that `*h == *n` with `*n != '\\0'` also protects against reading past the end of `hay`: when `*h` is the NUL byte it cannot equal a non-NUL needle character. The empty-needle case returns `hay`, matching the C standard. Returning `const char *` keeps the promise not to modify the input; the real `strstr` returns `char *` for historical reasons. On a microcontroller you write this kind of scan when you look for a token like `\"OK\\r\\n\"` in a UART receive buffer." },

  { id: "ptrarith-2", title: "Compress runs in place", difficulty: "Medium",
    statement: "Compress string `s` **in place**: each run of the same character becomes the character followed by the run length. A run of length 1 is written as just the character (no `1`). Counts of 10 or more use all their digits (`a` x 12 becomes `a12`). Write the result over `s`, end it with a NUL byte, and return the new length. Use a **read pointer** and a **write pointer** that move through the same buffer.",
    examples: [
      { input: "s = \"aaabb\"", output: "\"a3b2\", returns 4" },
      { input: "s = \"abc\"", output: "\"abc\", returns 3", explain: "runs of 1 stay as they are" },
      { input: "s = \"abbbbbbbbbbbbc\"", output: "\"ab12c\", returns 5" }
    ],
    constraints: ["`0 <= strlen(s) <= 2000`", "`s` is writable", "No second buffer bigger than a few bytes"],
    starter: String.raw`#include <stdio.h>
#include <string.h>

/* Compress s in place, e.g. "aaabb" -> "a3b2". Return the new length. */
int compress(char *s)
{
    /* TODO: rd scans runs, wr writes "char + count" behind it. */
    (void)s;
    return 0;
}

int main(void)
{
    static const char *in[]   = { "aaabb", "abc", "", "a", "aaaaaaaaaaaa", "aabbccc",
                                  "abbbbbbbbbbbbc", "zzzzzzzzzz", "aaAA" };
    static const char *want[] = { "a3b2", "abc", "", "a", "a12", "a2b2c3",
                                  "ab12c", "z10", "a2A2" };
    int n = (int)(sizeof in / sizeof in[0]), pass = 0;
    for (int i = 0; i < n; i++) {
        char buf[64];
        strcpy(buf, in[i]);
        int len = compress(buf);
        if (strcmp(buf, want[i]) == 0 && len == (int)strlen(want[i])) pass++;
        else printf("FAIL compress(\"%s\"): got \"%s\" len %d, want \"%s\" len %d\n",
                    in[i], buf, len, want[i], (int)strlen(want[i]));
    }
    printf("Passed %d/%d tests\n", pass, n);
    return 0;
}`,
    tests: 9,
    hints: [
      "Start with `char *rd = s, *wr = s;`. While `*rd` is not the NUL byte: remember `c = *rd` and `start = rd`, then advance `rd` while `*rd == c`. The run length is `rd - start` (pointer minus pointer).",
      "Write `*wr++ = c;`. If the count is more than 1, write its digits. Digits come out backwards from `% 10`, so collect them in a tiny `char digits[12]` and copy them out in reverse.",
      "At the end write `*wr = '\\0';` and return `wr - s`. Writing never overtakes reading, because a run of length k >= 2 needs at most k output characters."
    ],
    solution: String.raw`#include <stdio.h>
#include <string.h>

/* Compress s in place, e.g. "aaabb" -> "a3b2". Return the new length. */
int compress(char *s)
{
    char *rd = s, *wr = s;
    while (*rd != '\0') {
        char c = *rd;
        const char *start = rd;
        while (*rd == c)
            rd++;
        int count = (int)(rd - start);      /* pointer minus pointer = run length */

        *wr++ = c;
        if (count > 1) {
            char digits[12];
            int k = 0;
            while (count > 0) {
                digits[k++] = (char)('0' + count % 10);
                count /= 10;
            }
            while (k > 0)
                *wr++ = digits[--k];        /* most significant digit first */
        }
    }
    *wr = '\0';
    return (int)(wr - s);
}

int main(void)
{
    static const char *in[]   = { "aaabb", "abc", "", "a", "aaaaaaaaaaaa", "aabbccc",
                                  "abbbbbbbbbbbbc", "zzzzzzzzzz", "aaAA" };
    static const char *want[] = { "a3b2", "abc", "", "a", "a12", "a2b2c3",
                                  "ab12c", "z10", "a2A2" };
    int n = (int)(sizeof in / sizeof in[0]), pass = 0;
    for (int i = 0; i < n; i++) {
        char buf[64];
        strcpy(buf, in[i]);
        int len = compress(buf);
        if (strcmp(buf, want[i]) == 0 && len == (int)strlen(want[i])) pass++;
        else printf("FAIL compress(\"%s\"): got \"%s\" len %d, want \"%s\" len %d\n",
                    in[i], buf, len, want[i], (int)strlen(want[i]));
    }
    printf("Passed %d/%d tests\n", pass, n);
    return 0;
}`,
    complexity: "O(n) time, O(1) extra space",
    explain: "This is the read/write two-pointer pattern (LeetCode 443 style): one pointer reads ahead, the other writes behind it in the same buffer. It is safe only because the writer can never pass the reader: a run of length 1 writes 1 character, and a run of length k >= 2 writes 1 + (number of digits of k) characters, which is at most k. A seasoned reader checks exactly that invariant before trusting any in-place rewrite. The run length comes for free from `rd - start`, and the new length from `wr - s`: pointer subtraction counts elements, no counters needed. Two small things pros notice: `*wr++ = c` stores first and then advances (postfix `++` binds to `wr`, not to `*wr`), and the digits of a number come out least significant first, so they must be reversed. Do not forget the final NUL byte, or `strcmp` reads stale characters from the old string." },

  { id: "ptrarith-3", title: "Container with most water", difficulty: "Medium",
    statement: "You get `n` vertical lines; line `i` has height `h[i]` and stands at x = `i`. Pick two lines that, together with the x-axis, hold the **most water**. The water area is `(distance between the lines) * (height of the shorter line)`. Return the maximum area. Solve it with two pointers `lo` and `hi` that start at both ends and move toward each other, and get the width from `hi - lo`.",
    examples: [
      { input: "h = [1,8,6,2,5,4,8,3,7]", output: "49", explain: "lines at index 1 (height 8) and 8 (height 7): width 7 * height 7" },
      { input: "h = [1,1]", output: "1" },
      { input: "h = [4,3,2,1,4]", output: "16", explain: "the two 4s, width 4" }
    ],
    constraints: ["`1 <= n <= 10^5`", "`0 <= h[i] <= 10^4`", "The answer fits in `int` (at most 10^9)"],
    starter: String.raw`#include <stdio.h>

/* Return the largest area (hi - lo) * min(*lo, *hi) over all pairs of lines. */
int max_area(const int *h, int n)
{
    /* TODO: const int *lo = h, *hi = h + n - 1; move the shorter side inward. */
    (void)h;
    (void)n;
    return 0;
}

int main(void)
{
    static const int a1[] = { 1, 8, 6, 2, 5, 4, 8, 3, 7 };
    static const int a2[] = { 1, 1 };
    static const int a3[] = { 4, 3, 2, 1, 4 };
    static const int a4[] = { 1, 2, 1 };
    static const int a5[] = { 5 };
    static const int a6[] = { 0, 0, 0 };
    static const int a7[] = { 2, 3, 4, 5, 18, 17, 6 };
    static const int a8[] = { 10000, 1, 1, 1, 1, 1, 1, 1, 1, 10000 };
    static const struct { const int *h; int n; int want; } cases[] = {
        { a1, 9, 49 }, { a2, 2, 1 }, { a3, 5, 16 }, { a4, 3, 2 },
        { a5, 1, 0 },  { a6, 3, 0 }, { a7, 7, 17 }, { a8, 10, 90000 },
    };
    int n = (int)(sizeof cases / sizeof cases[0]), pass = 0;
    for (int i = 0; i < n; i++) {
        int got = max_area(cases[i].h, cases[i].n);
        if (got == cases[i].want) pass++;
        else printf("FAIL case %d: got %d, want %d\n", i + 1, got, cases[i].want);
    }
    printf("Passed %d/%d tests\n", pass, n);
    return 0;
}`,
    tests: 8,
    hints: [
      "Start with `lo = h` and `hi = h + n - 1`. While `lo < hi`, the area is `(int)(hi - lo) * (shorter of *lo and *hi)`. Keep the best.",
      "Which pointer moves? Always the one at the **shorter** line. Moving the taller one can only shrink the width without raising the limiting height.",
      "Pointer comparison `lo < hi` is fine here because both point into the same array."
    ],
    solution: String.raw`#include <stdio.h>

/* Return the largest area (hi - lo) * min(*lo, *hi) over all pairs of lines. */
int max_area(const int *h, int n)
{
    const int *lo = h, *hi = h + n - 1;
    int best = 0;
    while (lo < hi) {
        int width  = (int)(hi - lo);            /* elements apart, not bytes */
        int height = *lo < *hi ? *lo : *hi;
        int area   = width * height;
        if (area > best)
            best = area;
        if (*lo < *hi)
            lo++;                               /* the shorter side limits us */
        else
            hi--;
    }
    return best;
}

int main(void)
{
    static const int a1[] = { 1, 8, 6, 2, 5, 4, 8, 3, 7 };
    static const int a2[] = { 1, 1 };
    static const int a3[] = { 4, 3, 2, 1, 4 };
    static const int a4[] = { 1, 2, 1 };
    static const int a5[] = { 5 };
    static const int a6[] = { 0, 0, 0 };
    static const int a7[] = { 2, 3, 4, 5, 18, 17, 6 };
    static const int a8[] = { 10000, 1, 1, 1, 1, 1, 1, 1, 1, 10000 };
    static const struct { const int *h; int n; int want; } cases[] = {
        { a1, 9, 49 }, { a2, 2, 1 }, { a3, 5, 16 }, { a4, 3, 2 },
        { a5, 1, 0 },  { a6, 3, 0 }, { a7, 7, 17 }, { a8, 10, 90000 },
    };
    int n = (int)(sizeof cases / sizeof cases[0]), pass = 0;
    for (int i = 0; i < n; i++) {
        int got = max_area(cases[i].h, cases[i].n);
        if (got == cases[i].want) pass++;
        else printf("FAIL case %d: got %d, want %d\n", i + 1, got, cases[i].want);
    }
    printf("Passed %d/%d tests\n", pass, n);
    return 0;
}`,
    complexity: "O(n) time, O(1) space",
    explain: "Brute force checks all n^2 pairs. The two-pointer trick starts with the widest container and only ever discards a line that cannot be part of a better answer: if `*lo` is the shorter side, every container that uses `lo` with a line nearer than `hi` is narrower and still capped by `*lo`, so `lo` is done and can move inward. Each step drops one line, so the loop runs at most n - 1 times. With pointers, `hi - lo` is the width directly, because pointer subtraction counts elements, not bytes. A seasoned reader checks the bounds: `h + n - 1` is fine for `n >= 1`, but for `n == 0` it would point before the array, which is undefined behaviour, so the constraint `n >= 1` matters. They also check overflow: the largest area is 10^4 * 10^5 = 10^9, which fits in a 32-bit `int`; with bigger limits you would switch to `long long`." }
]);
