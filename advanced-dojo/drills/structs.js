Dojo.drills("structs", {
  intro: "Structs are how C carries records through LeetCode problems: intervals, points, value-plus-index pairs, tree and list nodes, and the state of every \"Design a ...\" problem. Writing a struct, a `qsort` comparator and `p->field` code without thinking is what makes those problems quick in C.",
  map: [
    { concept: "Array of structs sorted with `qsort` and a comparator on one member",
      pattern: "Sort then sweep (intervals)",
      problems: ["56. Merge Intervals", "435. Non-overlapping Intervals", "452. Minimum Number of Arrows to Burst Balloons"],
      move: "Write `int cmp(const void *a, const void *b)` that casts to `const struct interval *` and compares `->start`, then call `qsort(iv, n, sizeof *iv, cmp)`." },
    { concept: "A small struct that keeps a value together with its original index",
      pattern: "Sort while remembering positions",
      problems: ["1. Two Sum", "1365. How Many Numbers Are Smaller Than the Current Number", "506. Relative Ranks"],
      move: "Fill `struct vi { int val; int idx; } p[n];` with `p[i] = (struct vi){ a[i], i };`, sort by `val`, and read the answer back through `p[k].idx`." },
    { concept: "A struct as a geometric point",
      pattern: "Geometry with integer math",
      problems: ["1232. Check If It Is a Straight Line", "973. K Closest Points to Origin", "149. Max Points on a Line"],
      move: "Pass `const struct point *p` and compute with `p[i].x - p[0].x` instead of carrying two parallel arrays." },
    { concept: "A struct that holds a data structure's state, used through a pointer",
      pattern: "Design problems (`typedef struct {...} MinStack;`)",
      problems: ["155. Min Stack", "232. Implement Queue using Stacks", "622. Design Circular Queue"],
      move: "Every operation takes `MinStack *obj` and works only through `obj->top`, `obj->data[...]`, so the state lives in one place." },
    { concept: "Self-referential struct with a pointer member",
      pattern: "Trees and lists (`struct TreeNode`, `struct ListNode`)",
      problems: ["104. Maximum Depth of Binary Tree", "226. Invert Binary Tree", "206. Reverse Linked List"],
      move: "Read `root->left->val` as \"follow `left`, then take `val`\", and test `root == NULL` before every arrow." }
  ],
  drills: [
    { id: "structs-d1",
      title: "Interval comparator for qsort",
      minutes: 4,
      prompt: "Declare `struct interval { int start, end; };` and write `int cmp_interval(const void *a, const void *b)` for `qsort`: order by `start` ascending, and by `end` ascending when the starts are equal. Do not compute `x - y` (it can overflow). Sort a small array with `qsort` in `main`, check the order and print `OK`. This comparator is step one of 56. Merge Intervals, 435. Non-overlapping Intervals and 452. Minimum Number of Arrows to Burst Balloons.",
      solution: String.raw`#include <stdio.h>
#include <stdlib.h>
#include <limits.h>

struct interval { int start, end; };

int cmp_interval(const void *a, const void *b)
{
    const struct interval *x = a;
    const struct interval *y = b;
    if (x->start != y->start)
        return (x->start > y->start) - (x->start < y->start);
    return (x->end > y->end) - (x->end < y->end);
}

int main(void)
{
    struct interval iv[] = { {8, 10}, {1, 3}, {2, 6}, {1, 2}, {INT_MIN, 0}, {INT_MAX, INT_MAX} };
    struct interval want[] = { {INT_MIN, 0}, {1, 2}, {1, 3}, {2, 6}, {8, 10}, {INT_MAX, INT_MAX} };
    size_t n = sizeof iv / sizeof iv[0];
    qsort(iv, n, sizeof *iv, cmp_interval);
    int ok = 1;
    for (size_t i = 0; i < n; i++)
        if (iv[i].start != want[i].start || iv[i].end != want[i].end)
            ok = 0;
    puts(ok ? "OK" : "FAIL");
    return !ok;
}`,
      tip: "Assigning the `const void *` to a `const struct interval *` needs no cast in C. The `(x > y) - (x < y)` idiom returns -1, 0 or 1 and never overflows, unlike `x->start - y->start` with `INT_MIN` in the data." },
    { id: "structs-d2",
      title: "Sort values but keep their original indexes",
      minutes: 6,
      prompt: "Declare `struct vi { int val; int idx; };` and write `void sort_with_index(const int *a, int n, struct vi *out)`: fill `out[i]` with `a[i]` and `i`, then sort `out` by `val` ascending, ties by `idx` ascending, using `qsort`. In `main`, use it to answer 1365. How Many Numbers Are Smaller Than the Current Number for `{8, 1, 2, 2, 3}` (expected `{4, 0, 1, 1, 3}`): walk the sorted pairs and, for each, write the count of strictly smaller values to `ans[out[k].idx]`. Print `OK` if it matches.",
      solution: String.raw`#include <stdio.h>
#include <stdlib.h>

struct vi { int val; int idx; };

static int cmp_vi(const void *a, const void *b)
{
    const struct vi *x = a;
    const struct vi *y = b;
    if (x->val != y->val)
        return (x->val > y->val) - (x->val < y->val);
    return (x->idx > y->idx) - (x->idx < y->idx);
}

void sort_with_index(const int *a, int n, struct vi *out)
{
    for (int i = 0; i < n; i++)
        out[i] = (struct vi){ a[i], i };
    qsort(out, (size_t)n, sizeof *out, cmp_vi);
}

int main(void)
{
    int a[] = {8, 1, 2, 2, 3};
    int want[] = {4, 0, 1, 1, 3};
    enum { N = 5 };
    struct vi s[N];
    int ans[N];
    sort_with_index(a, N, s);
    for (int k = 0; k < N; k++) {
        int first = k;
        while (first > 0 && s[first - 1].val == s[k].val)
            first--;
        ans[s[k].idx] = first;      /* sorted position of the first equal value */
    }
    int ok = 1;
    for (int i = 0; i < N; i++)
        if (ans[i] != want[i])
            ok = 0;
    puts(ok ? "OK" : "FAIL");
    return !ok;
}`,
      tip: "Sorting destroys positions, so carry the position inside the record. The compound literal `(struct vi){ a[i], i }` fills a struct in one line; the same pairs power the sort-based solution of 1. Two Sum, where you must return the original indexes." },
    { id: "structs-d3",
      title: "Circular queue in a struct",
      minutes: 8,
      prompt: "Write a fixed-capacity ring buffer: `#define CAP 4`, `struct ring { int buf[CAP]; size_t head; size_t count; };`, plus `void rq_init(struct ring *q)`, `bool rq_push(struct ring *q, int v)` (false when full) and `bool rq_pop(struct ring *q, int *out)` (false when empty, oldest value first). Use `(q->head + q->count) % CAP` for the tail. In `main`, fill it, overflow it, drain it, wrap around, and print `OK`. This is 622. Design Circular Queue, and the same struct you use for a UART receive buffer on the STM32.",
      solution: String.raw`#include <stdbool.h>
#include <stddef.h>
#include <stdio.h>

#define CAP 4

struct ring { int buf[CAP]; size_t head; size_t count; };

void rq_init(struct ring *q)
{
    q->head = 0;
    q->count = 0;
}

bool rq_push(struct ring *q, int v)
{
    if (q->count == CAP)
        return false;
    q->buf[(q->head + q->count) % CAP] = v;
    q->count++;
    return true;
}

bool rq_pop(struct ring *q, int *out)
{
    if (q->count == 0)
        return false;
    *out = q->buf[q->head];
    q->head = (q->head + 1) % CAP;
    q->count--;
    return true;
}

int main(void)
{
    struct ring q;
    int v = 0, ok = 1;
    rq_init(&q);
    ok &= !rq_pop(&q, &v);
    for (int i = 1; i <= 4; i++)
        ok &= rq_push(&q, i);
    ok &= !rq_push(&q, 5);                     /* full */
    ok &= rq_pop(&q, &v) && v == 1;
    ok &= rq_pop(&q, &v) && v == 2;
    ok &= rq_push(&q, 5) && rq_push(&q, 6);    /* wraps around */
    for (int want = 3; want <= 6; want++)
        ok &= rq_pop(&q, &v) && v == want;
    ok &= !rq_pop(&q, &v) && q.count == 0;
    puts(ok ? "OK" : "FAIL");
    return !ok;
}`,
      tip: "Keeping `count` instead of a separate tail removes the classic full-versus-empty ambiguity of `head == tail`. All state goes through `q->`, so the same code works for any number of queues, which is exactly how LeetCode's `MyCircularQueue *obj` functions are shaped." }
  ]
});
