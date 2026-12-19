Dojo.drills("static", {
  intro: "In C, LeetCode \"design\" problems and memoised solutions keep state between calls, and `static` is the tool: state that survives calls, big zeroed tables kept off the stack, and private helpers like a `qsort` comparator. Knowing when that state must be reset is what separates a pass from a mysterious wrong answer on the second test case.",
  map: [
    { concept: "Static locals keep their value between calls",
      pattern: "Memoisation",
      problems: ["509. Fibonacci Number", "1137. N-th Tribonacci Number", "70. Climbing Stairs"],
      move: "Declare `static long long memo[91];` inside the function and `if (memo[n]) return memo[n];` before recursing." },
    { concept: "File-scope static state shared by a group of functions",
      pattern: "Design / stateful API",
      problems: ["1603. Design Parking System", "933. Number of Recent Calls", "705. Design HashSet"],
      move: "Keep the object's fields in `static` variables (or a `static struct`) next to the functions that touch them, with an init function that resets them." },
    { concept: "Static storage is zero-initialised and not on the stack",
      pattern: "Large lookup / seen tables",
      problems: ["217. Contains Duplicate", "204. Count Primes", "268. Missing Number"],
      move: "Use `static bool seen[100001];` for big tables, and `memset` it at the start of each call, because the judge calls your function many times in one process." },
    { concept: "Init-once guard",
      pattern: "Precompute once, answer many",
      problems: ["338. Counting Bits", "191. Number of 1 Bits"],
      move: "Write `static int ready; if (!ready) { build_table(); ready = 1; }` and then answer with a table lookup." },
    { concept: "Static at file scope makes a name private",
      pattern: "Sorting with a private comparator",
      problems: ["56. Merge Intervals", "912. Sort an Array", "15. 3Sum"],
      move: "Write `static int cmp_int(const void *a, const void *b)` and pass it to `qsort`; it cannot clash with a name in the judge's file." }
  ],
  drills: [
    { id: "static-d1",
      title: "An ID generator with a static local",
      minutes: 2,
      prompt: "Write `int next_id(void)` that returns 1 on its first call, then 2, 3, ... on later calls, using a `static int` inside the function (no globals). Call it three times in `main` and check the values. This is the pattern behind stateful \"design\" classes such as LeetCode 933 \"Number of Recent Calls\".",
      solution: String.raw`#include <stdio.h>

int next_id(void)
{
    static int id;
    return ++id;
}

int main(void)
{
    int a = next_id();
    int b = next_id();
    int c = next_id();
    if (a == 1 && b == 2 && c == 3)
        puts("OK");
    return 0;
}
`,
      tip: "Reflex: `static int id;` starts at 0 because static storage is zeroed once before `main`, not on every call. Note that the three calls are on separate lines: `next_id() + next_id()` would leave the order unspecified." },
    { id: "static-d2",
      title: "Bit-count table built once",
      minutes: 5,
      prompt: "Write `int popcount8(unsigned char b)` that returns the number of set bits in `b` by looking it up in a `static unsigned char table[256]`. Build the table on the **first** call only, guarded by a `static int ready`, using the recurrence `table[i] = table[i >> 1] + (i & 1)` from LeetCode 338 \"Counting Bits\". Then write `int popcount32(unsigned v)` from four lookups (LeetCode 191 \"Number of 1 Bits\").",
      solution: String.raw`#include <stdio.h>

int popcount8(unsigned char b)
{
    static unsigned char table[256];
    static int ready;
    if (!ready) {
        for (int i = 1; i < 256; i++)
            table[i] = (unsigned char)(table[i >> 1] + (i & 1));
        ready = 1;
    }
    return table[b];
}

int popcount32(unsigned v)
{
    return popcount8((unsigned char)(v & 0xFFu))
         + popcount8((unsigned char)((v >> 8) & 0xFFu))
         + popcount8((unsigned char)((v >> 16) & 0xFFu))
         + popcount8((unsigned char)((v >> 24) & 0xFFu));
}

int main(void)
{
    int ok = popcount8(0) == 0 && popcount8(1) == 1 && popcount8(7) == 3
          && popcount8(255) == 8 && popcount8(0xA5) == 4
          && popcount32(11u) == 3 && popcount32(0x80000000u) == 1
          && popcount32(0xFFFFFFFFu) == 32;
    if (ok)
        puts("OK");
    return 0;
}
`,
      tip: "Reflex: a `static` table plus a `ready` flag is lazy initialisation. `table[0]` is already 0 because static storage is zeroed, so the loop starts at 1." },
    { id: "static-d3",
      title: "Parking system with private file-scope state",
      minutes: 6,
      prompt: "Implement LeetCode 1603 \"Design Parking System\" in C without a struct parameter: keep `static int slots[4];` at file scope (index 1 big, 2 medium, 3 small), write `void parking_init(int big, int medium, int small)` that resets the counts, and `bool park(int carType)` that returns true and uses a slot if one of that type is free, false otherwise (also false for a type outside 1..3). Make a private `static bool valid_type(int t)` helper. In `main`, call `parking_init` twice to show it really resets.",
      solution: String.raw`#include <stdio.h>
#include <stdbool.h>

static int slots[4];

static bool valid_type(int t)
{
    return t >= 1 && t <= 3;
}

void parking_init(int big, int medium, int small)
{
    slots[1] = big;
    slots[2] = medium;
    slots[3] = small;
}

bool park(int carType)
{
    if (!valid_type(carType) || slots[carType] == 0)
        return false;
    slots[carType]--;
    return true;
}

int main(void)
{
    int ok = 1;
    parking_init(1, 1, 0);
    if (!park(1) || !park(2) || park(3) || park(1)) ok = 0;
    if (park(0) || park(4)) ok = 0;

    parking_init(2, 0, 1);
    if (!park(1) || !park(1) || park(1) || park(2) || !park(3)) ok = 0;

    if (ok)
        puts("OK");
    return 0;
}
`,
      tip: "Reflex: file-scope `static` state is a hidden global, so every test must start with an init that resets it, exactly like the judge calling your constructor for each test case. Forgetting the reset makes the second test fail mysteriously." }
  ]
});
