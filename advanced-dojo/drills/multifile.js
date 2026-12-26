Dojo.drills("multifile", {
  intro: "LeetCode design problems ask for a small module: some private state and a few functions that use it. That is the shape of a `.h` and `.c` pair.",
  map: [
    { concept: "A header lists the functions",
      pattern: "Design a data structure",
      problems: ["155. Min Stack", "232. Implement Queue using Stacks"],
      move: "Write the declarations first, then the bodies." },
    { concept: "Private state in a `.c` file",
      pattern: "Keep state between calls",
      problems: ["933. Number of Recent Calls", "1603. Design Parking System"],
      move: "Keep the variables `static` and reset them in an init function." },
    { concept: "Small helpers",
      pattern: "Split a big job",
      problems: ["125. Valid Palindrome", "242. Valid Anagram"],
      move: "Give each step its own function and declare it before it is used." }
  ],
  drills: [
    { id: "multifile-d1",
      title: "Declare first, define later",
      minutes: 3,
      prompt: "Write declarations for `int is_even(int n)` and `int is_odd(int n)` above `main`, then define them below `main`. Print OK if 10 is even and 7 is odd.",
      solution: String.raw`#include <stdio.h>

int is_even(int n);
int is_odd(int n);

int main(void)
{
    if (is_even(10) && is_odd(7) && !is_even(7))
        puts("OK");
    return 0;
}

int is_even(int n)
{
    return n % 2 == 0;
}

int is_odd(int n)
{
    return !is_even(n);
}
`,
      tip: "A declaration ends with a semicolon. It is all the compiler needs in order to accept a call." },
    { id: "multifile-d2",
      title: "Write a guarded header block",
      minutes: 4,
      prompt: "In one file, write `struct point` inside an include guard, then paste the same guarded block a second time. It must still compile. Print OK.",
      solution: String.raw`#include <stdio.h>

#ifndef POINT_H
#define POINT_H
struct point { int x; int y; };
#endif

#ifndef POINT_H
#define POINT_H
struct point { int x; int y; };
#endif

int main(void)
{
    struct point p = {2, 3};
    if (p.x + p.y == 5)
        puts("OK");
    return 0;
}
`,
      tip: "The second copy is skipped because `POINT_H` is already defined." },
    { id: "multifile-d3",
      title: "A counter module",
      minutes: 5,
      prompt: "Write `inc`, `dec` and `value` around a `static int` that never goes below 0. Put declarations first, as a header would. Print OK if your checks pass.",
      solution: String.raw`#include <stdio.h>

void inc(void);
void dec(void);
int value(void);

static int n;

void inc(void)
{
    n++;
}

void dec(void)
{
    if (n > 0)
        n--;
}

int value(void)
{
    return n;
}

int main(void)
{
    dec();
    inc();
    inc();
    dec();
    if (value() == 1)
        puts("OK");
    return 0;
}
`,
      tip: "Order to type: declarations, private variable, definitions, then the caller." }
  ]
});
