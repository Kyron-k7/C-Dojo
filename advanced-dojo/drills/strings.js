Dojo.drills("strings", {
  intro: "String problems are the most common LeetCode Easies, and in C they all come down to a few moves: walk to the `'\\0'`, use a char as an array index, and keep a read and a write pointer in one buffer. Fast, correct string loops free you to think about the actual trick.",
  map: [
    { concept: "Walking a string with a pointer until `'\\0'`",
      pattern: "Linear string scan",
      problems: ["58. Length of Last Word", "14. Longest Common Prefix", "28. Find the Index of the First Occurrence in a String"],
      move: "Loop `for (const char *p = s; *p; p++)` and never call `strlen` inside the loop condition." },
    { concept: "Characters are small integers",
      pattern: "Frequency counting",
      problems: ["242. Valid Anagram", "387. First Unique Character in a String", "383. Ransom Note"],
      move: "Keep `int cnt[26] = {0};` and do `cnt[*p - 'a']++` on one string and `--` on the other." },
    { concept: "Two pointers on a writable `char s[]`",
      pattern: "Two pointers from both ends",
      problems: ["344. Reverse String", "125. Valid Palindrome", "151. Reverse Words in a String"],
      move: "Set `char *l = s, *r = s + strlen(s) - 1;` (if non-empty) and swap or compare while `l < r`." },
    { concept: "Digit char to value with `c - '0'`",
      pattern: "Digit-by-digit arithmetic",
      problems: ["8. String to Integer (atoi)", "415. Add Strings", "67. Add Binary"],
      move: "Walk from the end of both strings with a `carry`: `int s = (a[i] - '0') + (b[j] - '0') + carry;`." },
    { concept: "Read and write pointers in the same buffer, then re-terminate",
      pattern: "In-place compaction / stack in a string",
      problems: ["1047. Remove All Adjacent Duplicates In String", "27. Remove Element", "844. Backspace String Compare"],
      move: "Copy kept chars with `*w++ = *r;`, then finish with `*w = '\\0';` so the shorter string is terminated." }
  ],
  drills: [
    { id: "strings-d1",
      title: "Reverse a string in place",
      minutes: 3,
      prompt: "Write `void str_reverse(char *s)` that reverses a writable, `'\\0'`-terminated string in place using two `char *` pointers (no index variables, no second buffer). It must handle the empty string. This is LeetCode 344 \"Reverse String\" and the helper behind 151 \"Reverse Words in a String\".",
      solution: String.raw`#include <stdio.h>
#include <string.h>

void str_reverse(char *s)
{
    size_t n = strlen(s);
    if (n == 0)
        return;
    for (char *l = s, *r = s + n - 1; l < r; l++, r--) {
        char t = *l;
        *l = *r;
        *r = t;
    }
}

int main(void)
{
    char a[] = "hello";
    char b[] = "ab";
    char c[] = "";
    char d[] = "x";
    str_reverse(a);
    str_reverse(b);
    str_reverse(c);
    str_reverse(d);
    if (strcmp(a, "olleh") == 0 && strcmp(b, "ba") == 0
        && c[0] == '\0' && strcmp(d, "x") == 0)
        puts("OK");
    return 0;
}
`,
      tip: "Reflex: guard `n == 0` before forming `s + n - 1`, because `n - 1` on a `size_t` wraps to a huge value. Test on `char s[]`, never on a string literal, which is read-only." },
    { id: "strings-d2",
      title: "Anagram check with a count table",
      minutes: 4,
      prompt: "Write `bool is_anagram(const char *a, const char *b)` for lowercase letters only: return true if `b` is a rearrangement of `a`. Use one `int cnt[26]`, increment for `a`, decrement for `b`, then check every entry is 0. One pass per string, no sorting. This is LeetCode 242 \"Valid Anagram\"; the same table solves 383 \"Ransom Note\" and 387 \"First Unique Character in a String\".",
      solution: String.raw`#include <stdio.h>
#include <stdbool.h>

bool is_anagram(const char *a, const char *b)
{
    int cnt[26] = {0};
    for (; *a; a++)
        cnt[*a - 'a']++;
    for (; *b; b++)
        cnt[*b - 'a']--;
    for (int i = 0; i < 26; i++)
        if (cnt[i] != 0)
            return false;
    return true;
}

int main(void)
{
    int ok = is_anagram("anagram", "nagaram") && !is_anagram("rat", "car")
          && is_anagram("", "") && !is_anagram("a", "aa")
          && !is_anagram("ab", "a");
    if (ok)
        puts("OK");
    return 0;
}
`,
      tip: "Reflex: `c - 'a'` turns a letter into an index 0..25. Different lengths fall out of the final check for free, so you do not need `strlen` at all." },
    { id: "strings-d3",
      title: "Remove adjacent duplicates with a write pointer",
      minutes: 7,
      prompt: "Write `void remove_adj_dups(char *s)` for LeetCode 1047 \"Remove All Adjacent Duplicates In String\": repeatedly delete two equal neighbouring letters until none remain, in place, in one pass. Treat the front part `s[0..w)` as a stack: for each char, if it equals the top (`w > 0 && s[w - 1] == c`) pop it, otherwise push it. Terminate the result at the end. Example: `\"abbaca\"` becomes `\"ca\"`.",
      solution: String.raw`#include <stdio.h>
#include <string.h>

void remove_adj_dups(char *s)
{
    size_t w = 0;
    for (const char *r = s; *r; r++) {
        if (w > 0 && s[w - 1] == *r)
            w--;
        else
            s[w++] = *r;
    }
    s[w] = '\0';
}

int main(void)
{
    char a[] = "abbaca";
    char b[] = "azxxzy";
    char c[] = "aa";
    char d[] = "abc";
    remove_adj_dups(a);
    remove_adj_dups(b);
    remove_adj_dups(c);
    remove_adj_dups(d);
    if (strcmp(a, "ca") == 0 && strcmp(b, "ay") == 0
        && strcmp(c, "") == 0 && strcmp(d, "abc") == 0)
        puts("OK");
    return 0;
}
`,
      tip: "Reflex: the write index never passes the read pointer, so reusing the same buffer is safe. Forgetting `s[w] = '\\0'` leaves the old tail visible, the most common bug in every in-place string problem." }
  ]
});
