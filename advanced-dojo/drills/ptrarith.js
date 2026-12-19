Dojo.drills("ptrarith", {
  intro: "Two pointers, read/write pointers, sliding windows and binary search are all pointer arithmetic with a LeetCode name on top. If `p < end`, `*w++ = *r` and `q - p` are automatic, these patterns turn into a few lines you can write in a minute.",
  map: [
    { concept: "Two pointers walking toward each other",
      pattern: "Two pointers",
      problems: ["344. Reverse String", "125. Valid Palindrome", "167. Two Sum II - Input Array Is Sorted"],
      move: "Set `char *l = s, *r = s + n - 1;` and step them inward with `l++` and `r--` while `l < r`." },
    { concept: "`*w++ = *r` copies and advances in one step",
      pattern: "Read/write pointers (in-place filter)",
      problems: ["27. Remove Element", "283. Move Zeroes", "26. Remove Duplicates from Sorted Array"],
      move: "Read every element with `r`, keep the good ones with `*w++ = *r;`, and the new length is `w - a`." },
    { concept: "Half-open ranges `[begin, end)` and the one-past-the-end pointer",
      pattern: "Binary search",
      problems: ["35. Search Insert Position", "704. Binary Search", "34. Find First and Last Position of Element in Sorted Array"],
      move: "Loop `while (first < last)`, take `mid = first + (last - first) / 2`, and shrink with `first = mid + 1` or `last = mid`." },
    { concept: "Pointer minus pointer counts elements",
      pattern: "Sliding window",
      problems: ["3. Longest Substring Without Repeating Characters", "209. Minimum Size Subarray Sum", "643. Maximum Average Subarray I"],
      move: "Keep `start` and `end` pointers into the array; the window length is `end - start`." },
    { concept: "`*p++` walks a string until the terminator",
      pattern: "String scanning",
      problems: ["58. Length of Last Word", "392. Is Subsequence", "14. Longest Common Prefix"],
      move: "`while (*p) { ... p++; }`, and for two strings advance each pointer only when its character is used." }
  ],
  drills: [
    { id: "ptrarith-d1",
      title: "Reverse a half-open range in place",
      minutes: 3,
      prompt: "Write `void reverse_range(char *first, char *last)` that reverses the characters in `[first, last)` in place, using only pointers (no `[]`, no index variables). This is LeetCode 344. Reverse String, and the building block of 541. Reverse String II and 151. Reverse Words in a String. In `main`, check \"hello\" reversed whole is \"olleh\", reversing `[s + 1, s + 4)` of \"abcdef\" gives \"adcbef\", and that an empty range and a 1-character range change nothing. Print `OK`.",
      solution: String.raw`#include <stdio.h>
#include <string.h>

void reverse_range(char *first, char *last)
{
    if (first == last)
        return;                 /* empty range */
    --last;                     /* last now points AT the final char */
    while (first < last) {
        char t = *first;
        *first++ = *last;
        *last-- = t;
    }
}

int main(void)
{
    char a[] = "hello";
    reverse_range(a, a + strlen(a));

    char b[] = "abcdef";
    reverse_range(b + 1, b + 4);

    char c[] = "xy";
    reverse_range(c, c);        /* empty */
    reverse_range(c, c + 1);    /* one char */

    int ok = strcmp(a, "olleh") == 0
          && strcmp(b, "adcbef") == 0
          && strcmp(c, "xy") == 0;
    if (ok)
        printf("OK\n");
    return ok ? 0 : 1;
}`,
      tip: "The habit is the `--last` before the loop: a half-open `last` points one past the end and must never be dereferenced. Use `<` not `!=` in the loop test, or an even-length range makes the pointers cross without ever being equal." },
    { id: "ptrarith-d2",
      title: "Move zeroes with a write pointer",
      minutes: 5,
      prompt: "Write `void move_zeroes(int *a, size_t n)` that moves every 0 to the end and keeps the order of the non-zero elements, in place and in one pass plus a fill (LeetCode 283. Move Zeroes). Use a read pointer `r`, a write pointer `w` and `int *end = a + n`, no `[]`. In `main`, check `{0,1,0,3,12}` becomes `{1,3,12,0,0}`, `{0}` stays `{0}`, and `{1,2}` stays `{1,2}`. Print `OK`.",
      solution: String.raw`#include <stdio.h>
#include <stddef.h>

void move_zeroes(int *a, size_t n)
{
    int *w = a;
    int *end = a + n;
    for (int *r = a; r < end; r++)
        if (*r != 0)
            *w++ = *r;          /* keep it, advance the writer */
    while (w < end)
        *w++ = 0;               /* fill the tail */
}

static int same(const int *a, const int *b, size_t n)
{
    for (const int *end = a + n; a < end; a++, b++)
        if (*a != *b)
            return 0;
    return 1;
}

int main(void)
{
    int a[] = { 0, 1, 0, 3, 12 };
    const int wa[] = { 1, 3, 12, 0, 0 };
    int b[] = { 0 };
    const int wb[] = { 0 };
    int c[] = { 1, 2 };
    const int wc[] = { 1, 2 };

    move_zeroes(a, 5);
    move_zeroes(b, 1);
    move_zeroes(c, 2);

    int ok = same(a, wa, 5) && same(b, wb, 1) && same(c, wc, 2);
    if (ok)
        printf("OK\n");
    return ok ? 0 : 1;
}`,
      tip: "`w` never passes `r`, so writing through `w` never destroys an element you have not read yet. Return `w - a` instead of filling zeros and you have 27. Remove Element; compare with the last kept value and you have 26. Remove Duplicates from Sorted Array." },
    { id: "ptrarith-d3",
      title: "lower_bound on a half-open range",
      minutes: 8,
      prompt: "Write `const int *lower_bound(const int *first, const int *last, int target)` that returns a pointer to the first element in the sorted range `[first, last)` that is `>= target`, or `last` if there is none. Use `mid = first + (last - first) / 2`. Then write `int search_insert(const int *a, int n, int target)` that turns the pointer into an index with subtraction (LeetCode 35. Search Insert Position). In `main`, check on `{1,3,5,6}`: target 5 gives 2, 2 gives 1, 7 gives 4, 0 gives 0; an empty array gives 0; and on `{2,2,2}` target 2 gives 0 (the first position, as needed for 34). Print `OK`.",
      solution: String.raw`#include <stdio.h>

const int *lower_bound(const int *first, const int *last, int target)
{
    while (first < last) {
        const int *mid = first + (last - first) / 2;
        if (*mid < target)
            first = mid + 1;    /* answer is right of mid */
        else
            last = mid;         /* mid might be the answer */
    }
    return first;               /* first == last here */
}

int search_insert(const int *a, int n, int target)
{
    return (int)(lower_bound(a, a + n, target) - a);
}

int main(void)
{
    const int a[] = { 1, 3, 5, 6 };
    const int d[] = { 2, 2, 2 };
    int ok = search_insert(a, 4, 5) == 2
          && search_insert(a, 4, 2) == 1
          && search_insert(a, 4, 7) == 4
          && search_insert(a, 4, 0) == 0
          && search_insert(a, 0, 3) == 0
          && search_insert(d, 3, 2) == 0;
    if (ok)
        printf("OK\n");
    return ok ? 0 : 1;
}`,
      tip: "With half-open ranges there is no `- 1` and no `<=` anywhere, which removes the usual off-by-one bugs. You cannot write `(first + last) / 2` with pointers at all, so the safe midpoint becomes the only form your hands know." }
  ]
});
