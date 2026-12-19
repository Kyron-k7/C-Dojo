Dojo.problems("strings", [
  { id: "strings-1", title: "Valid palindrome", difficulty: "Easy",
    statement: "Given a string `s`, return `true` if it reads the same forwards and backwards after you **ignore every character that is not a letter or digit** and ignore case. Do it in place with two pointers: no copying, no extra buffer.",
    examples: [
      { input: "s = \"A man, a plan, a canal: Panama\"", output: "true", explain: "Keeping only letters and digits, lowercased: `amanaplanacanalpanama`." },
      { input: "s = \"race a car\"", output: "false", explain: "`raceacar` is not a palindrome." },
      { input: "s = \" \"", output: "true", explain: "Nothing is left after filtering; the empty string is a palindrome." }
    ],
    constraints: ["`0 <= strlen(s) <= 2 * 10^5`", "`s` holds printable ASCII"],
    starter: String.raw`#include <stdio.h>
#include <stdbool.h>
#include <string.h>
#include <ctype.h>

bool is_palindrome(const char *s)
{
    /* TODO: two pointers from both ends, skip non-alphanumeric chars */
    (void)s;
    return false;
}

int main(void)
{
    struct { const char *s; bool want; } cases[] = {
        { "A man, a plan, a canal: Panama", true },
        { "race a car", false },
        { " ", true },
        { "", true },
        { "0P", false },
        { "ab_a", true },
        { "No 'x' in Nixon", true },
        { "Was it a car or a cat I saw?", true },
        { "abcba!x", false },
    };
    int n = (int)(sizeof cases / sizeof cases[0]);
    int passed = 0;
    for (int i = 0; i < n; i++) {
        bool got = is_palindrome(cases[i].s);
        if (got == cases[i].want)
            passed++;
        else
            printf("FAIL: \"%s\" -> %s, expected %s\n", cases[i].s,
                   got ? "true" : "false", cases[i].want ? "true" : "false");
    }
    printf("Passed %d/%d tests\n", passed, n);
    return 0;
}`,
    tests: 9,
    hints: [
      "Use a left pointer at the start and a right pointer **one past the end** (`s + strlen(s)`), and compare `*l` with `r[-1]`. That way an empty string never makes you compute `s - 1`.",
      "In the loop: if `*l` is not alphanumeric, move `l`; else if `r[-1]` is not, move `r`; else compare with `tolower` and move both.",
      "Cast to `unsigned char` before every `isalnum` / `tolower` call."
    ],
    solution: String.raw`#include <stdio.h>
#include <stdbool.h>
#include <string.h>
#include <ctype.h>

bool is_palindrome(const char *s)
{
    const char *l = s;
    const char *r = s + strlen(s);      /* one past the last char */

    while (l < r) {
        unsigned char a = (unsigned char)*l;
        unsigned char b = (unsigned char)r[-1];
        if (!isalnum(a)) {
            l++;
        } else if (!isalnum(b)) {
            r--;
        } else {
            if (tolower(a) != tolower(b))
                return false;
            l++;
            r--;
        }
    }
    return true;
}

int main(void)
{
    struct { const char *s; bool want; } cases[] = {
        { "A man, a plan, a canal: Panama", true },
        { "race a car", false },
        { " ", true },
        { "", true },
        { "0P", false },
        { "ab_a", true },
        { "No 'x' in Nixon", true },
        { "Was it a car or a cat I saw?", true },
        { "abcba!x", false },
    };
    int n = (int)(sizeof cases / sizeof cases[0]);
    int passed = 0;
    for (int i = 0; i < n; i++) {
        bool got = is_palindrome(cases[i].s);
        if (got == cases[i].want)
            passed++;
        else
            printf("FAIL: \"%s\" -> %s, expected %s\n", cases[i].s,
                   got ? "true" : "false", cases[i].want ? "true" : "false");
    }
    printf("Passed %d/%d tests\n", passed, n);
    return 0;
}`,
    complexity: "O(n) time, O(1) space",
    explain: "Two pointers walk towards each other, and each step either skips a junk char or checks one matching pair, so every char is touched once: O(n). The detail a seasoned programmer notices is the right pointer. Starting it at `s + strlen(s) - 1` breaks on the empty string (you would form a pointer before the array, which is undefined), so the half-open style `r` = one past the end with `r[-1]` keeps every case clean. `0P` is the classic trap: `'0'` and `'P'` are both alphanumeric, and lowercasing does not make them equal. `ab_a` checks that `_` is skipped, because `isalnum` is false for it. Finally, `(unsigned char)` before the ctype calls keeps them defined for any byte value." },

  { id: "strings-2", title: "Reverse words in place", difficulty: "Medium",
    statement: "Given a writable string `s` of words separated by spaces, reverse the **order of the words** in place. The result must have the words separated by exactly one space, with no leading or trailing spaces. Use no extra buffer: `O(1)` extra space.",
    examples: [
      { input: "s = \"the sky is blue\"", output: "\"blue is sky the\"" },
      { input: "s = \"  hello world  \"", output: "\"world hello\"", explain: "Leading and trailing spaces are removed." },
      { input: "s = \"a good   example\"", output: "\"example good a\"", explain: "Multiple spaces collapse to one." }
    ],
    constraints: ["`0 <= strlen(s) <= 10^4`", "`s` holds letters, digits and spaces"],
    starter: String.raw`#include <stdio.h>
#include <string.h>

void reverse_words(char *s)
{
    /* TODO: 1) squeeze spaces  2) reverse the whole string
             3) reverse each word back */
    (void)s;
}

int main(void)
{
    struct { const char *in; const char *want; } cases[] = {
        { "the sky is blue", "blue is sky the" },
        { "  hello world  ", "world hello" },
        { "a good   example", "example good a" },
        { "", "" },
        { "   ", "" },
        { "single", "single" },
        { "Bob    Loves  Alice   ", "Alice Loves Bob" },
        { "a b c d", "d c b a" },
    };
    int n = (int)(sizeof cases / sizeof cases[0]);
    int passed = 0;
    for (int i = 0; i < n; i++) {
        char buf[64];
        snprintf(buf, sizeof buf, "%s", cases[i].in);
        reverse_words(buf);
        if (strcmp(buf, cases[i].want) == 0)
            passed++;
        else
            printf("FAIL: \"%s\" -> \"%s\", expected \"%s\"\n",
                   cases[i].in, buf, cases[i].want);
    }
    printf("Passed %d/%d tests\n", passed, n);
    return 0;
}`,
    tests: 8,
    hints: [
      "First compact: a read pointer `r` and a write pointer `w` (both start at `s`). Skip runs of spaces with `r`, copy each word through `w`, and write one space before every word except the first. `w` never passes `r`, so it is safe in place. End with `*w = '\\0'`.",
      "Write a helper `reverse_range(char *a, char *b)` that reverses the half-open range `[a, b)` by swapping `*a` and `b[-1]` while `a < b`.",
      "Reverse the whole compacted string, then walk it and reverse each word (a run ending at a space or the `'\\0'`). Two reversals restore each word's spelling but leave the order flipped."
    ],
    solution: String.raw`#include <stdio.h>
#include <string.h>

static void reverse_range(char *a, char *b)   /* reverses [a, b) */
{
    while (a < b) {
        b--;
        char t = *a;
        *a = *b;
        *b = t;
        a++;
    }
}

void reverse_words(char *s)
{
    /* 1) squeeze: one space between words, none at the ends */
    char *w = s;
    const char *r = s;
    while (*r) {
        while (*r == ' ')
            r++;
        if (*r == '\0')
            break;
        if (w != s)
            *w++ = ' ';
        while (*r && *r != ' ')
            *w++ = *r++;
    }
    *w = '\0';

    /* 2) reverse everything */
    reverse_range(s, w);

    /* 3) reverse each word back */
    char *start = s;
    for (char *p = s; ; p++) {
        if (*p == ' ' || *p == '\0') {
            reverse_range(start, p);
            if (*p == '\0')
                break;
            start = p + 1;
        }
    }
}

int main(void)
{
    struct { const char *in; const char *want; } cases[] = {
        { "the sky is blue", "blue is sky the" },
        { "  hello world  ", "world hello" },
        { "a good   example", "example good a" },
        { "", "" },
        { "   ", "" },
        { "single", "single" },
        { "Bob    Loves  Alice   ", "Alice Loves Bob" },
        { "a b c d", "d c b a" },
    };
    int n = (int)(sizeof cases / sizeof cases[0]);
    int passed = 0;
    for (int i = 0; i < n; i++) {
        char buf[64];
        snprintf(buf, sizeof buf, "%s", cases[i].in);
        reverse_words(buf);
        if (strcmp(buf, cases[i].want) == 0)
            passed++;
        else
            printf("FAIL: \"%s\" -> \"%s\", expected \"%s\"\n",
                   cases[i].in, buf, cases[i].want);
    }
    printf("Passed %d/%d tests\n", passed, n);
    return 0;
}`,
    complexity: "O(n) time, O(1) space",
    explain: "The trick is \"reverse all, then reverse each part\": `the sky` becomes `yks eht`, then each word is flipped back to give `sky the`. Each char is moved a constant number of times, so it is O(n) with no second buffer. The compaction pass is the classic read/write two-pointer pattern: the write pointer is always at or behind the read pointer, so overwriting is safe, and it is also where the terminator moves to. Notice the test harness: it copies each literal into a `char buf[64]` before calling, because the function writes to its input and writing into a string literal is undefined behaviour. Half-open ranges `[a, b)` make the empty and single-word cases need no special code." },

  { id: "strings-3", title: "String to integer (atoi)", difficulty: "Medium",
    statement: "Implement `int my_atoi(const char *s)` with these rules, in order: skip leading **spaces** (`' '` only); read an optional `'+'` or `'-'`; read digits until the first non-digit or the end; if no digits were read, the result is 0. If the value is outside the `int` range, **clamp** it to `INT_MIN` or `INT_MAX`. You may not use `atoi`, `strtol` or `long long`.",
    examples: [
      { input: "s = \"   -42\"", output: "-42" },
      { input: "s = \"4193 with words\"", output: "4193", explain: "Reading stops at the space." },
      { input: "s = \"-91283472332\"", output: "-2147483648", explain: "Too small, clamped to `INT_MIN`." }
    ],
    constraints: ["`0 <= strlen(s) <= 200`", "`s` holds letters, digits, spaces, `'+'`, `'-'` and `'.'`", "assume 32-bit `int`"],
    starter: String.raw`#include <stdio.h>
#include <limits.h>
#include <ctype.h>

int my_atoi(const char *s)
{
    /* TODO: spaces, sign, digits, clamp before overflow */
    (void)s;
    return 0;
}

int main(void)
{
    struct { const char *s; int want; } cases[] = {
        { "42", 42 },
        { "   -42", -42 },
        { "4193 with words", 4193 },
        { "words and 987", 0 },
        { "-91283472332", INT_MIN },
        { "2147483647", INT_MAX },
        { "2147483648", INT_MAX },
        { "-2147483648", INT_MIN },
        { "+-12", 0 },
        { "  +0 123", 0 },
        { "00000-42a1234", 0 },
        { "  0000123", 123 },
    };
    int n = (int)(sizeof cases / sizeof cases[0]);
    int passed = 0;
    for (int i = 0; i < n; i++) {
        int got = my_atoi(cases[i].s);
        if (got == cases[i].want)
            passed++;
        else
            printf("FAIL: \"%s\" -> %d, expected %d\n", cases[i].s, got, cases[i].want);
    }
    printf("Passed %d/%d tests\n", passed, n);
    return 0;
}`,
    tests: 12,
    hints: [
      "Walk with the pointer itself: `while (*s == ' ') s++;`, then look at `*s` for a sign, then `while (isdigit((unsigned char)*s))`.",
      "Each digit is `d = *s - '0'`, and the new value is `v * 10 + d`. Build the value as a positive number and apply the sign at the end.",
      "Check for overflow **before** it happens: `v * 10 + d > INT_MAX` is the same as `v > (INT_MAX - d) / 10`. When it triggers, return `INT_MAX` or `INT_MIN` depending on the sign. That also handles `-2147483648` correctly."
    ],
    solution: String.raw`#include <stdio.h>
#include <limits.h>
#include <ctype.h>

int my_atoi(const char *s)
{
    while (*s == ' ')
        s++;

    int neg = 0;
    if (*s == '+' || *s == '-') {
        neg = (*s == '-');
        s++;
    }

    int v = 0;
    while (isdigit((unsigned char)*s)) {
        int d = *s - '0';
        if (v > (INT_MAX - d) / 10)          /* v * 10 + d would overflow */
            return neg ? INT_MIN : INT_MAX;
        v = v * 10 + d;
        s++;
    }
    return neg ? -v : v;
}

int main(void)
{
    struct { const char *s; int want; } cases[] = {
        { "42", 42 },
        { "   -42", -42 },
        { "4193 with words", 4193 },
        { "words and 987", 0 },
        { "-91283472332", INT_MIN },
        { "2147483647", INT_MAX },
        { "2147483648", INT_MAX },
        { "-2147483648", INT_MIN },
        { "+-12", 0 },
        { "  +0 123", 0 },
        { "00000-42a1234", 0 },
        { "  0000123", 123 },
    };
    int n = (int)(sizeof cases / sizeof cases[0]);
    int passed = 0;
    for (int i = 0; i < n; i++) {
        int got = my_atoi(cases[i].s);
        if (got == cases[i].want)
            passed++;
        else
            printf("FAIL: \"%s\" -> %d, expected %d\n", cases[i].s, got, cases[i].want);
    }
    printf("Passed %d/%d tests\n", passed, n);
    return 0;
}`,
    complexity: "O(n) time, O(1) space",
    explain: "The parser is a pointer that only moves forward through three phases: spaces, sign, digits. The digit loop is the `v * 10 + (c - '0')` idiom from the lesson. The part a seasoned programmer cares about is overflow: signed overflow is undefined behaviour, so you must never compute a value that does not fit and check afterwards. Rearranging `v * 10 + d > INT_MAX` into `v > (INT_MAX - d) / 10` tests it using only values that fit. The asymmetric range is the subtle edge: `-2147483648` has no positive twin in `int`, so the positive accumulation overflows at its last digit, and the clamp returns `INT_MIN`, which is exactly the right answer. Note also `+-12` (only one sign allowed) and `\"  +0 123\"` (reading stops at the space)." }
]);
