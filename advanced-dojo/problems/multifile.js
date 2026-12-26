Dojo.problems("multifile", [
  { id: "multifile-1", title: "A stack module", difficulty: "Easy",
    statement: "Below the declarations, write `push` and `pop` for a small stack of ints (`size` is given). `push` returns 1 on success and 0 when the stack is full (8 items). `pop` returns -1 when it is empty. Keep the storage `static`.",
    examples: [{"input": "push 3, push 4, pop", "output": "4"}],
    constraints: ["Capacity is 8", "Stored values are never negative"],
    starter: String.raw`#include <stdio.h>

/* stack.h */
int push(int v);
int pop(void);
int size(void);

/* stack.c */
#define CAP 8

static int items[CAP];
static int count;

int push(int v)
{
    /* TODO: return 1 on success, 0 if full */
    (void)v;
    (void)items;
    return 0;
}

int pop(void)
{
    /* TODO */
    return -1;
}

int size(void)
{
    return count;
}

static int fill(int n)
{
    int ok = 0;
    for (int i = 0; i < n; i++)
        ok += push(i);
    return ok;
}

int main(void)
{
    int passed = 0, ran = 0;

#define CHECK(cond) do { ran++; if (cond) passed++; \
    else printf("FAIL: %s\n", #cond); } while (0)

    CHECK(pop() == -1);
    CHECK(push(3) == 1);
    CHECK(push(4) == 1);
    CHECK(size() == 2);
    CHECK(pop() == 4);
    CHECK(pop() == 3);
    CHECK(fill(10) == 8);
    CHECK(pop() == 7);

    printf("Passed %d/%d tests\n", passed, ran);
    return 0;
}`,
    tests: 8,
    hints: ["`count` is both the number of items and the next free place.", "Push: store at `items[count]`, then add one.", "Pop: take one off `count` first, then read."],
    solution: String.raw`#include <stdio.h>

/* stack.h */
int push(int v);
int pop(void);
int size(void);

/* stack.c */
#define CAP 8

static int items[CAP];
static int count;

int push(int v)
{
    if (count == CAP)
        return 0;
    items[count++] = v;
    return 1;
}

int pop(void)
{
    if (count == 0)
        return -1;
    return items[--count];
}

int size(void)
{
    return count;
}

static int fill(int n)
{
    int ok = 0;
    for (int i = 0; i < n; i++)
        ok += push(i);
    return ok;
}

int main(void)
{
    int passed = 0, ran = 0;

#define CHECK(cond) do { ran++; if (cond) passed++; \
    else printf("FAIL: %s\n", #cond); } while (0)

    CHECK(pop() == -1);
    CHECK(push(3) == 1);
    CHECK(push(4) == 1);
    CHECK(size() == 2);
    CHECK(pop() == 4);
    CHECK(pop() == 3);
    CHECK(fill(10) == 8);
    CHECK(pop() == 7);

    printf("Passed %d/%d tests\n", passed, ran);
    return 0;
}`,
    complexity: "O(1) per call",
    explain: "The caller sees three function names and nothing else. You could change the array for something else and no caller would notice."
  },
  { id: "multifile-2", title: "A temperature module", difficulty: "Easy",
    statement: "Write the two functions promised by the header part: `c_to_f` and `f_to_c`, using whole numbers. Use `F = C * 9 / 5 + 32` and `C = (F - 32) * 5 / 9`.",
    examples: [{"input": "c_to_f(100)", "output": "212"}, {"input": "f_to_c(32)", "output": "0"}],
    constraints: ["`-100 <= input <= 1000`"],
    starter: String.raw`#include <stdio.h>

/* temp.h */
int c_to_f(int c);
int f_to_c(int f);

/* temp.c */
int c_to_f(int c)
{
    /* TODO */
    return c;
}

int f_to_c(int f)
{
    /* TODO */
    return f;
}


int main(void)
{
    int passed = 0, ran = 0;

#define CHECK(cond) do { ran++; if (cond) passed++; \
    else printf("FAIL: %s\n", #cond); } while (0)

    CHECK(c_to_f(0) == 32);
    CHECK(c_to_f(100) == 212);
    CHECK(c_to_f(-40) == -40);
    CHECK(f_to_c(32) == 0);
    CHECK(f_to_c(212) == 100);
    CHECK(f_to_c(-40) == -40);

    printf("Passed %d/%d tests\n", passed, ran);
    return 0;
}`,
    tests: 6,
    hints: ["Multiply before you divide.", "`9 / 5` on its own is 1 in whole numbers.", "Subtract 32 first, inside brackets."],
    solution: String.raw`#include <stdio.h>

/* temp.h */
int c_to_f(int c);
int f_to_c(int f);

/* temp.c */
int c_to_f(int c)
{
    return c * 9 / 5 + 32;
}

int f_to_c(int f)
{
    return (f - 32) * 5 / 9;
}


int main(void)
{
    int passed = 0, ran = 0;

#define CHECK(cond) do { ran++; if (cond) passed++; \
    else printf("FAIL: %s\n", #cond); } while (0)

    CHECK(c_to_f(0) == 32);
    CHECK(c_to_f(100) == 212);
    CHECK(c_to_f(-40) == -40);
    CHECK(f_to_c(32) == 0);
    CHECK(f_to_c(212) == 100);
    CHECK(f_to_c(-40) == -40);

    printf("Passed %d/%d tests\n", passed, ran);
    return 0;
}`,
    complexity: "O(1)",
    explain: "The definitions must match the declarations. When a header is included in its own `.c` file, the compiler checks that for you."
  },
  { id: "multifile-3", title: "A ticket machine", difficulty: "Medium",
    statement: "Write a module that hands out ticket numbers. `take()` returns 1, 2, 3 and so on. `serve()` returns the oldest number still waiting and removes it, or 0 if no one is waiting. `waiting()` says how many are waiting.",
    examples: [{"input": "take, take, serve", "output": "1"}],
    constraints: ["At most 1000000 tickets"],
    starter: String.raw`#include <stdio.h>

/* tickets.h */
int take(void);
int serve(void);
int waiting(void);

/* tickets.c */
static int last;    /* newest ticket given out */
static int served;  /* newest ticket served    */

int take(void)
{
    /* TODO */
    return last;
}

int serve(void)
{
    /* TODO */
    return served;
}

int waiting(void)
{
    /* TODO */
    return 0;
}


int main(void)
{
    int passed = 0, ran = 0;

#define CHECK(cond) do { ran++; if (cond) passed++; \
    else printf("FAIL: %s\n", #cond); } while (0)

    CHECK(serve() == 0);
    CHECK(take() == 1);
    CHECK(take() == 2);
    CHECK(waiting() == 2);
    CHECK(serve() == 1);
    CHECK(take() == 3);
    CHECK(serve() == 2);
    CHECK(serve() == 3);
    CHECK(serve() == 0);
    CHECK(waiting() == 0);

    printf("Passed %d/%d tests\n", passed, ran);
    return 0;
}`,
    tests: 10,
    hints: ["Two counters are enough. No array is needed.", "People waiting is `last - served`.", "When the two counters are equal, the queue is empty."],
    solution: String.raw`#include <stdio.h>

/* tickets.h */
int take(void);
int serve(void);
int waiting(void);

/* tickets.c */
static int last;    /* newest ticket given out */
static int served;  /* newest ticket served    */

int take(void)
{
    return ++last;
}

int serve(void)
{
    if (served == last)
        return 0;
    return ++served;
}

int waiting(void)
{
    return last - served;
}


int main(void)
{
    int passed = 0, ran = 0;

#define CHECK(cond) do { ran++; if (cond) passed++; \
    else printf("FAIL: %s\n", #cond); } while (0)

    CHECK(serve() == 0);
    CHECK(take() == 1);
    CHECK(take() == 2);
    CHECK(waiting() == 2);
    CHECK(serve() == 1);
    CHECK(take() == 3);
    CHECK(serve() == 2);
    CHECK(serve() == 3);
    CHECK(serve() == 0);
    CHECK(waiting() == 0);

    printf("Passed %d/%d tests\n", passed, ran);
    return 0;
}`,
    complexity: "O(1) per call, O(1) space",
    explain: "Because tickets come out in order, a queue of them is just two numbers. Hiding them as `static` means no other file can jump the line."
  }
]);
