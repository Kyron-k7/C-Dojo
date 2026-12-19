Dojo.drills("cond", {
  intro: "Conditions are the glue of every LeetCode solution: bounds guards, overflow checks, character dispatch and min/max updates. Writing them correctly the first time, with short-circuit order and no overflow, is what keeps an Easy problem from turning into ten minutes of debugging.",
  map: [
    { concept: "Comparisons produce an int 0 or 1",
      pattern: "Branchless sign / counting",
      problems: ["1822. Sign of the Product of an Array", "1295. Find Numbers with Even Number of Digits"],
      move: "Write `int s = (x > 0) - (x < 0);` for the sign and `count += (cond);` instead of an `if`." },
    { concept: "Short-circuit `&&` guarding a read",
      pattern: "Bounds-guarded access",
      problems: ["200. Number of Islands", "733. Flood Fill", "125. Valid Palindrome"],
      move: "Put the bounds test first: `if (r >= 0 && r < R && g[r][c] == '1')`, so the array is never read out of range." },
    { concept: "`switch` with stacked case labels",
      pattern: "Character dispatch",
      problems: ["20. Valid Parentheses", "13. Roman to Integer", "657. Robot Return to Origin"],
      move: "Map each char to an action with `switch (c) { case 'U': y++; break; case 'D': y--; break; ... }`." },
    { concept: "Overflow-safe comparisons (move the arithmetic to the safe side)",
      pattern: "Integer overflow guard",
      problems: ["7. Reverse Integer", "8. String to Integer (atoi)", "29. Divide Two Integers"],
      move: "Test `r > (INT_MAX - d) / 10` **before** computing `r * 10 + d`, never after." },
    { concept: "The ternary operator as an expression",
      pattern: "Running min / max",
      problems: ["121. Best Time to Buy and Sell Stock", "53. Maximum Subarray", "485. Max Consecutive Ones"],
      move: "Update in one line: `best = cur > best ? cur : best;`." },
    { concept: "if-else ladder with `&&` / `||` rules",
      pattern: "Rule simulation",
      problems: ["412. Fizz Buzz", "1154. Day of the Year"],
      move: "Test the most specific rule first: `if (i % 15 == 0) ... else if (i % 3 == 0) ...`." }
  ],
  drills: [
    { id: "cond-d1",
      title: "Branchless sign and clamp",
      minutes: 3,
      prompt: "Write `int sign(int x)` returning -1, 0 or 1 using only comparisons (no `if`, no `?:`), and `int clamp(int x, int lo, int hi)` using two ternaries. Then use `sign` to write `int product_sign(const int *a, int n)` that returns the sign of the product of the array **without multiplying** (LeetCode 1822 \"Sign of the Product of an Array\").",
      solution: String.raw`#include <stdio.h>

int sign(int x)
{
    return (x > 0) - (x < 0);
}

int clamp(int x, int lo, int hi)
{
    return x < lo ? lo : (x > hi ? hi : x);
}

int product_sign(const int *a, int n)
{
    int s = 1;
    for (int i = 0; i < n; i++)
        s *= sign(a[i]);
    return s;
}

int main(void)
{
    int a[] = {-1, -2, -3, -4, 3, 2, 1};
    int b[] = {1, 5, 0, 2, -3};
    int c[] = {-1, 1, -1, 1, -1};
    int ok = sign(-7) == -1 && sign(0) == 0 && sign(42) == 1
          && clamp(5, 0, 3) == 3 && clamp(-2, 0, 3) == 0 && clamp(2, 0, 3) == 2
          && product_sign(a, 7) == 1 && product_sign(b, 5) == 0
          && product_sign(c, 5) == -1;
    if (ok)
        puts("OK");
    return 0;
}
`,
      tip: "Reflex: a comparison is a number you can add or subtract. Multiplying signs instead of values sidesteps overflow, which is the whole point of 1822." },
    { id: "cond-d2",
      title: "Robot return to origin with switch",
      minutes: 4,
      prompt: "Write `bool back_home(const char *moves)` for LeetCode 657 \"Robot Return to Origin\": each char is `U`, `D`, `L` or `R` (accept lower case too by stacking `case 'U': case 'u':`), and the function returns true if the robot ends at (0, 0). Any other character makes it return false immediately. Use one `switch` inside a `while (*p)` loop.",
      solution: String.raw`#include <stdio.h>
#include <stdbool.h>

bool back_home(const char *moves)
{
    int x = 0, y = 0;
    for (const char *p = moves; *p; p++) {
        switch (*p) {
        case 'U': case 'u': y++; break;
        case 'D': case 'd': y--; break;
        case 'L': case 'l': x--; break;
        case 'R': case 'r': x++; break;
        default:            return false;
        }
    }
    return x == 0 && y == 0;
}

int main(void)
{
    int ok = back_home("UD") && !back_home("LL") && back_home("")
          && back_home("uRdL") && !back_home("UDX") && !back_home("RRDD");
    if (ok)
        puts("OK");
    return 0;
}
`,
      tip: "Reflex: every `case` ends in `break` unless the fall-through is a deliberate stacked label. The same `switch` shape is the opening of 20 \"Valid Parentheses\" and 13 \"Roman to Integer\"." },
    { id: "cond-d3",
      title: "Push a digit without overflowing",
      minutes: 6,
      prompt: "Write `bool push_digit(int *r, int d)` that sets `*r = *r * 10 + d` only if the result fits in an `int`, and returns false (leaving `*r` unchanged) if it would overflow. `d` has the same sign as `*r` (or `*r` is 0): `0..9` for a non-negative `*r`, `-9..0` for a negative one. Test both ends with `INT_MAX` and `INT_MIN`. This guard is the heart of LeetCode 7 \"Reverse Integer\" and 8 \"String to Integer (atoi)\".",
      solution: String.raw`#include <stdio.h>
#include <stdbool.h>
#include <limits.h>

bool push_digit(int *r, int d)
{
    if (*r > INT_MAX / 10 || (*r == INT_MAX / 10 && d > INT_MAX % 10))
        return false;
    if (*r < INT_MIN / 10 || (*r == INT_MIN / 10 && d < INT_MIN % 10))
        return false;
    *r = *r * 10 + d;
    return true;
}

int main(void)
{
    int ok = 1;
    int r = 0;
    if (!push_digit(&r, 4) || !push_digit(&r, 2) || r != 42) ok = 0;

    r = 214748364;
    if (!push_digit(&r, 7) || r != INT_MAX) ok = 0;
    r = 214748364;
    if (push_digit(&r, 8) || r != 214748364) ok = 0;
    r = 214748365;
    if (push_digit(&r, 0)) ok = 0;

    r = -214748364;
    if (!push_digit(&r, -8) || r != INT_MIN) ok = 0;
    r = -214748364;
    if (push_digit(&r, -9) || r != -214748364) ok = 0;

    if (ok)
        puts("OK");
    return 0;
}
`,
      tip: "Reflex: check before you compute, because signed overflow is undefined behaviour and the bad value may never appear. Note `INT_MIN % 10` is -8 in C (division truncates toward zero), which is exactly the limit you need." }
  ]
});
