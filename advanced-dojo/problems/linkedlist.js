Dojo.problems("linkedlist", [
  { id: "linkedlist-1", title: "Merge two sorted lists", difficulty: "Easy",
    statement: "You are given the heads of two singly linked lists `a` and `b`, each sorted ascending. **Splice** them into one sorted list and return its head. Do not allocate any new nodes and do not copy values: relink the existing nodes by changing their `next` pointers. Either list may be empty (`NULL`).",
    examples: [
      { input: "a = 1 -> 2 -> 4, b = 1 -> 3 -> 4", output: "1 -> 1 -> 2 -> 3 -> 4 -> 4" },
      { input: "a = (empty), b = 0", output: "0" },
      { input: "a = (empty), b = (empty)", output: "(empty)" }
    ],
    constraints: ["`0 <= length of each list <= 50`", "`-100 <= val <= 100`", "Both lists are sorted ascending", "No `malloc`: reuse the nodes"],
    starter: String.raw`#include <stdio.h>
#include <stdlib.h>

struct node {
    int val;
    struct node *next;
};

/* Splice two sorted lists into one sorted list; return its head. */
struct node *merge_lists(struct node *a, struct node *b)
{
    /* TODO: struct node *head = NULL, **tail = &head; ... */
    (void)a; (void)b;
    return NULL;
}

/* ---- test helpers ---- */
static struct node *build(const int *v, int n, struct node **all, int *nall)
{
    struct node *head = NULL, **pp = &head;
    for (int i = 0; i < n; i++) {
        struct node *nd = malloc(sizeof *nd);
        if (nd == NULL)
            exit(1);
        nd->val = v[i];
        nd->next = NULL;
        *pp = nd;
        pp = &nd->next;
        all[(*nall)++] = nd;            /* remember every node for freeing */
    }
    return head;
}

static int equals(const struct node *p, const int *v, int n)
{
    for (int i = 0; i < n; i++, p = p->next)
        if (p == NULL || p->val != v[i])
            return 0;
    return p == NULL;
}

static int passed = 0, total = 0;

static void check(const char *name, const int *a, int na,
                  const int *b, int nb, const int *want, int nw)
{
    struct node *all[128];
    int nall = 0;
    struct node *la = build(a, na, all, &nall);
    struct node *lb = build(b, nb, all, &nall);
    struct node *m = merge_lists(la, lb);
    total++;
    if (equals(m, want, nw))
        passed++;
    else
        printf("FAIL %s\n", name);
    for (int i = 0; i < nall; i++)      /* free by record, not by walking */
        free(all[i]);
}

int main(void)
{
    int a1[] = {1, 2, 4}, b1[] = {1, 3, 4}, w1[] = {1, 1, 2, 3, 4, 4};
    check("example", a1, 3, b1, 3, w1, 6);

    int b2[] = {0}, w2[] = {0};
    check("a empty", NULL, 0, b2, 1, w2, 1);

    int a3[] = {5, 6}, w3[] = {5, 6};
    check("b empty", a3, 2, NULL, 0, w3, 2);

    check("both empty", NULL, 0, NULL, 0, NULL, 0);

    int a5[] = {1, 2, 3}, b5[] = {4, 5, 6}, w5[] = {1, 2, 3, 4, 5, 6};
    check("a then b", a5, 3, b5, 3, w5, 6);

    int a6[] = {7, 8}, b6[] = {1, 2, 3}, w6[] = {1, 2, 3, 7, 8};
    check("b then a", a6, 2, b6, 3, w6, 5);

    int a7[] = {-5, 0, 5}, b7[] = {-10, -5, 10}, w7[] = {-10, -5, -5, 0, 5, 10};
    check("negatives", a7, 3, b7, 3, w7, 6);

    int a8[] = {2, 2, 2}, b8[] = {2}, w8[] = {2, 2, 2, 2};
    check("all equal", a8, 3, b8, 1, w8, 4);

    printf("Passed %d/%d tests\n", passed, total);
    return 0;
}`,
    tests: 8,
    hints: [
      "Keep `struct node **tail = &head;`: it always points at the link where the next node must be hung (first `head` itself, later some node's `next`).",
      "While both lists are non-empty: pick the smaller front node, write `*tail = that node`, advance that list, then `tail = &(*tail)->next;`.",
      "When one list runs out, the other is already sorted and linked: `*tail = a ? a : b;` attaches all of it in one step."
    ],
    solution: String.raw`#include <stdio.h>
#include <stdlib.h>

struct node {
    int val;
    struct node *next;
};

/* Splice two sorted lists into one sorted list; return its head. */
struct node *merge_lists(struct node *a, struct node *b)
{
    struct node *head = NULL;
    struct node **tail = &head;          /* the link to fill next */

    while (a != NULL && b != NULL) {
        if (a->val <= b->val) {
            *tail = a;
            a = a->next;
        } else {
            *tail = b;
            b = b->next;
        }
        tail = &(*tail)->next;
    }
    *tail = (a != NULL) ? a : b;         /* hang the leftover run */
    return head;
}

/* ---- test helpers ---- */
static struct node *build(const int *v, int n, struct node **all, int *nall)
{
    struct node *head = NULL, **pp = &head;
    for (int i = 0; i < n; i++) {
        struct node *nd = malloc(sizeof *nd);
        if (nd == NULL)
            exit(1);
        nd->val = v[i];
        nd->next = NULL;
        *pp = nd;
        pp = &nd->next;
        all[(*nall)++] = nd;            /* remember every node for freeing */
    }
    return head;
}

static int equals(const struct node *p, const int *v, int n)
{
    for (int i = 0; i < n; i++, p = p->next)
        if (p == NULL || p->val != v[i])
            return 0;
    return p == NULL;
}

static int passed = 0, total = 0;

static void check(const char *name, const int *a, int na,
                  const int *b, int nb, const int *want, int nw)
{
    struct node *all[128];
    int nall = 0;
    struct node *la = build(a, na, all, &nall);
    struct node *lb = build(b, nb, all, &nall);
    struct node *m = merge_lists(la, lb);
    total++;
    if (equals(m, want, nw))
        passed++;
    else
        printf("FAIL %s\n", name);
    for (int i = 0; i < nall; i++)      /* free by record, not by walking */
        free(all[i]);
}

int main(void)
{
    int a1[] = {1, 2, 4}, b1[] = {1, 3, 4}, w1[] = {1, 1, 2, 3, 4, 4};
    check("example", a1, 3, b1, 3, w1, 6);

    int b2[] = {0}, w2[] = {0};
    check("a empty", NULL, 0, b2, 1, w2, 1);

    int a3[] = {5, 6}, w3[] = {5, 6};
    check("b empty", a3, 2, NULL, 0, w3, 2);

    check("both empty", NULL, 0, NULL, 0, NULL, 0);

    int a5[] = {1, 2, 3}, b5[] = {4, 5, 6}, w5[] = {1, 2, 3, 4, 5, 6};
    check("a then b", a5, 3, b5, 3, w5, 6);

    int a6[] = {7, 8}, b6[] = {1, 2, 3}, w6[] = {1, 2, 3, 7, 8};
    check("b then a", a6, 2, b6, 3, w6, 5);

    int a7[] = {-5, 0, 5}, b7[] = {-10, -5, 10}, w7[] = {-10, -5, -5, 0, 5, 10};
    check("negatives", a7, 3, b7, 3, w7, 6);

    int a8[] = {2, 2, 2}, b8[] = {2}, w8[] = {2, 2, 2, 2};
    check("all equal", a8, 3, b8, 1, w8, 4);

    printf("Passed %d/%d tests\n", passed, total);
    return 0;
}`,
    complexity: "O(na + nb) time, O(1) extra space",
    explain: "This is the list version of merging two sorted arrays, but nothing is copied: each step unhooks the smaller front node and hangs it on the result. The `struct node **tail` idiom from the lesson removes the usual special case for the first node. `tail` starts at `&head`, so the first `*tail = a` sets `head`; after that it points at the last node's `next` field. Read `tail = &(*tail)->next;` as: move to the link inside the node we just attached. When one list is empty the other is already a sorted, `NULL`-terminated chain, so one assignment finishes the job instead of a loop. Using `<=` keeps equal values in their original order (stable). A seasoned reader notices the test harness too: after splicing, the nodes belong to one list, so main frees them from a record of every node it built, never by walking both original heads (that would double free)." },

  { id: "linkedlist-2", title: "Remove the nth node from the end", difficulty: "Medium",
    statement: "Given a list and an int `n`, remove the `n`-th node **from the end** (n = 1 is the last node) and `free` it. Do it in **one pass** using two pointers with a gap of `n` nodes between them. The function takes `struct node **head` so it can remove the first node too.",
    examples: [
      { input: "head = 1 -> 2 -> 3 -> 4 -> 5, n = 2", output: "1 -> 2 -> 3 -> 5" },
      { input: "head = 1, n = 1", output: "(empty)" },
      { input: "head = 1 -> 2, n = 2", output: "2", explain: "Removing the head: the caller's head must change." }
    ],
    constraints: ["`1 <= length <= 30`", "`1 <= n <= length`", "`0 <= val <= 100`"],
    starter: String.raw`#include <stdio.h>
#include <stdlib.h>

struct node {
    int val;
    struct node *next;
};

/* Unlink and free the n-th node from the end (n = 1 is the last). */
void remove_nth_from_end(struct node **head, int n)
{
    /* TODO: move a fast pointer n nodes ahead, then walk both */
    (void)head; (void)n;
}

/* ---- test helpers ---- */
static struct node *build(const int *v, int n)
{
    struct node *head = NULL, **pp = &head;
    for (int i = 0; i < n; i++) {
        struct node *nd = malloc(sizeof *nd);
        if (nd == NULL)
            exit(1);
        nd->val = v[i];
        nd->next = NULL;
        *pp = nd;
        pp = &nd->next;
    }
    return head;
}

static void free_list(struct node *p)
{
    while (p != NULL) {
        struct node *next = p->next;    /* save before free */
        free(p);
        p = next;
    }
}

static int equals(const struct node *p, const int *v, int n)
{
    for (int i = 0; i < n; i++, p = p->next)
        if (p == NULL || p->val != v[i])
            return 0;
    return p == NULL;
}

static int passed = 0, total = 0;

static void check(const char *name, const int *v, int len, int n,
                  const int *want, int nw)
{
    struct node *list = build(v, len);
    remove_nth_from_end(&list, n);
    total++;
    if (equals(list, want, nw))
        passed++;
    else
        printf("FAIL %s\n", name);
    free_list(list);
}

int main(void)
{
    int five[] = {1, 2, 3, 4, 5};
    int w1[] = {1, 2, 3, 5};
    int w2[] = {2, 3, 4, 5};
    int w3[] = {1, 2, 3, 4};
    int one[] = {1};
    int two[] = {1, 2}, w5[] = {1}, w6[] = {2};
    int sev[] = {7, 7, 7}, w7[] = {7, 7};
    int ten[] = {0, 1, 2, 3, 4, 5, 6, 7, 8, 9}, w8[] = {0, 1, 2, 3, 4, 5, 7, 8, 9};

    check("example", five, 5, 2, w1, 4);
    check("remove head", five, 5, 5, w2, 4);
    check("remove tail", five, 5, 1, w3, 4);
    check("only node", one, 1, 1, NULL, 0);
    check("pair, last", two, 2, 1, w5, 1);
    check("pair, first", two, 2, 2, w6, 1);
    check("equal values", sev, 3, 2, w7, 2);
    check("ten, n = 4", ten, 10, 4, w8, 9);

    printf("Passed %d/%d tests\n", passed, total);
    return 0;
}`,
    tests: 8,
    hints: [
      "Move a `fast` pointer `n` nodes from the head. Now `fast` is exactly `n` nodes ahead of the start.",
      "Walk a `struct node **pp = head;` and `fast` together until `fast` is `NULL`. `*pp` is then the node to remove, and `pp` is the link that points at it.",
      "Unlink and free: `struct node *dead = *pp; *pp = dead->next; free(dead);`. Because `pp` can be `head` itself, removing the first node needs no special case."
    ],
    solution: String.raw`#include <stdio.h>
#include <stdlib.h>

struct node {
    int val;
    struct node *next;
};

/* Unlink and free the n-th node from the end (n = 1 is the last). */
void remove_nth_from_end(struct node **head, int n)
{
    struct node *fast = *head;
    for (int i = 0; i < n; i++)          /* open a gap of n nodes */
        fast = fast->next;

    struct node **pp = head;             /* link pointing at the victim */
    while (fast != NULL) {
        fast = fast->next;
        pp = &(*pp)->next;
    }

    struct node *dead = *pp;
    *pp = dead->next;                    /* unlink */
    free(dead);
}

/* ---- test helpers ---- */
static struct node *build(const int *v, int n)
{
    struct node *head = NULL, **pp = &head;
    for (int i = 0; i < n; i++) {
        struct node *nd = malloc(sizeof *nd);
        if (nd == NULL)
            exit(1);
        nd->val = v[i];
        nd->next = NULL;
        *pp = nd;
        pp = &nd->next;
    }
    return head;
}

static void free_list(struct node *p)
{
    while (p != NULL) {
        struct node *next = p->next;    /* save before free */
        free(p);
        p = next;
    }
}

static int equals(const struct node *p, const int *v, int n)
{
    for (int i = 0; i < n; i++, p = p->next)
        if (p == NULL || p->val != v[i])
            return 0;
    return p == NULL;
}

static int passed = 0, total = 0;

static void check(const char *name, const int *v, int len, int n,
                  const int *want, int nw)
{
    struct node *list = build(v, len);
    remove_nth_from_end(&list, n);
    total++;
    if (equals(list, want, nw))
        passed++;
    else
        printf("FAIL %s\n", name);
    free_list(list);
}

int main(void)
{
    int five[] = {1, 2, 3, 4, 5};
    int w1[] = {1, 2, 3, 5};
    int w2[] = {2, 3, 4, 5};
    int w3[] = {1, 2, 3, 4};
    int one[] = {1};
    int two[] = {1, 2}, w5[] = {1}, w6[] = {2};
    int sev[] = {7, 7, 7}, w7[] = {7, 7};
    int ten[] = {0, 1, 2, 3, 4, 5, 6, 7, 8, 9}, w8[] = {0, 1, 2, 3, 4, 5, 7, 8, 9};

    check("example", five, 5, 2, w1, 4);
    check("remove head", five, 5, 5, w2, 4);
    check("remove tail", five, 5, 1, w3, 4);
    check("only node", one, 1, 1, NULL, 0);
    check("pair, last", two, 2, 1, w5, 1);
    check("pair, first", two, 2, 2, w6, 1);
    check("equal values", sev, 3, 2, w7, 2);
    check("ten, n = 4", ten, 10, 4, w8, 9);

    printf("Passed %d/%d tests\n", passed, total);
    return 0;
}`,
    complexity: "O(L) time in one pass for a list of length L, O(1) space",
    explain: "You cannot index from the end of a singly linked list, but you can measure from it: put `fast` `n` nodes ahead, then move both pointers one step at a time. When `fast` falls off the end (`NULL`), the trailing pointer is exactly `n` nodes from the end. The trailing pointer here is a `struct node **pp`, a pointer to the **link**, not to the node, so when the loop stops, `*pp = dead->next;` rewrites whichever field pointed at the victim: the caller's `head` or some node's `next`. That is why removing the head is not a special case and why the function takes `struct node **`. A seasoned reader checks the order of the last three lines: save `dead`, relink, then `free`; freeing first and then reading `dead->next` would be a use-after-free. The constraint `n <= length` matters: with a bigger `n`, the first loop would dereference `NULL`." },

  { id: "linkedlist-3", title: "Find where the cycle starts", difficulty: "Medium",
    statement: "A list may have a **cycle**: the last node's `next` points back to an earlier node instead of `NULL`. Return a pointer to the node where the cycle **begins**, or `NULL` if there is no cycle. Use Floyd's tortoise and hare: O(1) extra memory, and do not modify the list.",
    examples: [
      { input: "3 -> 2 -> 0 -> -4, tail links to index 1", output: "the node with value 2 (index 1)" },
      { input: "1 -> 2, tail links to index 0", output: "the node with value 1 (index 0)" },
      { input: "1, no cycle", output: "NULL" }
    ],
    constraints: ["`0 <= length <= 10^4`", "`-10^5 <= val <= 10^5`", "O(1) extra space; the list must not be changed"],
    starter: String.raw`#include <stdio.h>
#include <stdlib.h>

struct node {
    int val;
    struct node *next;
};

/* Return the first node of the cycle, or NULL if the list has none. */
struct node *detect_cycle(struct node *head)
{
    /* TODO: slow moves 1, fast moves 2; if they meet, find the entry */
    (void)head;
    return NULL;
}

/* ---- test helpers ---- */
/* Build a list from v[0..n); if pos >= 0, link the tail to node pos.
   nodes[] receives every node so the test can find and free them. */
static struct node *build(const int *v, int n, int pos, struct node **nodes)
{
    for (int i = 0; i < n; i++) {
        nodes[i] = malloc(sizeof *nodes[i]);
        if (nodes[i] == NULL)
            exit(1);
        nodes[i]->val = v[i];
        nodes[i]->next = NULL;
        if (i > 0)
            nodes[i - 1]->next = nodes[i];
    }
    if (n > 0 && pos >= 0)
        nodes[n - 1]->next = nodes[pos];
    return n > 0 ? nodes[0] : NULL;
}

static int passed = 0, total = 0;

static void check(const char *name, const int *v, int n, int pos)
{
    struct node *nodes[32];
    struct node *head = build(v, n, pos, nodes);
    struct node *want = (pos >= 0) ? nodes[pos] : NULL;
    struct node *got = detect_cycle(head);
    total++;
    if (got == want)
        passed++;
    else
        printf("FAIL %s\n", name);
    for (int i = 0; i < n; i++)        /* a cyclic list cannot be walked to NULL */
        free(nodes[i]);
}

int main(void)
{
    int a[] = {3, 2, 0, -4};
    int b[] = {1, 2};
    int c[] = {1};
    int ten[] = {1, 2, 3, 4, 5, 6, 7, 8, 9, 10};
    int six[] = {5, 5, 5, 5, 5, 5};

    check("example", a, 4, 1);
    check("pair, back to head", b, 2, 0);
    check("single, no cycle", c, 1, -1);
    check("single, self loop", c, 1, 0);
    check("empty", NULL, 0, -1);
    check("tail self loop", ten, 10, 9);
    check("ten, no cycle", ten, 10, -1);
    check("equal values, entry 3", six, 6, 3);

    printf("Passed %d/%d tests\n", passed, total);
    return 0;
}`,
    tests: 8,
    hints: [
      "Phase 1: `slow` moves one node, `fast` two (`fast = fast->next->next`), as long as `fast` and `fast->next` are not `NULL`. If `fast` reaches the end, there is no cycle.",
      "If `slow == fast` they met inside the cycle. Compare **pointers**, not values: different nodes can hold the same value.",
      "Phase 2: put one pointer back at `head`, keep the other at the meeting point, and move both one step at a time. Where they meet is the cycle entry."
    ],
    solution: String.raw`#include <stdio.h>
#include <stdlib.h>

struct node {
    int val;
    struct node *next;
};

/* Return the first node of the cycle, or NULL if the list has none. */
struct node *detect_cycle(struct node *head)
{
    struct node *slow = head, *fast = head;

    while (fast != NULL && fast->next != NULL) {
        slow = slow->next;
        fast = fast->next->next;
        if (slow == fast) {                 /* met inside the cycle */
            struct node *p = head;
            while (p != slow) {             /* same speed: meet at entry */
                p = p->next;
                slow = slow->next;
            }
            return p;
        }
    }
    return NULL;                            /* fast hit the end */
}

/* ---- test helpers ---- */
/* Build a list from v[0..n); if pos >= 0, link the tail to node pos.
   nodes[] receives every node so the test can find and free them. */
static struct node *build(const int *v, int n, int pos, struct node **nodes)
{
    for (int i = 0; i < n; i++) {
        nodes[i] = malloc(sizeof *nodes[i]);
        if (nodes[i] == NULL)
            exit(1);
        nodes[i]->val = v[i];
        nodes[i]->next = NULL;
        if (i > 0)
            nodes[i - 1]->next = nodes[i];
    }
    if (n > 0 && pos >= 0)
        nodes[n - 1]->next = nodes[pos];
    return n > 0 ? nodes[0] : NULL;
}

static int passed = 0, total = 0;

static void check(const char *name, const int *v, int n, int pos)
{
    struct node *nodes[32];
    struct node *head = build(v, n, pos, nodes);
    struct node *want = (pos >= 0) ? nodes[pos] : NULL;
    struct node *got = detect_cycle(head);
    total++;
    if (got == want)
        passed++;
    else
        printf("FAIL %s\n", name);
    for (int i = 0; i < n; i++)        /* a cyclic list cannot be walked to NULL */
        free(nodes[i]);
}

int main(void)
{
    int a[] = {3, 2, 0, -4};
    int b[] = {1, 2};
    int c[] = {1};
    int ten[] = {1, 2, 3, 4, 5, 6, 7, 8, 9, 10};
    int six[] = {5, 5, 5, 5, 5, 5};

    check("example", a, 4, 1);
    check("pair, back to head", b, 2, 0);
    check("single, no cycle", c, 1, -1);
    check("single, self loop", c, 1, 0);
    check("empty", NULL, 0, -1);
    check("tail self loop", ten, 10, 9);
    check("ten, no cycle", ten, 10, -1);
    check("equal values, entry 3", six, 6, 3);

    printf("Passed %d/%d tests\n", passed, total);
    return 0;
}`,
    complexity: "O(L) time, O(1) space",
    explain: "If there is no cycle, `fast` runs off the end, and the loop condition `fast != NULL && fast->next != NULL` stops it before `fast->next->next` can dereference `NULL` (the `&&` short-circuits, and the order of the two tests matters). If there is a cycle, `fast` gains one node per step on `slow` once both are inside it, so they must meet. Why phase 2 finds the entry: let `a` be the distance from head to the entry, and say they meet `b` steps past the entry in a cycle of length `c`. Then `fast` went twice as far as `slow`, which gives `a + b` = a multiple of `c`, so `a` steps from the meeting point land exactly on the entry, the same number of steps it takes from the head. A seasoned reader notices that every comparison is between **pointers** (`slow == fast`, `p != slow`); comparing `->val` would be wrong when values repeat, as in the last test. The harness also teaches a point: a cyclic list never reaches `NULL`, so it is freed from an array of node pointers, not by walking." }
]);
