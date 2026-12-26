Dojo.section({
  id: "debugging", order: 17, track: "basics",
  title: "Finding bugs",
  blurb: "Read the symptom, look inside with printf, and let the compiler, the sanitizers and gdb point at the broken line.",
  quiz: [
    { kind: "bug",
      q: "This should add 70, 80 and 90, but it prints `170`. Why?",
      code: String.raw`int marks[3] = {70, 80, 90};
int sum = 0;
for (int i = 1; i < 3; i++)
    sum += marks[i];`,
      opts: ["The loop starts at 1 and skips the first mark", "`sum` must be a `long`", "The loop should use `i <= 3`", "Arrays cannot be added in a loop"],
      a: 0,
      why: "170 is 80 + 90. The missing 70 is the symptom that points at `marks[0]`, so look at where the loop starts." },
    { kind: "predict",
      q: "What does this print?",
      code: String.raw`#include <stdio.h>
int main(void) {
    int total = 7, count = 2;
    double average = total / count;
    printf("%.1f\n", average);
}`,
      opts: ["`3.5`", "`4.0`", "It does not compile", "`3.0`"],
      a: 3,
      why: "Both sides of `/` are `int`, so the answer is cut to 3 first and only then stored as a `double`." },
    { kind: "concept",
      q: "What does `assert(count > 0);` do when `count` is 0?",
      opts: ["Sets `count` to 1", "Stops the program and reports the file, line and condition", "Skips the next line", "Prints a warning while compiling"],
      a: 1,
      why: "`assert` checks while the program runs. If the condition is false it prints where it failed and stops. It does nothing if the code was built with `-DNDEBUG`." },
    { kind: "concept",
      q: "What do `-Wall -Wextra` do?",
      opts: ["Turn every bug into an error", "Make the program check array indexes while running", "Ask the compiler to warn about many suspicious lines", "Add information for gdb"],
      a: 2,
      why: "They are compile-time warnings. They do not catch everything, and they add no checks to the running program. `-g` is the flag for gdb." },
    { kind: "read",
      q: "A sanitizer prints this. What happened?",
      code: String.raw`b.c:8:21: runtime error: index 3 out of bounds for type 'int [3]'`,
      opts: ["Line 3 of `b.c` has 8 errors", "Column 8 of line 21 is missing a bracket", "The array needs 21 slots", "At line 8, column 21, index 3 was used on an array of 3"],
      a: 3,
      why: "The message is file, line, column, then the problem. An array of 3 has indexes 0, 1 and 2." },
    { kind: "eye",
      q: "The readings are all below zero. What is printed as the warmest?",
      code: String.raw`int t[3] = {-8, -3, -5};
int warmest = 0;
for (int i = 0; i < 3; i++)
    if (t[i] > warmest)
        warmest = t[i];
printf("%d\n", warmest);`,
      opts: ["`-3`", "`0`", "`-8`", "`-5`"],
      a: 1,
      why: "No reading is bigger than the starting 0, so it never changes. Start from `t[0]`. Test with awkward data such as all negatives." },
    { kind: "concept",
      q: "In gdb, what does `break 12` do?",
      opts: ["Deletes line 12", "Ends the program after 12 steps", "Pauses the program when it reaches line 12", "Prints the first 12 variables"],
      a: 2,
      why: "A breakpoint is a place to pause. Then you can print variables and go on one line at a time." }
  ],
  lesson: [
    { h: "1. The doctor's question" },
    { p: "A doctor does not guess a medicine first. They ask: where does it hurt, and since when? Do the same with a program. First write down the **symptom**: what you expected and what you got." },
    { code: String.raw`#include <stdio.h>
int main(void) {
    int marks[3] = {70, 80, 90};
    int sum = 0;
    for (int i = 1; i < 3; i++)
        sum += marks[i];
    printf("%d\n", sum);
}`,
      caption: "You expect 240. Guess what you get, then run. It prints 170." },
    { p: "Expected 240, got 170. The gap is 70, which is the first mark. The symptom already told you where to look." },
    { note: "**Your turn:** fix one character so that it prints 240." },
    { h: "2. Breadcrumbs" },
    { p: "Lost in a wood, you drop crumbs to see where you walked. In a program the crumbs are `printf` lines." },
    { code: String.raw`#include <stdio.h>
int main(void) {
    int total = 0;
    for (int i = 1; i <= 3; i++) {
        total = i;
        printf("i=%d total=%d\n", i, total);
    }
}`,
      caption: "It should add 1, 2 and 3. Guess the three lines, then run." },
    { p: "`total` follows `i` and does not grow. The line should be `total += i;`." },
    { note: "**Your turn:** fix it and run again. Then remove the crumb." },
    { p: "This is **printf tracing**. Print the value just before and just after the line you doubt. End the text with `\\n`, or the last message may not appear if the program crashes." },
    { h: "3. The guard at the door" },
    { p: "A guard checks your ticket before you go in. `assert` checks that something is true before the program goes on." },
    { code: String.raw`#include <assert.h>
#include <stdio.h>

int average(int total, int count)
{
    assert(count > 0);
    return total / count;
}

int main(void)
{
    printf("%d\n", average(10, 0));
}`,
      caption: "It does not print a number. It stops and names the file, the line and `count > 0`." },
    { note: "**Your turn:** call `average(10, 2)` and see that the guard stays silent." },
    { h: "4. A second reader" },
    { p: "A friend reading your letter spots slips you missed. The compiler does that when you ask." },
    { diagram: String.raw`int x = 5;
int unused;
if (x = 3)
    printf("%s\n", x);`,
      caption: "Three slips. Build it with: gcc -std=c11 -Wall -Wextra d.c -o d" },
    { p: "gcc warns about each: `=` used as a test, `%s` given an `int`, and a variable never used." },
    { note: "**Your turn:** put these lines in a `main`, build, and fix one warning at a time, from the top." },
    { p: "Read the **first** message first. Aim for zero warnings." },
    { h: "5. The alarm system" },
    { p: "Some mistakes make no noise. Reading past the end of an array may print an odd number, or seem fine. **Sanitizers** are alarms built into your program." },
    { diagram: String.raw`int marks[3] = {70, 80, 90};
int sum = 0;
for (int i = 0; i <= 3; i++)
    sum += marks[i];`,
      caption: "One step too far." },
    { code: String.raw`gcc -std=c11 -g -fsanitize=address,undefined b.c -o b
./b` },
    { p: "The report says `index 3 out of bounds for type 'int [3]'` and then `stack-buffer-overflow`, with the line number." },
    { note: "**Your turn:** run it with and without `-fsanitize=address,undefined` and compare." },
    { p: "`address` watches for bad memory access. `undefined` watches for things C does not allow, such as adding 1 to `INT_MAX`. They only check the lines that actually run." },
    { h: "6. Pause the film: gdb" },
    { p: "With a video you can pause and look closely. **gdb** does that to a running program. Build with `-g` so it knows your line numbers and names. If `gdb` is missing on Ubuntu, install it with `sudo apt install gdb`." },
    { code: String.raw`gcc -std=c11 -g b.c -o b
gdb ./b` },
    { table: [
      ["You type", "It means"],
      ["`break 8`", "pause at line 8"],
      ["`run`", "start the program"],
      ["`print i`", "show the value of `i`"],
      ["`next`", "do one line"],
      ["`continue`", "go on until the next pause"],
      ["`backtrace`", "show which functions called which"],
      ["`quit`", "leave gdb"]
    ] },
    { note: "**Your turn:** pause on the adding line and print `i` each time round. Which value of `i` should not be there?" },
    { note: "Symptom first. Then one guess, one check. `-Wall -Wextra` while building, sanitizers while testing, `-g` for gdb.", kind: "remember" },
    { note: "Change one thing at a time. If you change five things and it works, you do not know why.", kind: "watch" },

    { h: "Level project" },
    { p: "**Goal:** build a small contact book in one file using structs. It stores up to 20 contacts, each with a name and a number, and can add, list, find and remove them. Call the functions from `main` with fixed data." },
    { list: [
      "Make `struct contact` with `char name[20]` and `char phone[16]`.",
      "Keep an array of 20 and a count. Write `add`, and refuse when the book is full.",
      "Write `list_all`, then check it with three contacts.",
      "Write `find` that returns the index or -1. Compare names with `strcmp`.",
      "Write `remove_at` that moves the later contacts one place down.",
      "Put `assert` checks on the index and the count.",
      "Build with `-Wall -Wextra` and then with the sanitizers. Fix every message."
    ] },
    { diagram: String.raw`add Mina 555-0101
add Omar 555-0102
add Lea 555-0103
1. Mina  555-0101
2. Omar  555-0102
3. Lea   555-0103
find Omar: 555-0102
remove Omar
find Omar: not found
1. Mina  555-0101
2. Lea   555-0103`,
      caption: "A sample run. A to-do list with a title and a done flag works just as well." }
  ],
  task: {
    title: "Three bugs in a report",
    goal: "A class report compiles without warnings but prints wrong numbers. Find and fix the three bugs. This trains reading a symptom and tracing values.",
    steps: [
      "Run the starter and compare it with the expected output, line by line.",
      "For each wrong line, find the function that made it.",
      "Add a `printf` inside that function to watch the values.",
      "Fix one bug, run again, then take the next.",
      "Remove your tracing lines."
    ],
    starter: String.raw`#include <stdio.h>

static int total(const int *a, int n)
{
    int sum = 0;
    for (int i = 1; i < n; i++)
        sum += a[i];
    return sum;
}

static double average(const int *a, int n)
{
    return total(a, n) / n;
}

static int coldest(const int *a, int n)
{
    int low = 0;
    for (int i = 0; i < n; i++)
        if (a[i] < low)
            low = a[i];
    return low;
}

int main(void)
{
    int marks[4] = {71, 80, 90, 65};
    printf("total: %d\n", total(marks, 4));
    printf("average: %.1f\n", average(marks, 4));
    printf("lowest: %d\n", coldest(marks, 4));
    return 0;
}`,
    expected: String.raw`total: 306
average: 76.5
lowest: 65`,
    hints: [
      "The total is too small by exactly one mark. Which one?",
      "An `int` divided by an `int` loses the part after the point. Cast one side to `double`.",
      "`low` starts at 0, and no mark is below 0. Start from `a[0]`."
    ],
    solution: String.raw`#include <stdio.h>

static int total(const int *a, int n)
{
    int sum = 0;
    for (int i = 0; i < n; i++)
        sum += a[i];
    return sum;
}

static double average(const int *a, int n)
{
    return (double)total(a, n) / n;
}

static int coldest(const int *a, int n)
{
    int low = a[0];
    for (int i = 1; i < n; i++)
        if (a[i] < low)
            low = a[i];
    return low;
}

int main(void)
{
    int marks[4] = {71, 80, 90, 65};
    printf("total: %d\n", total(marks, 4));
    printf("average: %.1f\n", average(marks, 4));
    printf("lowest: %d\n", coldest(marks, 4));
    return 0;
}`,
    explain: "Each symptom pointed at one function. A total short by 71 meant the first item was skipped. An average ending in `.0` when it should not was whole-number division. A lowest of 0, which is not in the list, meant the starting value was wrong."
  }
});
