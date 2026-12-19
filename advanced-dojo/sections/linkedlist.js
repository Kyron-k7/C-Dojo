Dojo.section({
  id: "linkedlist", order: 7, track: "advanced",
  title: "Linked lists",
  blurb: "Nodes joined by pointers: how to walk, insert, remove and free them, and why the pros reach for `struct node **` to change the list without special cases.",
  quiz: [
    { kind: "predict",
      q: "What does this print?",
      code: String.raw`#include <stdio.h>
#include <stdlib.h>
struct node { int val; struct node *next; };
int main(void) {
    struct node *head = NULL;
    for (int i = 1; i <= 3; i++) {
        struct node *n = malloc(sizeof *n);
        n->val = i; n->next = head; head = n;
    }
    for (struct node *p = head; p; p = p->next)
        printf("%d ", p->val);
}`,
      opts: ["`1 2 3 `", "`1 `", "`3 2 1 `", "`3 `"],
      a: 2,
      why: "Each new node points at the old head and then becomes the head. That is push-front, so the last value inserted is first in the list: 3, 2, 1. (The program also never frees its nodes; a real program would.)" },
    { kind: "bug",
      q: "What is wrong with this function?",
      code: String.raw`void free_list(struct node *head) {
    for (struct node *p = head; p != NULL; p = p->next)
        free(p);
}`,
      opts: ["`p = p->next` reads a node that was just freed", "It frees the head node twice", "It leaks the last node", "Nothing; this is the standard idiom"],
      a: 0,
      why: "After `free(p)`, the loop's step expression reads `p->next`. That memory no longer belongs to you: use after free, undefined behaviour. Save the next pointer first: `next = p->next; free(p); p = next;`." },
    { kind: "read",
      q: "The list is sorted ascending and `n` is a new node holding `v`. What does this code do?",
      code: String.raw`struct node **pp = &head;
while (*pp && (*pp)->val < v)
    pp = &(*pp)->next;
n->next = *pp;
*pp = n;`,
      opts: ["Appends `n` at the end of the list", "Inserts `n` in sorted position, including at the head, with no special case", "Inserts in sorted position but breaks when `n` belongs at the head", "Replaces the first node that is bigger than `v`"],
      a: 1,
      why: "`pp` points at the link that should lead to `n`: first `head` itself, later some node's `next` field. Writing `*pp = n` rewires that link, whichever it is. If `n` belongs first, `pp` is still `&head`, so `head` is updated." },
    { kind: "eye",
      q: "A seasoned programmer glances at this. What do they notice first?",
      code: String.raw`void push(struct node *head, int v) {
    struct node *n = malloc(sizeof *n);
    n->val = v;
    n->next = head;
    head = n;
}`,
      opts: ["`malloc` should be `calloc`", "`sizeof *n` should be `sizeof(struct node *)`", "`n->next = head` makes a cycle", "`head = n` changes only the local copy: the caller's list is unchanged and the node leaks"],
      a: 3,
      why: "C passes arguments by value. `head` here is a copy of the caller's pointer, and it dies when the function returns. To change the caller's head you must pass its address: `void push(struct node **head, int v)` and write `*head = n`. `sizeof *n` is correct and is the preferred form." },
    { kind: "predict",
      q: "What does this print on a typical 64-bit PC?",
      code: String.raw`#include <stdio.h>
struct node {
    int val;
    struct node *next;
};
int main(void) {
    printf("%zu\n", sizeof(struct node));
}`,
      opts: ["`16`", "`12`", "`8`", "`4`"],
      a: 0,
      why: "`int` is 4 bytes and the pointer is 8 bytes, and the pointer must sit at an address that is a multiple of 8. So 4 bytes of padding go after `val`: 4 + 4 + 8 = 16. On a 32-bit STM32 the same struct is 8 bytes." },
    { kind: "predict",
      q: "The list is `2 -> 1 -> 2 -> 3`. After `remove_all(&head, 2)`, what does the list hold?",
      code: String.raw`void remove_all(struct node **pp, int v) {
    while (*pp) {
        if ((*pp)->val == v) {
            struct node *dead = *pp;
            *pp = dead->next;
            free(dead);
        } else {
            pp = &(*pp)->next;
        }
    }
}`,
      opts: ["`1 2 3`", "`2 1 3`", "Undefined behaviour: `pp` dangles after `free`", "`1 3`"],
      a: 3,
      why: "`pp` never points into a freed node: it points at the link (`head` or a `next` field) that led there, and that link is rewired before the free. After a removal `pp` stays put, so two matches in a row also work. The head 2 is removed through `head` itself." },
    { kind: "concept",
      q: "With only a `head` pointer, what does it cost to insert at the front, and to reach the k-th node?",
      opts: ["Both are O(1)", "Both are O(n)", "Front insert O(1); k-th node O(k)", "Front insert O(n); k-th node O(1)"],
      a: 2,
      why: "Insert at front touches only the new node and `head`. But there is no address formula like `base + k * size` for a list: nodes are scattered, so you must follow k `next` pointers to reach node k." }
  ],
  lesson: [
    { h: "Why linked lists exist" },
    { p: "An array is one contiguous block. That gives instant indexing (`a[k]` is `base + k * sizeof`), but it has a fixed size, and inserting in the middle means shifting every element after it. A **linked list** gives up instant indexing to get two things: it can grow one node at a time, and inserting or removing at a known spot is just rewiring a pointer or two. Linked lists also teach you pointers better than anything else. Every operation is a question of \"which pointer do I change, and in what order\". Master that and pointer code stops being scary." },
    { h: "The mental model: boxes and arrows" },
    { code: String.raw`struct node {
    int val;
    struct node *next;   /* pointer to the next node, or NULL at the end */
};

struct node *head = NULL;   /* empty list */`, caption: "A node may hold a pointer to its own type, never a member of its own type (that would be infinitely big)." },
    { diagram: String.raw`  head
  +------+      +-----+------+      +-----+------+      +-----+------+
  |  o---+----> |  3  |  o---+----> |  2  |  o---+----> |  1  | NULL |
  +------+      +-----+------+      +-----+------+      +-----+------+
  a pointer      val    next         val    next         val    next
  (8 bytes)      node at 0x...a0     node at 0x...40     node at 0x...e0

  The nodes are NOT next to each other in memory. Only the arrows connect them.`, caption: "head is not a node. It is a pointer variable that holds the address of the first node." },
    { p: "Read `p->next` as \"the arrow leaving the box that `p` points at\". `p->next->val` is \"follow `p`, follow its arrow, read `val`\". `NULL` is the end of the chain. An empty list is just `head == NULL`." },
    { diagram: String.raw`64-bit PC:  struct node  (sizeof = 16, align = 8)
offset  0   1   2   3   4   5   6   7   8 ...............15
       [ val (int)    ][ padding     ][ next (pointer, 8)  ]

STM32 (32-bit):  sizeof = 8
offset  0   1   2   3   4   5   6   7
       [ val (int)    ][ next (4)     ]`, caption: "A pointer must sit on an address that is a multiple of its size, so the compiler adds padding after val." },
    { p: "A pointer must sit on an address that is a multiple of 8, so 4 bytes of padding follow `val`. That is the quiz answer: 16 bytes on the PC, not 12. Each node also costs `malloc` bookkeeping on top, often 8 to 16 more bytes. For a list of `int`s, the payload is less than a third of the memory used." },
    { h: "Walking a list" },
    { code: String.raw`for (const struct node *p = head; p != NULL; p = p->next)
    printf("%d ", p->val);

/* count */
size_t n = 0;
for (const struct node *p = head; p; p = p->next)
    n++;`, caption: "The traversal idiom. Learn to see it as one unit: start at head, stop at NULL, step along next." },
    { p: "Push-front is three lines: new node points at the old head, then head points at the new node. The order matters. Do it the other way round and you lose the rest of the list. Because each new node goes first, pushing 1, 2, 3 gives `3 2 1`." },
    { h: "Changing the head: pass `struct node **`" },
    { p: "C passes arguments by **value**. If a function takes `struct node *head`, it gets a copy of the caller's pointer. Assigning to that copy changes nothing outside. Any function that may change which node is first (push-front, insert, remove, free) needs the **address** of the head pointer: a `struct node **`." },
    { code: String.raw`void push_front(struct node **head, int v)
{
    struct node *n = malloc(sizeof *n);
    if (n == NULL)
        return;              /* real code reports the error */
    n->val = v;
    n->next = *head;         /* new node -> old first node */
    *head = n;               /* caller's head -> new node   */
}

push_front(&list, 42);       /* pass the ADDRESS of the head pointer */`, caption: "Read `*head` as \"the caller's head pointer itself\"." },
    { note: "`void push(struct node *head, int v)` with `head = n;` at the end compiles with no warning and does nothing useful: the caller's list is unchanged and the new node leaks. If you see a list function that assigns to a plain pointer parameter, that is the bug.", kind: "watch" },
    { h: "The pro idiom: a pointer to the link" },
    { p: "Beginners write insert and remove with a special case for the head and a `prev` pointer for the rest. Pros use one variable, `struct node **pp`, that points at **the link that leads to the current node**. At the start that link is `head` itself. After one step it is the first node's `next` field. Changing `*pp` rewires whichever link it is, so the head needs no special case." },
    { diagram: String.raw`  pp starts at &head            after pp = &(*pp)->next

  pp                                              pp
   |                                               |
   v                                               v
  head          node A                  head    node A
 +----+      +---+----+               +----+   +---+----+
 | o--+----> | 1 | o--+---> ...       | o--+-->| 1 | o--+---> ...
 +----+      +---+----+               +----+   +---+----+
                                                     ^
  *pp is head                          *pp is A->next (pp points INTO node A)`, caption: "pp always points at a pointer. Writing *pp = x rewires that pointer, whichever one it is." },
    { code: String.raw`void insert_sorted(struct node **head, struct node *n)
{
    struct node **pp = head;
    while (*pp != NULL && (*pp)->val < n->val)
        pp = &(*pp)->next;   /* move to the next link */
    n->next = *pp;           /* n points at what the link pointed at */
    *pp = n;                 /* the link now points at n */
}`, caption: "Read `&(*pp)->next` as \"the address of the next field of the node that *pp points at\". `->` binds tighter than `&`." },
    { p: "Removal uses the same idea. When the current node matches, unhook it with `*pp = dead->next`, then free it. `pp` does **not** advance, because the link now leads to a new node that must be checked too. That is why `remove_all` on `2 -> 1 -> 2 -> 3` correctly leaves `1 3`, including removing the first node." },
    { code: String.raw`while (*pp) {
    if ((*pp)->val == v) {
        struct node *dead = *pp;
        *pp = dead->next;    /* unhook first ... */
        free(dead);          /* ... then free */
    } else {
        pp = &(*pp)->next;   /* advance only when nothing was removed */
    }
}`, caption: "Unhook, then free. Never read a node after freeing it." },
    { h: "Freeing a list" },
    { code: String.raw`struct node *p = head;
while (p != NULL) {
    struct node *next = p->next;   /* save the arrow BEFORE free */
    free(p);
    p = next;
}
head = NULL;                       /* no dangling head */`, caption: "Save next, free, step. The for loop with p = p->next reads freed memory." },
    { note: "Use after free is the classic list bug. `for (p = head; p; p = p->next) free(p);` often appears to work on a PC because freed memory still holds the old bytes for a while. It is still undefined behaviour, and under a different allocator or with sanitizers it crashes.", kind: "watch" },
    { p: "**Reversing in place.** Reversal walks the list once with three pointers: `prev`, `cur`, `next`. At each node: save `next`, point `cur->next` back at `prev`, then move both forward. At the end, `prev` is the new head. No new nodes, no extra memory." },
    { h: "Array vs linked list" },
    { table: [
      ["Operation", "Array", "Singly linked list"],
      ["Access k-th element", "O(1): base + k * size", "O(k): follow k arrows"],
      ["Insert/remove at front", "O(n): shift everything", "O(1): rewire head"],
      ["Insert/remove after a known node", "O(n): shift the tail", "O(1): rewire one link"],
      ["Memory per element", "Just the data", "Data + next pointer + padding + malloc overhead"],
      ["Cache behaviour", "Contiguous, fast", "Scattered, many cache misses"],
      ["Size", "Fixed (or realloc and copy)", "Grows one node at a time"]
    ] },
    { note: "On the STM32 you usually avoid `malloc` at runtime: the heap can fragment, it is not interrupt-safe, and an out-of-memory failure in the field is hard to handle. The common pattern is a **static node pool**: `static struct node pool[32];` plus a free list that chains the unused nodes through their own `next` field. Allocation is \"pop from free list\", release is \"push onto free list\", both O(1) and deterministic. RTOS kernels such as FreeRTOS keep their ready and delayed task lists as linked lists of nodes embedded in each task's control block, and those blocks can be allocated statically, with no `malloc` at all. On a 32-bit Cortex-M4 a node of `int` plus pointer is 8 bytes.", kind: "embedded" },
    { note: "A seasoned programmer scans a list function for three things. **Does it take `**` if it can change the head?** **Is every `->` guarded** by a NULL check (`while (*pp && (*pp)->val ...)` relies on `&&` short-circuit)? **Is anything read after `free`?** They also read `&(*pp)->next` instantly as \"the next link\", and `n->next = *pp; *pp = n;` as \"splice n in here\".", kind: "eye" },
    { note: "A list is nodes joined by `next` pointers; `head` is just a pointer, `NULL` ends the chain. Indexing is O(k), insert/remove at a known spot is O(1). Functions that can change the first node take `struct node **`. The `pp` idiom points at the link, so the head needs no special case. Unhook, then free. When freeing, save `next` first. On an MCU, use a static node pool instead of `malloc`.", kind: "remember" }
  ],
  task: {
    title: "Build a sorted int list",
    goal: "Write a small singly linked list library with the `struct node **` idiom everywhere: sorted insert, push-front, remove-all-matches, in-place reverse, and a free that leaves the head NULL. Every function that changes the list takes the address of the head, so you practise thinking \"which link am I rewiring\".",
    steps: [
      "`insert_sorted(&head, v)`: walk `pp` while `*pp && (*pp)->val < v`, then splice the new node in with `n->next = *pp; *pp = n;`.",
      "`push_front(&head, v)`: new node points at `*head`, then `*head = n`.",
      "`remove_all(&head, v)`: unhook and free every node equal to `v`, return how many were removed. Advance `pp` only when nothing was removed.",
      "`reverse(&head)`: three pointers `prev`, `cur`, `next`; at the end `*head = prev`.",
      "`free_list(&head)`: save `next`, free, step; finally set `*head = NULL`."
    ],
    starter: String.raw`#include <stdio.h>
#include <stdlib.h>

struct node {
    int val;
    struct node *next;
};

struct node *new_node(int v)
{
    struct node *n = malloc(sizeof *n);
    if (n == NULL) {
        perror("malloc");
        exit(1);
    }
    n->val = v;
    n->next = NULL;
    return n;
}

void insert_sorted(struct node **head, int v)
{
    /* TODO: struct node **pp = head; walk while *pp && (*pp)->val < v;
       then splice a new node in at *pp */
    (void)head;
    (void)v;
}

void push_front(struct node **head, int v)
{
    /* TODO */
    (void)head;
    (void)v;
}

int remove_all(struct node **head, int v)
{
    /* TODO: unhook + free each match, return the count */
    (void)head;
    (void)v;
    return 0;
}

void reverse(struct node **head)
{
    /* TODO: prev, cur, next */
    (void)head;
}

size_t length(const struct node *p)
{
    size_t n = 0;
    for (; p != NULL; p = p->next)
        n++;
    return n;
}

void print_list(const char *label, const struct node *p)
{
    printf("%s:", label);
    for (; p != NULL; p = p->next)
        printf(" %d", p->val);
    printf("\n");
}

void free_list(struct node **head)
{
    /* TODO: save next, free, step; then *head = NULL */
    (void)head;
}

int main(void)
{
    struct node *list = NULL;
    const int input[] = {5, 1, 4, 1, 3, 9, 1};

    for (size_t i = 0; i < sizeof input / sizeof input[0]; i++)
        insert_sorted(&list, input[i]);
    print_list("sorted", list);
    printf("length = %zu\n", length(list));

    push_front(&list, 0);
    print_list("pushed 0", list);

    int removed = remove_all(&list, 1);
    printf("removed %d ones\n", removed);
    print_list("now", list);

    reverse(&list);
    print_list("reversed", list);

    free_list(&list);
    printf("freed, head is %s\n", list == NULL ? "NULL" : "not NULL");
    return 0;
}`,
    expected: String.raw`sorted: 1 1 1 3 4 5 9
length = 7
pushed 0: 0 1 1 1 3 4 5 9
removed 3 ones
now: 0 3 4 5 9
reversed: 9 5 4 3 0
freed, head is NULL`,
    hints: [
      "Do `insert_sorted` and `print_list` first; run after each function. The first output line tests insertion at the head, in the middle and at the end.",
      "In `remove_all`, the loop is `while (*pp)`. Inside: if it matches, `dead = *pp; *pp = dead->next; free(dead); count++;` else `pp = &(*pp)->next;`. Three 1s in a row only work if you do not advance after a removal.",
      "In `reverse`: `while (cur) { next = cur->next; cur->next = prev; prev = cur; cur = next; }` then `*head = prev;`. Draw three boxes on paper and move the arrows by hand once."
    ],
    solution: String.raw`#include <stdio.h>
#include <stdlib.h>

struct node {
    int val;
    struct node *next;
};

static struct node *new_node(int v)
{
    struct node *n = malloc(sizeof *n);
    if (n == NULL) {
        perror("malloc");
        exit(1);
    }
    n->val = v;
    n->next = NULL;
    return n;
}

void insert_sorted(struct node **head, int v)
{
    struct node **pp = head;
    while (*pp != NULL && (*pp)->val < v)
        pp = &(*pp)->next;
    struct node *n = new_node(v);
    n->next = *pp;
    *pp = n;
}

void push_front(struct node **head, int v)
{
    struct node *n = new_node(v);
    n->next = *head;
    *head = n;
}

int remove_all(struct node **head, int v)
{
    int removed = 0;
    struct node **pp = head;
    while (*pp != NULL) {
        if ((*pp)->val == v) {
            struct node *dead = *pp;
            *pp = dead->next;     /* unhook */
            free(dead);           /* then free */
            removed++;
        } else {
            pp = &(*pp)->next;    /* advance only if nothing was removed */
        }
    }
    return removed;
}

void reverse(struct node **head)
{
    struct node *prev = NULL;
    struct node *cur = *head;
    while (cur != NULL) {
        struct node *next = cur->next;
        cur->next = prev;
        prev = cur;
        cur = next;
    }
    *head = prev;
}

size_t length(const struct node *p)
{
    size_t n = 0;
    for (; p != NULL; p = p->next)
        n++;
    return n;
}

void print_list(const char *label, const struct node *p)
{
    printf("%s:", label);
    for (; p != NULL; p = p->next)
        printf(" %d", p->val);
    printf("\n");
}

void free_list(struct node **head)
{
    struct node *p = *head;
    while (p != NULL) {
        struct node *next = p->next;   /* save before free */
        free(p);
        p = next;
    }
    *head = NULL;
}

int main(void)
{
    struct node *list = NULL;
    const int input[] = {5, 1, 4, 1, 3, 9, 1};

    for (size_t i = 0; i < sizeof input / sizeof input[0]; i++)
        insert_sorted(&list, input[i]);
    print_list("sorted", list);
    printf("length = %zu\n", length(list));

    push_front(&list, 0);
    print_list("pushed 0", list);

    int removed = remove_all(&list, 1);
    printf("removed %d ones\n", removed);
    print_list("now", list);

    reverse(&list);
    print_list("reversed", list);

    free_list(&list);
    printf("freed, head is %s\n", list == NULL ? "NULL" : "not NULL");
    return 0;
}`,
    explain: "Every function that can change the first node takes `struct node **head`, so `main` passes `&list` and sees the change. `insert_sorted` and `remove_all` use `pp`, a pointer to the link, so inserting before the first node or removing it is the same code as anywhere else. Note the order in both: splice by setting `n->next` before `*pp`, and unhook with `*pp = dead->next` before `free(dead)`. `remove_all` does not advance after a removal, which is what makes three 1s in a row disappear. `reverse` flips each arrow exactly once and makes no new nodes. `free_list` saves `next` before each `free` and then sets the caller's head to NULL, so no dangling pointer is left behind. Seven `malloc`s plus one for push-front are matched by three frees in `remove_all` and five in `free_list`."
  }
});
