Dojo.drills("structenum", {
  intro: "Many LeetCode problems hand you pairs: a start and an end, a value and its position. A small struct keeps each pair together, and an enum names the states.",
  map: [
    { concept: "Keep related values together",
      pattern: "Sort pairs",
      problems: ["56. Merge Intervals", "1122. Relative Sort Array"],
      move: "Make `struct pair { int start; int end; };` and sort one array of them, so the two numbers never get separated." },
    { concept: "An array of structs",
      pattern: "Remember where a value came from",
      problems: ["1. Two Sum", "506. Relative Ranks"],
      move: "Store `{value, index}` before sorting, so the old position survives." },
    { concept: "Enum for states",
      pattern: "State machine",
      problems: ["65. Valid Number", "657. Robot Return to Origin"],
      move: "Name each state with an enum and move between states in a `switch`." }
  ],
  drills: [
    { id: "structenum-d1",
      title: "Add two times",
      minutes: 4,
      prompt: "Write `struct time add(struct time a, struct time b)` where `struct time` holds `min` and `sec`. Seconds must stay below 60. Check that 1:50 plus 2:20 is 4:10. Print OK if it is.",
      solution: String.raw`#include <stdio.h>

struct time { int min; int sec; };

struct time add(struct time a, struct time b)
{
    int all = (a.min + b.min) * 60 + a.sec + b.sec;
    struct time r = { all / 60, all % 60 };
    return r;
}

int main(void)
{
    struct time t = add((struct time){1, 50}, (struct time){2, 20});
    if (t.min == 4 && t.sec == 10)
        puts("OK");
    return 0;
}
`,
      tip: "Turn everything into the smallest unit, add, then split again with `/` and `%`." },
    { id: "structenum-d2",
      title: "Youngest person",
      minutes: 5,
      prompt: "Make an array of 4 `struct person` with `name` and `age`. Write `int youngest(const struct person p[], int n)` returning the index. Print OK if it finds the right one.",
      solution: String.raw`#include <stdio.h>

struct person { const char *name; int age; };

int youngest(const struct person p[], int n)
{
    int best = 0;
    for (int i = 1; i < n; i++)
        if (p[i].age < p[best].age)
            best = i;
    return best;
}

int main(void)
{
    struct person p[4] = { {"Ana", 31}, {"Ben", 19}, {"Cy", 44}, {"Dee", 25} };
    if (youngest(p, 4) == 1)
        puts("OK");
    return 0;
}
`,
      tip: "Finding the smallest is the same loop whether the array holds numbers or structs." },
    { id: "structenum-d3",
      title: "Door that opens and locks",
      minutes: 6,
      prompt: "A door is `OPEN`, `CLOSED` or `LOCKED`. Write `enum door act(enum door d, char c)`: `c` closes an open door, `o` opens a closed one, `l` locks a closed one, `u` unlocks a locked one. Anything else changes nothing. Print OK if your checks pass.",
      solution: String.raw`#include <stdio.h>

enum door { OPEN, CLOSED, LOCKED };

enum door act(enum door d, char c)
{
    switch (d) {
    case OPEN:
        return c == 'c' ? CLOSED : OPEN;
    case CLOSED:
        if (c == 'o') return OPEN;
        if (c == 'l') return LOCKED;
        return CLOSED;
    case LOCKED:
        return c == 'u' ? CLOSED : LOCKED;
    }
    return d;
}

int main(void)
{
    enum door d = OPEN;
    const char *moves = "clouo";
    for (int i = 0; moves[i] != '\0'; i++)
        d = act(d, moves[i]);
    if (d == OPEN && act(LOCKED, 'o') == LOCKED && act(OPEN, 'l') == OPEN)
        puts("OK");
    return 0;
}
`,
      tip: "Ask first which state you are in, then which move arrived." }
  ]
});
