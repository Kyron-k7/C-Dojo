Dojo.drills("linkedlist", {
  intro: "Linked-list problems on LeetCode are short but unforgiving: one wrong `->next` and you lose half the list or crash on `NULL`. They are built from a handful of moves (pointer to the link, prev/cur/next, slow/fast, tail splicing) that you want so automatic you can draw them in your head while you type.",
  map: [
    { concept: "A pointer to the link: `struct node **pp`",
      pattern: "Delete nodes, including the head, with no special case",
      problems: ["203. Remove Linked List Elements", "83. Remove Duplicates from Sorted List", "19. Remove Nth Node From End of List"],
      move: "`for (struct node **pp = &head; *pp; )` and unlink with `struct node *dead = *pp; *pp = dead->next; free(dead);`." },
    { concept: "In-place reversal with `prev`, `cur`, `next`",
      pattern: "Reverse all or part of a list",
      problems: ["206. Reverse Linked List", "92. Reverse Linked List II", "234. Palindrome Linked List", "25. Reverse Nodes in k-Group"],
      move: "Save `next = cur->next;`, point `cur->next = prev;`, then slide: `prev = cur; cur = next;`." },
    { concept: "Two pointers at different speeds",
      pattern: "Slow / fast pointers",
      problems: ["876. Middle of the Linked List", "141. Linked List Cycle", "142. Linked List Cycle II"],
      move: "`while (fast && fast->next) { slow = slow->next; fast = fast->next->next; }`" },
    { concept: "Building a list by appending through a tail link",
      pattern: "Splice / partition into new lists",
      problems: ["21. Merge Two Sorted Lists", "86. Partition List", "328. Odd Even Linked List", "2. Add Two Numbers"],
      move: "Keep `struct node *out = NULL, **tail = &out;` and append with `*tail = n; tail = &n->next;`, then end with `*tail = NULL;`." },
    { concept: "Two pointers with a fixed gap",
      pattern: "Find the k-th node from the end",
      problems: ["19. Remove Nth Node From End of List", "61. Rotate List"],
      move: "Advance `fast` k nodes first, then move both until `fast` reaches `NULL`; `slow` is k from the end." }
  ],
  drills: [
    { id: "linkedlist-d1",
      title: "Middle node with slow and fast pointers",
      minutes: 3,
      prompt: "Using `struct node { int val; struct node *next; };`, write `struct node *middle(struct node *head)` that returns the middle node in one pass, and for an even length returns the **second** of the two middles (`1->2->3->4` gives the node with 3). Return `NULL` for an empty list. In `main`, link a stack array of nodes (no malloc), check odd, even, one-node and empty lists, and print `OK`. This is 876. Middle of the Linked List, and step one of 234. Palindrome Linked List and 148. Sort List.",
      solution: String.raw`#include <stddef.h>
#include <stdio.h>

struct node { int val; struct node *next; };

struct node *middle(struct node *head)
{
    struct node *slow = head, *fast = head;
    while (fast && fast->next) {
        slow = slow->next;
        fast = fast->next->next;
    }
    return slow;
}

static void link(struct node *n, int count)
{
    for (int i = 0; i < count; i++) {
        n[i].val = i + 1;
        n[i].next = (i + 1 < count) ? &n[i + 1] : NULL;
    }
}

int main(void)
{
    struct node n[5];
    int ok = 1;
    link(n, 5);
    ok &= middle(n)->val == 3;
    link(n, 4);
    ok &= middle(n)->val == 3;
    link(n, 1);
    ok &= middle(n)->val == 1;
    ok &= middle(NULL) == NULL;
    puts(ok ? "OK" : "FAIL");
    return !ok;
}`,
      tip: "The loop condition `fast && fast->next` is the whole drill: it guarantees `fast->next->next` is safe to read, and short-circuit `&&` checks `fast` before touching `fast->next`. Change it to `fast->next && fast->next->next` and you get the first middle instead." },
    { id: "linkedlist-d2",
      title: "Remove duplicates from a sorted list and free them",
      minutes: 5,
      prompt: "Write `void dedup_sorted(struct node *head)` for a sorted list of malloc'd nodes: keep the first node of each run of equal values, unlink and `free` the rest. Walk with `cur` and compare `cur->val` with `cur->next->val`. Write a helper `struct node *push(struct node *head, int v)` to build the list in `main`, check `1->1->2->3->3` becomes `1->2->3`, free the whole list and print `OK`. This is 83. Remove Duplicates from Sorted List.",
      solution: String.raw`#include <stdio.h>
#include <stdlib.h>

struct node { int val; struct node *next; };

void dedup_sorted(struct node *head)
{
    struct node *cur = head;
    while (cur && cur->next) {
        if (cur->next->val == cur->val) {
            struct node *dead = cur->next;
            cur->next = dead->next;
            free(dead);
        } else {
            cur = cur->next;
        }
    }
}

static struct node *push(struct node *head, int v)
{
    struct node *n = malloc(sizeof *n);
    if (n == NULL)
        exit(1);
    n->val = v;
    n->next = head;
    return n;
}

static void free_list(struct node *head)
{
    while (head) {
        struct node *next = head->next;
        free(head);
        head = next;
    }
}

int main(void)
{
    int vals[] = {3, 3, 2, 1, 1};      /* pushed to the front, so the list is 1 1 2 3 3 */
    struct node *head = NULL;
    for (int i = 0; i < 5; i++)
        head = push(head, vals[i]);
    dedup_sorted(head);
    int want[] = {1, 2, 3};
    int ok = 1, k = 0;
    for (struct node *p = head; p; p = p->next, k++)
        if (k >= 3 || p->val != want[k])
            ok = 0;
    ok &= k == 3;
    free_list(head);
    dedup_sorted(NULL);
    puts(ok ? "OK" : "FAIL");
    return !ok;
}`,
      tip: "Advance `cur` only when you did **not** delete: after unlinking, the new `cur->next` may be another duplicate. Save the node in `dead` before you relink, then free it; freeing first and reading `->next` afterwards is a use-after-free." },
    { id: "linkedlist-d3",
      title: "Partition a list around x with tail links",
      minutes: 8,
      prompt: "Write `struct node *partition(struct node *head, int x)` that relinks the nodes so every node with `val < x` comes before every node with `val >= x`, keeping the original order inside each group, and returns the new head. No new nodes: build two lists with `struct node *lo = NULL, **lt = &lo;` and `hi`/`ht` the same way, append each node through its tail link, then join them and end with `NULL`. In `main`, link a stack array `1 4 3 2 5 2`, partition around 3, check you get `1 2 2 4 3 5`, and print `OK`. This is 86. Partition List; the same tail-link append powers 21. Merge Two Sorted Lists and 328. Odd Even Linked List.",
      solution: String.raw`#include <stddef.h>
#include <stdio.h>

struct node { int val; struct node *next; };

struct node *partition(struct node *head, int x)
{
    struct node *lo = NULL, **lt = &lo;
    struct node *hi = NULL, **ht = &hi;
    for (struct node *p = head; p; p = p->next) {
        if (p->val < x) {
            *lt = p;
            lt = &p->next;
        } else {
            *ht = p;
            ht = &p->next;
        }
    }
    *ht = NULL;        /* end of the high list ends the result */
    *lt = hi;          /* join low to high */
    return lo;
}

int main(void)
{
    int vals[] = {1, 4, 3, 2, 5, 2};
    int want[] = {1, 2, 2, 4, 3, 5};
    struct node n[6];
    for (int i = 0; i < 6; i++) {
        n[i].val = vals[i];
        n[i].next = (i < 5) ? &n[i + 1] : NULL;
    }
    struct node *h = partition(n, 3);
    int ok = 1, k = 0;
    for (struct node *p = h; p; p = p->next, k++)
        if (k >= 6 || p->val != want[k])
            ok = 0;
    ok &= k == 6;
    ok &= partition(NULL, 3) == NULL;
    puts(ok ? "OK" : "FAIL");
    return !ok;
}`,
      tip: "`**lt` always points at the link to fill next, so appending to an empty list and to a long one is the same two lines: no dummy node and no `if (lo == NULL)`. The bug to watch is forgetting `*ht = NULL`: the last high node may still point into the low list and you build a cycle. Reading `p->next` in the loop header is safe because the assignment `*lt = p` only rewrites the previous node's link, never `p->next` itself." }
  ]
});
