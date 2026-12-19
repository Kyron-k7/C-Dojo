Dojo.problems("cond", [
  { id: "cond-1", title: "Type of Triangle", difficulty: "Easy",
    statement: "Given three positive side lengths `a`, `b` and `c`, return `\"none\"` if they cannot form a triangle (some side is **greater than or equal to** the sum of the other two), otherwise `\"equilateral\"` if all three are equal, `\"isosceles\"` if exactly two are equal, and `\"scalene\"` if all differ. Sides can be as large as `INT_MAX`, so be careful how you add them.",
    examples: [
      { input: "a = 3, b = 4, c = 5", output: "\"scalene\"" },
      { input: "a = 1, b = 2, c = 3", output: "\"none\"", explain: "1 + 2 == 3: the triangle is flat (degenerate)." },
      { input: "a = 2147483647, b = 2147483647, c = 1", output: "\"isosceles\"", explain: "a + b does not fit in an `int`." }
    ],
    constraints: ["`1 <= a, b, c <= 2^31 - 1`"],
    starter: String.raw`#include <stdio.h>
#include <string.h>
#include <limits.h>

const char *triangle_type(int a, int b, int c)
{
    /* TODO: none / equilateral / isosceles / scalene */
    (void)a; (void)b; (void)c;
    return "?";
}

static int run(int a, int b, int c, const char *want)
{
    const char *got = triangle_type(a, b, c);
    if (strcmp(got, want) == 0)
        return 1;
    printf("FAIL (%d, %d, %d): got %s, want %s\n", a, b, c, got, want);
    return 0;
}

int main(void)
{
    int pass = 0, total = 9;

    pass += run(3, 3, 3, "equilateral");
    pass += run(3, 4, 5, "scalene");
    pass += run(4, 3, 4, "isosceles");
    pass += run(1, 2, 3, "none");
    pass += run(1, 1, 3, "none");
    pass += run(5, 3, 4, "scalene");
    pass += run(INT_MAX, INT_MAX, 1, "isosceles");
    pass += run(INT_MAX, 1, 1, "none");
    pass += run(INT_MAX, INT_MAX, INT_MAX, "equilateral");
    printf("Passed %d/%d tests\n", pass, total);
    return 0;
}`,
    tests: 9,
    hints: [
      "Check validity first and return early: that is a guard clause. Then you only classify real triangles.",
      "The triangle test has three parts joined by `||`: `a + b <= c || a + c <= b || b + c <= a` means \"none\".",
      "With sides near `INT_MAX`, `a + b` overflows (undefined behaviour). Do the sums in `long long`: `(long long)a + b`. Cast one operand **before** the addition, not the result."
    ],
    solution: String.raw`#include <stdio.h>
#include <string.h>
#include <limits.h>

const char *triangle_type(int a, int b, int c)
{
    long long x = a, y = b, z = c;          /* sums can exceed INT_MAX */
    if (x + y <= z || x + z <= y || y + z <= x)
        return "none";
    if (a == b && b == c)
        return "equilateral";
    if (a == b || b == c || a == c)
        return "isosceles";
    return "scalene";
}

static int run(int a, int b, int c, const char *want)
{
    const char *got = triangle_type(a, b, c);
    if (strcmp(got, want) == 0)
        return 1;
    printf("FAIL (%d, %d, %d): got %s, want %s\n", a, b, c, got, want);
    return 0;
}

int main(void)
{
    int pass = 0, total = 9;

    pass += run(3, 3, 3, "equilateral");
    pass += run(3, 4, 5, "scalene");
    pass += run(4, 3, 4, "isosceles");
    pass += run(1, 2, 3, "none");
    pass += run(1, 1, 3, "none");
    pass += run(5, 3, 4, "scalene");
    pass += run(INT_MAX, INT_MAX, 1, "isosceles");
    pass += run(INT_MAX, 1, 1, "none");
    pass += run(INT_MAX, INT_MAX, INT_MAX, "equilateral");
    printf("Passed %d/%d tests\n", pass, total);
    return 0;
}`,
    complexity: "O(1) time, O(1) space",
    explain: "The order of the tests does the work: the validity guard runs first, so the later checks can assume a real triangle; equilateral is tested before isosceles, because \"exactly two equal\" is then simply \"any two equal\". Note `a == b && b == c`, not `a == b == c`, which would compare `(a == b)` (0 or 1) with `c`. The `<=` (not `<`) rejects flat triangles like 1, 2, 3. The seasoned detail is overflow: `INT_MAX + INT_MAX` in `int` is undefined, and in practice wraps negative, which would make a valid triangle look invalid. Widening to `long long` before adding fixes it; `(long long)(a + b)` would not, because the overflow already happened inside the parentheses." },

  { id: "cond-2", title: "Day of the Year", difficulty: "Easy",
    statement: "Given a valid Gregorian date as `year`, `month` (1-12) and `day`, return its day number within the year (January 1st is day 1). A year is a leap year if it is divisible by 4 and not by 100, or divisible by 400. Try to solve it with a single `switch` that uses **deliberate fallthrough** to add up the months.",
    examples: [
      { input: "year = 2019, month = 2, day = 10", output: "41", explain: "31 days of January + 10." },
      { input: "year = 2004, month = 3, day = 1", output: "61", explain: "2004 is a leap year: 31 + 29 + 1." },
      { input: "year = 1900, month = 3, day = 1", output: "60", explain: "1900 is divisible by 100 but not 400: not a leap year." }
    ],
    constraints: ["`1900 <= year <= 2100`", "the date is valid"],
    starter: String.raw`#include <stdio.h>

int day_of_year(int year, int month, int day)
{
    /* TODO: add the days of all earlier months */
    (void)year; (void)month; (void)day;
    return 0;
}

static int run(int y, int m, int d, int want)
{
    int got = day_of_year(y, m, d);
    if (got == want)
        return 1;
    printf("FAIL %04d-%02d-%02d: got %d, want %d\n", y, m, d, got, want);
    return 0;
}

int main(void)
{
    int pass = 0, total = 9;

    pass += run(2019, 1, 9, 9);
    pass += run(2019, 2, 10, 41);
    pass += run(2003, 3, 1, 60);
    pass += run(2004, 3, 1, 61);
    pass += run(1900, 3, 1, 60);
    pass += run(2000, 3, 1, 61);
    pass += run(2016, 7, 4, 186);
    pass += run(2023, 12, 31, 365);
    pass += run(2024, 12, 31, 366);
    printf("Passed %d/%d tests\n", pass, total);
    return 0;
}`,
    tests: 9,
    hints: [
      "Leap year as one expression: `(y % 4 == 0 && y % 100 != 0) || y % 400 == 0`.",
      "Start with `days = day`. For month `m` you must add the lengths of months `m - 1` down to 1.",
      "Write the cases from 12 down to 2 with no `break`: `case 12:` adds November's 30, then falls into `case 11:` which adds October's 31, and so on until `case 2:` adds January's 31. Mark each one with a `/* fall through */` comment."
    ],
    solution: String.raw`#include <stdio.h>

int day_of_year(int year, int month, int day)
{
    int leap = (year % 4 == 0 && year % 100 != 0) || year % 400 == 0;
    int days = day;

    switch (month) {                 /* each case adds the PREVIOUS month */
    case 12: days += 30;             /* November */
        /* fall through */
    case 11: days += 31;             /* October */
        /* fall through */
    case 10: days += 30;             /* September */
        /* fall through */
    case 9:  days += 31;             /* August */
        /* fall through */
    case 8:  days += 31;             /* July */
        /* fall through */
    case 7:  days += 30;             /* June */
        /* fall through */
    case 6:  days += 31;             /* May */
        /* fall through */
    case 5:  days += 30;             /* April */
        /* fall through */
    case 4:  days += 31;             /* March */
        /* fall through */
    case 3:  days += leap ? 29 : 28; /* February */
        /* fall through */
    case 2:  days += 31;             /* January */
        /* fall through */
    default: break;
    }
    return days;
}

static int run(int y, int m, int d, int want)
{
    int got = day_of_year(y, m, d);
    if (got == want)
        return 1;
    printf("FAIL %04d-%02d-%02d: got %d, want %d\n", y, m, d, got, want);
    return 0;
}

int main(void)
{
    int pass = 0, total = 9;

    pass += run(2019, 1, 9, 9);
    pass += run(2019, 2, 10, 41);
    pass += run(2003, 3, 1, 60);
    pass += run(2004, 3, 1, 61);
    pass += run(1900, 3, 1, 60);
    pass += run(2000, 3, 1, 61);
    pass += run(2016, 7, 4, 186);
    pass += run(2023, 12, 31, 365);
    pass += run(2024, 12, 31, 366);
    printf("Passed %d/%d tests\n", pass, total);
    return 0;
}`,
    complexity: "O(1) time, O(1) space",
    explain: "`switch` jumps straight to the label for `month` and then falls through every label below it, so each case adds exactly one earlier month and all the earlier ones follow automatically. It is the rare case where fallthrough is the point, and the `/* fall through */` comments say so to readers and to gcc's `-Wimplicit-fallthrough`. January needs nothing added, which `default: break;` handles. A more common alternative is a `static const int days_before[13]` lookup table plus 1 for leap years after February; both are O(1). The leap rule is where the test cases are chosen with care: 2004 (divisible by 4), 1900 (by 100, not leap) and 2000 (by 400, leap) each exercise a different branch of the `&&` / `||` expression." },

  { id: "cond-3", title: "Roman to Integer", difficulty: "Medium",
    statement: "Convert a Roman numeral string to an integer. The symbols are `I`=1, `V`=5, `X`=10, `L`=50, `C`=100, `D`=500, `M`=1000. Normally symbols go from largest to smallest and are added, but a smaller symbol placed **before** a larger one is subtracted: `IV`=4, `IX`=9, `XL`=40, `XC`=90, `CD`=400, `CM`=900. Map each symbol to its value with a `switch`.",
    examples: [
      { input: "s = \"LVIII\"", output: "58", explain: "L + V + III = 50 + 5 + 3." },
      { input: "s = \"MCMXCIV\"", output: "1994", explain: "M + CM + XC + IV = 1000 + 900 + 90 + 4." },
      { input: "s = \"IX\"", output: "9" }
    ],
    constraints: ["`1 <= strlen(s) <= 15`", "`s` is a valid Roman numeral in the range 1..3999"],
    starter: String.raw`#include <stdio.h>

int roman_to_int(const char *s)
{
    /* TODO: switch for the symbol values, subtract when a smaller one comes first */
    (void)s;
    return 0;
}

static int run(const char *s, int want)
{
    int got = roman_to_int(s);
    if (got == want)
        return 1;
    printf("FAIL %s: got %d, want %d\n", s, got, want);
    return 0;
}

int main(void)
{
    int pass = 0, total = 10;

    pass += run("III", 3);
    pass += run("LVIII", 58);
    pass += run("MCMXCIV", 1994);
    pass += run("IV", 4);
    pass += run("IX", 9);
    pass += run("XL", 40);
    pass += run("CD", 400);
    pass += run("XLIX", 49);
    pass += run("I", 1);
    pass += run("MMMCMXCIX", 3999);
    printf("Passed %d/%d tests\n", pass, total);
    return 0;
}`,
    tests: 10,
    hints: [
      "Write a helper `static int value(char c)` with a `switch` and one `case` per symbol, each with its own `return`, and `default: return 0;`.",
      "Walk the string with an index. For each symbol, look at the **next** symbol: if the current value is smaller than the next value, subtract it; otherwise add it.",
      "At the last character, the next character is the terminator `'\\0'`. Make `value('\\0')` return 0 (your `default` already does), so the last symbol is always added without a special case."
    ],
    solution: String.raw`#include <stdio.h>

static int value(char c)
{
    switch (c) {
    case 'I': return 1;
    case 'V': return 5;
    case 'X': return 10;
    case 'L': return 50;
    case 'C': return 100;
    case 'D': return 500;
    case 'M': return 1000;
    default:  return 0;          /* also covers the '\0' terminator */
    }
}

int roman_to_int(const char *s)
{
    int total = 0;
    for (int i = 0; s[i] != '\0'; i++) {
        int cur = value(s[i]);
        if (cur < value(s[i + 1]))   /* smaller before larger: subtract */
            total -= cur;
        else
            total += cur;
    }
    return total;
}

static int run(const char *s, int want)
{
    int got = roman_to_int(s);
    if (got == want)
        return 1;
    printf("FAIL %s: got %d, want %d\n", s, got, want);
    return 0;
}

int main(void)
{
    int pass = 0, total = 10;

    pass += run("III", 3);
    pass += run("LVIII", 58);
    pass += run("MCMXCIV", 1994);
    pass += run("IV", 4);
    pass += run("IX", 9);
    pass += run("XL", 40);
    pass += run("CD", 400);
    pass += run("XLIX", 49);
    pass += run("I", 1);
    pass += run("MMMCMXCIX", 3999);
    printf("Passed %d/%d tests\n", pass, total);
    return 0;
}`,
    complexity: "O(n) time, O(1) space",
    explain: "The `switch` turns a character into a value with one jump; each `case` returns, so there is no fallthrough to worry about, and `default` gives 0 for anything else. The single comparison `cur < next` captures every subtractive pair: in `MCMXCIV`, the C before M, the X before C and the I before V are subtracted, everything else is added. Reading `s[i + 1]` at the last character is safe because a C string always ends with `'\\0'`, and mapping that terminator to 0 means the last symbol is always added, so no bounds special case is needed. A seasoned reader checks exactly that: the look-ahead touches at most the terminator, never past it. A table indexed by character (`static const int v[128]`) would replace the `switch`; with seven sparse cases the compiler often generates a comparable lookup anyway." }
]);
