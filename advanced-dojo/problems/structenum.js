Dojo.problems("structenum", [
  { id: "structenum-1", title: "Area of rectangles", difficulty: "Easy",
    statement: "Write `int area(struct rect r)` that returns width times height. Then write `int biggest(const struct rect list[], int n)` that returns the index of the rectangle with the largest area. If two tie, return the first.",
    examples: [{"input": "{2, 3}", "output": "6"}, {"input": "{1,1}, {4,2}, {2,4}", "output": "index 1", "explain": "the two areas of 8 tie, the first wins"}],
    constraints: ["`1 <= n <= 100`", "`0 <= w, h <= 1000`"],
    starter: String.raw`#include <stdio.h>

struct rect { int w; int h; };

int area(struct rect r)
{
    /* TODO */
    (void)r;
    return 0;
}

int biggest(const struct rect list[], int n)
{
    /* TODO */
    (void)list;
    (void)n;
    return 0;
}

static const struct rect A[] = { {1, 1}, {4, 2}, {2, 4} };
static const struct rect B[] = { {5, 5}, {1, 2} };
static const struct rect C[] = { {0, 9}, {1, 1}, {3, 3} };

int main(void)
{
    int passed = 0, ran = 0;

#define CHECK(cond) do { ran++; if (cond) passed++; \
    else printf("FAIL: %s\n", #cond); } while (0)

    CHECK(area((struct rect){2, 3}) == 6);
    CHECK(area((struct rect){0, 7}) == 0);
    CHECK(biggest(A, 3) == 1);
    CHECK(biggest(B, 2) == 0);
    CHECK(biggest(C, 3) == 2);
    CHECK(biggest(A, 1) == 0);

    printf("Passed %d/%d tests\n", passed, ran);
    return 0;
}`,
    tests: 6,
    hints: ["The area uses two members: `r.w * r.h`.", "Start with `best = 0` and compare every later rectangle with it.", "Use `>` and not `>=`, so the first of two equal areas stays."],
    solution: String.raw`#include <stdio.h>

struct rect { int w; int h; };

int area(struct rect r)
{
    return r.w * r.h;
}

int biggest(const struct rect list[], int n)
{
    int best = 0;
    for (int i = 1; i < n; i++)
        if (area(list[i]) > area(list[best]))
            best = i;
    return best;
}

static const struct rect A[] = { {1, 1}, {4, 2}, {2, 4} };
static const struct rect B[] = { {5, 5}, {1, 2} };
static const struct rect C[] = { {0, 9}, {1, 1}, {3, 3} };

int main(void)
{
    int passed = 0, ran = 0;

#define CHECK(cond) do { ran++; if (cond) passed++; \
    else printf("FAIL: %s\n", #cond); } while (0)

    CHECK(area((struct rect){2, 3}) == 6);
    CHECK(area((struct rect){0, 7}) == 0);
    CHECK(biggest(A, 3) == 1);
    CHECK(biggest(B, 2) == 0);
    CHECK(biggest(C, 3) == 2);
    CHECK(biggest(A, 1) == 0);

    printf("Passed %d/%d tests\n", passed, ran);
    return 0;
}`,
    complexity: "O(n) time, O(1) space",
    explain: "Keep the index of the best one, not its area. From the index you can get everything else."
  },
  { id: "structenum-2", title: "Count the coins", difficulty: "Easy",
    statement: "Each coin is an enum value: `ONE`, `FIVE` or `TEN`. Write `int value(enum coin c)` returning 1, 5 or 10, and `int total(const enum coin purse[], int n)` returning the sum of the values.",
    examples: [{"input": "TEN", "output": "10"}, {"input": "{ONE, FIVE, TEN}", "output": "16"}],
    constraints: ["`0 <= n <= 1000`"],
    starter: String.raw`#include <stdio.h>

enum coin { ONE, FIVE, TEN };

int value(enum coin c)
{
    /* TODO: a switch is neat here */
    (void)c;
    return 0;
}

int total(const enum coin purse[], int n)
{
    /* TODO */
    (void)purse;
    (void)n;
    return 0;
}

static const enum coin P[] = { ONE, FIVE, TEN, TEN };

int main(void)
{
    int passed = 0, ran = 0;

#define CHECK(cond) do { ran++; if (cond) passed++; \
    else printf("FAIL: %s\n", #cond); } while (0)

    CHECK(value(ONE) == 1);
    CHECK(value(FIVE) == 5);
    CHECK(value(TEN) == 10);
    CHECK(total(P, 0) == 0);
    CHECK(total(P, 3) == 16);
    CHECK(total(P, 4) == 26);

    printf("Passed %d/%d tests\n", passed, ran);
    return 0;
}`,
    tests: 6,
    hints: ["The enum values are 0, 1, 2. They are labels, not money.", "Write a `switch` with one `case` for each coin.", "`total` adds `value(purse[i])` in a loop."],
    solution: String.raw`#include <stdio.h>

enum coin { ONE, FIVE, TEN };

int value(enum coin c)
{
    switch (c) {
    case ONE:  return 1;
    case FIVE: return 5;
    case TEN:  return 10;
    }
    return 0;
}

int total(const enum coin purse[], int n)
{
    int sum = 0;
    for (int i = 0; i < n; i++)
        sum += value(purse[i]);
    return sum;
}

static const enum coin P[] = { ONE, FIVE, TEN, TEN };

int main(void)
{
    int passed = 0, ran = 0;

#define CHECK(cond) do { ran++; if (cond) passed++; \
    else printf("FAIL: %s\n", #cond); } while (0)

    CHECK(value(ONE) == 1);
    CHECK(value(FIVE) == 5);
    CHECK(value(TEN) == 10);
    CHECK(total(P, 0) == 0);
    CHECK(total(P, 3) == 16);
    CHECK(total(P, 4) == 26);

    printf("Passed %d/%d tests\n", passed, ran);
    return 0;
}`,
    complexity: "O(n) time, O(1) space",
    explain: "The number behind an enum name is only a label. A function turns the label into what it means."
  },
  { id: "structenum-3", title: "A robot on a grid", difficulty: "Medium",
    statement: "A robot has `x`, `y` and a direction. Write `struct robot turn_right(struct robot r)` and `struct robot walk(struct robot r, const char *cmd)`. In `cmd`, `R` turns right and `F` moves one step forward. North increases `y`, east increases `x`. Return the new robot.",
    examples: [{"input": "start (0,0) NORTH, \"FRF\"", "output": "(1,1) EAST"}],
    constraints: ["`cmd` holds only `R` and `F`"],
    starter: String.raw`#include <stdio.h>

enum dir { NORTH, EAST, SOUTH, WEST };
struct robot { int x; int y; enum dir d; };

struct robot turn_right(struct robot r)
{
    /* TODO: WEST goes back to NORTH */
    return r;
}

struct robot walk(struct robot r, const char *cmd)
{
    /* TODO */
    (void)cmd;
    return r;
}

static int at(struct robot r, int x, int y, enum dir d)
{
    return r.x == x && r.y == y && r.d == d;
}

int main(void)
{
    int passed = 0, ran = 0;

#define CHECK(cond) do { ran++; if (cond) passed++; \
    else printf("FAIL: %s\n", #cond); } while (0)

    CHECK(at(turn_right((struct robot){0, 0, NORTH}), 0, 0, EAST));
    CHECK(at(turn_right((struct robot){0, 0, WEST}), 0, 0, NORTH));
    CHECK(at(walk((struct robot){0, 0, NORTH}, ""), 0, 0, NORTH));
    CHECK(at(walk((struct robot){0, 0, NORTH}, "FRF"), 1, 1, EAST));
    CHECK(at(walk((struct robot){0, 0, NORTH}, "RRFF"), 0, -2, SOUTH));
    CHECK(at(walk((struct robot){2, 2, WEST}, "FF"), 0, 2, WEST));
    CHECK(at(walk((struct robot){0, 0, NORTH}, "FRFRFRF"), 0, 0, WEST));

    printf("Passed %d/%d tests\n", passed, ran);
    return 0;
}`,
    tests: 7,
    hints: ["The four directions are 0, 1, 2, 3. Turning right adds 1.", "`(r.d + 1) % 4` wraps `WEST` back to `NORTH`.", "Because `r` is a copy, assign the result: `r = turn_right(r);`."],
    solution: String.raw`#include <stdio.h>

enum dir { NORTH, EAST, SOUTH, WEST };
struct robot { int x; int y; enum dir d; };

struct robot turn_right(struct robot r)
{
    r.d = (enum dir)((r.d + 1) % 4);
    return r;
}

struct robot walk(struct robot r, const char *cmd)
{
    for (int i = 0; cmd[i] != '\0'; i++) {
        if (cmd[i] == 'R') {
            r = turn_right(r);
        } else if (r.d == NORTH) {
            r.y++;
        } else if (r.d == EAST) {
            r.x++;
        } else if (r.d == SOUTH) {
            r.y--;
        } else {
            r.x--;
        }
    }
    return r;
}

static int at(struct robot r, int x, int y, enum dir d)
{
    return r.x == x && r.y == y && r.d == d;
}

int main(void)
{
    int passed = 0, ran = 0;

#define CHECK(cond) do { ran++; if (cond) passed++; \
    else printf("FAIL: %s\n", #cond); } while (0)

    CHECK(at(turn_right((struct robot){0, 0, NORTH}), 0, 0, EAST));
    CHECK(at(turn_right((struct robot){0, 0, WEST}), 0, 0, NORTH));
    CHECK(at(walk((struct robot){0, 0, NORTH}, ""), 0, 0, NORTH));
    CHECK(at(walk((struct robot){0, 0, NORTH}, "FRF"), 1, 1, EAST));
    CHECK(at(walk((struct robot){0, 0, NORTH}, "RRFF"), 0, -2, SOUTH));
    CHECK(at(walk((struct robot){2, 2, WEST}, "FF"), 0, 2, WEST));
    CHECK(at(walk((struct robot){0, 0, NORTH}, "FRFRFRF"), 0, 0, WEST));

    printf("Passed %d/%d tests\n", passed, ran);
    return 0;
}`,
    complexity: "O(n) time, O(1) space",
    explain: "The struct carries the whole state of the robot, so functions can take it, change their copy and hand it back."
  }
]);
