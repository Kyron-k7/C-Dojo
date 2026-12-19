Dojo.section({
  id: "bintree", order: 8, track: "advanced",
  title: "Binary trees",
  blurb: "Nodes with two child pointers: the binary search tree rule, the three traversal orders, and short recursive functions that read like the definition of a tree.",
  quiz: [
    { kind: "predict",
      q: "The values 5, 3, 8, 1, 4 are inserted in that order into an empty binary search tree (smaller goes left). What does `inorder(root)` print?",
      code: String.raw`void inorder(const struct node *t) {
    if (t == NULL) return;
    inorder(t->left);
    printf("%d ", t->val);
    inorder(t->right);
}`,
      opts: ["`5 3 8 1 4 `", "`5 3 1 4 8 `", "`1 4 3 8 5 `", "`1 3 4 5 8 `"],
      a: 3,
      why: "In-order visits the whole left subtree, then the node, then the right subtree. In a BST everything on the left is smaller and everything on the right is bigger, so in-order always prints the values sorted." },
    { kind: "predict",
      q: "Same tree (5, 3, 8, 1, 4 inserted in that order). What does `preorder(root)` print?",
      code: String.raw`void preorder(const struct node *t) {
    if (t == NULL) return;
    printf("%d ", t->val);
    preorder(t->left);
    preorder(t->right);
}`,
      opts: ["`1 3 4 5 8 `", "`5 3 1 4 8 `", "`5 3 8 1 4 `", "`1 4 3 8 5 `"],
      a: 1,
      why: "Pre-order prints the node **before** its subtrees: 5, then the whole left subtree (3, then its children 1 and 4), then the right subtree (8). `5 3 8 1 4` is level order, which is a different traversal (it needs a queue)." },
    { kind: "bug",
      q: "What is wrong with this insert?",
      code: String.raw`void insert(struct node *t, int v) {
    if (t == NULL) {
        t = new_node(v);
        return;
    }
    if (v < t->val) insert(t->left, v);
    else            insert(t->right, v);
}`,
      opts: ["Duplicates go right; they must be rejected", "It recurses forever", "`t = new_node(v)` only sets a local copy: the node is never linked into the tree and leaks", "Trees cannot be built with recursion"],
      a: 2,
      why: "`t` is a copy of the parent's `left` or `right` pointer. Assigning to it does not change the parent's field. Pass `struct node **t` and write `*t = new_node(v)`, or return the new subtree root: `t->left = insert(t->left, v)`." },
    { kind: "read",
      q: "What does `h(root)` compute?",
      code: String.raw`int h(const struct node *t) {
    if (t == NULL) return 0;
    int l = h(t->left);
    int r = h(t->right);
    return 1 + (l > r ? l : r);
}`,
      opts: ["The height: number of levels on the longest root-to-leaf path", "The number of nodes", "The number of leaves", "The depth of the smallest value"],
      a: 0,
      why: "An empty tree has height 0. A node adds 1 level on top of its **taller** subtree. The node count would be `1 + l + r` instead of `1 + max(l, r)`." },
    { kind: "concept",
      q: "You insert 1, 2, 3, 4, 5 in that order into a plain (unbalanced) BST. What do you get?",
      opts: ["A balanced tree of height 3", "A tree with 3 at the root", "A compile error", "A chain of right children, height 5: search is O(n), like a list"],
      a: 3,
      why: "Each new value is bigger than everything so far, so it always goes right. The tree degenerates into a linked list. A BST is only O(log n) when it stays roughly balanced, which plain insertion does not guarantee." },
    { kind: "eye",
      q: "A seasoned programmer reads this. What do they see?",
      code: String.raw`void free_tree(struct node *t) {
    if (t == NULL) return;
    free_tree(t->left);
    free_tree(t->right);
    free(t);
}`,
      opts: ["It should free `t` first; that is faster", "Post-order: both subtrees are freed before the node that points to them, so nothing is read after free", "It leaks the leaf nodes", "It needs `struct node **` or it crashes"],
      a: 1,
      why: "Freeing must be post-order. If `t` were freed first, `t->left` and `t->right` would be read from freed memory. The function does not need `**` to be correct, though the caller should set its root to NULL afterwards." },
    { kind: "predict",
      q: "Same tree (5, 3, 8, 1, 4). What does `leaves(root)` return?",
      code: String.raw`int leaves(const struct node *t) {
    if (t == NULL) return 0;
    if (t->left == NULL && t->right == NULL) return 1;
    return leaves(t->left) + leaves(t->right);
}`,
      opts: ["`5`", "`2`", "`3`", "`1`"],
      a: 2,
      why: "A leaf has no children. In this tree 1, 4 and 8 are leaves; 5 and 3 each have children. Two base cases here: empty (0) and leaf (1)." }
  ],
  lesson: [
    { h: "Why trees exist" },
    { p: "A linked list has one `next` pointer, so finding a value means walking the whole chain: O(n). Give each node **two** pointers, `left` and `right`, and keep smaller values on the left and bigger ones on the right. Now each comparison throws away half of what remains. A balanced tree of 1,000,000 values needs only about 20 comparisons to find one." },
    { p: "Trees also model anything nested: directories, expressions like `(a + b) * c`, menus, parsed config files. And they are where recursion really pays off: a tree is a node plus two smaller trees, so tree code is almost always a base case plus two recursive calls." },
    { h: "Vocabulary" },
    { list: [
      "**Root**: the top node. The tree is reached through one pointer to it, like `head` in a list.",
      "**Child / parent**: a node's `left` and `right` are its children.",
      "**Leaf**: a node with no children (both pointers NULL).",
      "**Subtree**: any node together with everything below it. Every subtree is itself a tree.",
      "**Depth** of a node: how many edges from the root. **Height** of a tree: number of levels on the longest root-to-leaf path (empty tree = 0, one node = 1, in this course).",
      "**Binary search tree (BST)**: for every node, all values in its left subtree are smaller and all values in its right subtree are bigger."
    ] },
    { h: "The mental model" },
    { code: String.raw`struct node {
    int val;
    struct node *left;    /* smaller values, or NULL */
    struct node *right;   /* bigger values, or NULL  */
};`, caption: "Same idea as a list node, with two arrows instead of one. 24 bytes on a 64-bit PC (4 + 4 padding + 8 + 8), 12 on an STM32." },
    { diagram: String.raw`insert 5, 3, 8, 1, 4 into an empty BST

                 root
                  |
                  v
               +-----+
               |  5  |
               +-----+
              /       \
        +-----+       +-----+
        |  3  |       |  8  |   <- leaf (left = right = NULL)
        +-----+       +-----+
       /       \
  +-----+     +-----+
  |  1  |     |  4  |           <- leaves
  +-----+     +-----+

  height = 3      leaves = 1, 4, 8      in-order = 1 3 4 5 8`, caption: "4 goes left of 5 (smaller), then right of 3 (bigger). Every insert walks one path from the root." },
    { h: "Searching: one path from the root" },
    { code: String.raw`const struct node *find(const struct node *t, int v)
{
    while (t != NULL && t->val != v)
        t = (v < t->val) ? t->left : t->right;
    return t;   /* the node, or NULL if not found */
}`, caption: "Search does not need recursion: it follows a single path, so a loop is natural and uses no stack." },
    { h: "Inserting: the `**` idiom again" },
    { p: "Insert has the same trap as push-front in a list. When you reach the empty spot, you must change the **parent's** `left` or `right` field, or the root itself if the tree is empty. A plain `struct node *t` parameter is only a copy; assigning to it links nothing in and leaks the node. Two fixes are common." },
    { code: String.raw`/* Fix 1: pointer to the link, like the list pp idiom */
void insert(struct node **t, int v)
{
    while (*t != NULL)
        t = (v < (*t)->val) ? &(*t)->left : &(*t)->right;
    *t = new_node(v);          /* rewires root, or a parent's left/right */
}

/* Fix 2: return the (possibly new) subtree root */
struct node *insert_r(struct node *t, int v)
{
    if (t == NULL)
        return new_node(v);
    if (v < t->val)
        t->left = insert_r(t->left, v);
    else
        t->right = insert_r(t->right, v);
    return t;
}
/* usage: root = insert_r(root, 7); */`, caption: "Fix 1 is iterative and handles the empty tree without a special case. Fix 2 is the classic recursive style: every parent reassigns its child." },
    { note: "The bug in `void insert(struct node *t, int v) { if (!t) { t = new_node(v); return; } ... }` is silent. It compiles, runs, and the tree stays empty forever. When a function must create or replace a node, ask: **whose pointer field am I changing, and do I have its address?**", kind: "watch" },
    { h: "The three depth-first traversals" },
    { p: "A traversal visits every node once. The recursive shape is always the same: recurse left, recurse right, and \"visit\" (print, count, free) the node. The only thing that changes is **where the visit goes**. That one line decides the name and the output order." },
    { table: [
      ["Name", "Order", "Output for 5,3,8,1,4", "Typical use"],
      ["Pre-order", "node, left, right", "5 3 1 4 8", "Copy or save a tree; inserting this order rebuilds the same shape"],
      ["In-order", "left, node, right", "1 3 4 5 8", "Sorted output from a BST"],
      ["Post-order", "left, right, node", "1 4 3 8 5", "Free a tree; evaluate an expression tree"],
      ["Level order", "row by row", "5 3 8 1 4", "Needs a queue, not plain recursion"]
    ] },
    { p: "Quiz 1 and 2 test this. In-order on a BST is always sorted, because each node is printed after everything smaller (its left subtree) and before everything bigger. Pre-order prints a node as soon as it is reached, so the root comes first and then the left side is finished completely before the right side starts. `5 3 8 1 4` is not pre-order; it is level order, row by row." },
    { h: "Tree functions read like definitions" },
    { code: String.raw`int count(const struct node *t)          /* number of nodes */
{
    if (t == NULL) return 0;
    return 1 + count(t->left) + count(t->right);
}

int height(const struct node *t)         /* number of levels */
{
    if (t == NULL) return 0;
    int l = height(t->left), r = height(t->right);
    return 1 + (l > r ? l : r);
}

int leaves(const struct node *t)
{
    if (t == NULL) return 0;
    if (t->left == NULL && t->right == NULL) return 1;   /* a leaf */
    return leaves(t->left) + leaves(t->right);
}`, caption: "Base case NULL, then combine the two subtrees. `1 + l + r` counts, `1 + max(l, r)` measures height." },
    { p: "Read these as English: \"an empty tree has 0 nodes; otherwise it has this node plus the nodes on each side\". Notice `const struct node *`: these functions only read." },
    { h: "Freeing: post-order, always" },
    { p: "To free a node you need its children's addresses first, and those live inside the node. So both subtrees must be freed **before** the node itself. That is post-order. Freeing the node first and then reading `t->left` is use after free." },
    { h: "Balance: the shape decides the speed" },
    { diagram: String.raw`insert 4,2,6,1,3,5,7          insert 1,2,3,4,5

        4                      1
      /   \                     \
     2     6                     2
    / \   / \                     \
   1   3 5   7                     3
                                    \
   height 3                          4
   search: <= 3 steps                 \
                                       5
                                  height 5: a linked list
                                  search: up to 5 steps`, caption: "Same kind of values, different insert order. Sorted input is the worst case for a plain BST." },
    { p: "Height is what search and insert cost, and it is also the **recursion depth** of every recursive tree function. Balanced: about log2(n). Degenerate: n. Self-balancing trees (AVL, red-black) rotate nodes to keep the height near log2(n); they are what library maps use. For your own code, shuffling the input or building from sorted data by always picking the middle element keeps things balanced." },
    { note: "Insert sorted data into a plain BST and you get a list with extra pointers. Every recursive function on it now recurses n deep. On a PC that is slow; on a microcontroller it can overflow the stack.", kind: "watch" },
    { note: "On the STM32, trees show up as lookup structures: a command table searched by name, a sorted table of timer deadlines, a decision tree for a parser. Three rules keep them safe. First, take nodes from a static pool (`static struct node pool[64];` and an index counter) instead of `malloc`. Second, bound the recursion depth: the height of a balanced 64-node tree is about 7, a degenerate one is 64, and each frame costs stack. Prefer loops for search and insert, which need no stack at all. Third, if the data is fixed at build time, a sorted `const` array in flash plus binary search gives the same O(log n) with zero pointers and zero RAM.", kind: "embedded" },
    { note: "A seasoned programmer reading a tree function looks at **where the visit line sits** relative to the two recursive calls; that alone tells them the order (pre, in, post). Then they check: is there a NULL base case before any `->`? If the function creates nodes, does it have `**` or return the new root? If it frees, is it post-order? And how deep can it go if the tree is a stick?", kind: "eye" },
    { note: "A binary tree node has `left` and `right`. BST rule: smaller left, bigger right, so search follows one path. In-order of a BST is sorted; pre-order puts the root first; post-order puts it last and is the only safe order for freeing. Tree functions are a NULL base case plus two recursive calls. Creating a node needs the parent's field address (`**`) or a returned root. Height decides speed and stack depth; sorted inserts make a stick.", kind: "remember" }
  ],
  task: {
    title: "Build a binary search tree of ints",
    goal: "Write a BST with insert, search, the three traversals, count, height, leaves, min/max and free. Then print the tree sideways so you can see its shape. You will write both loops (search, insert, min/max follow one path) and recursion (anything that visits every node), and see why each fits where it does.",
    steps: [
      "`bst_insert(struct node **t, int v)`: walk with `t = &(*t)->left` or `&(*t)->right` until `*t` is NULL, then `*t = new_node(v)`. Ignore duplicates.",
      "`contains`, `min_val`, `max_val`: loops down one path. The minimum is the leftmost node.",
      "`print_order(t, which)`: one recursive function; `which` is 0 for pre, 1 for in, 2 for post. Only the position of the `printf` changes.",
      "`count`, `height`, `leaves`: NULL base case, combine the two subtrees.",
      "`print_sideways(t, depth)`: right subtree first, then the node indented by `4 * depth` spaces, then the left subtree. Finally `free_tree` in post-order."
    ],
    starter: String.raw`#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

struct node {
    int val;
    struct node *left;
    struct node *right;
};

struct node *new_node(int v)
{
    struct node *n = malloc(sizeof *n);
    if (n == NULL) {
        perror("malloc");
        exit(1);
    }
    n->val = v;
    n->left = n->right = NULL;
    return n;
}

void bst_insert(struct node **t, int v)
{
    /* TODO: walk to the empty link, skip duplicates, *t = new_node(v) */
    (void)t;
    (void)v;
}

bool contains(const struct node *t, int v)
{
    /* TODO: loop down one path */
    (void)t;
    (void)v;
    return false;
}

int min_val(const struct node *t)   /* t must not be NULL */
{
    /* TODO: go left until you cannot */
    return t->val;
}

int max_val(const struct node *t)   /* t must not be NULL */
{
    /* TODO */
    return t->val;
}

void print_order(const struct node *t, int which)   /* 0 pre, 1 in, 2 post */
{
    /* TODO */
    (void)t;
    (void)which;
}

int count(const struct node *t)  { (void)t; return 0; /* TODO */ }
int height(const struct node *t) { (void)t; return 0; /* TODO */ }
int leaves(const struct node *t) { (void)t; return 0; /* TODO */ }

void print_sideways(const struct node *t, int depth)
{
    /* TODO: right, then "%*s%d\n" with 4 * depth spaces, then left */
    (void)t;
    (void)depth;
}

void free_tree(struct node *t)
{
    /* TODO: post-order */
    (void)t;
}

int main(void)
{
    struct node *root = NULL;
    const int input[] = {50, 30, 70, 20, 40, 60, 80, 35, 40};

    for (size_t i = 0; i < sizeof input / sizeof input[0]; i++)
        bst_insert(&root, input[i]);
    if (root == NULL) {
        printf("tree is empty\n");
        return 0;
    }

    const char *names[] = {"pre-order ", "in-order  ", "post-order"};
    for (int w = 0; w < 3; w++) {
        printf("%s:", names[w]);
        print_order(root, w);
        printf("\n");
    }
    printf("count = %d, height = %d, leaves = %d\n",
           count(root), height(root), leaves(root));
    printf("min = %d, max = %d\n", min_val(root), max_val(root));
    printf("contains 35: %s\n", contains(root, 35) ? "yes" : "no");
    printf("contains 65: %s\n", contains(root, 65) ? "yes" : "no");
    printf("shape (rotated, root on the left):\n");
    print_sideways(root, 0);

    free_tree(root);
    root = NULL;
    return 0;
}`,
    expected: String.raw`pre-order : 50 30 20 40 35 70 60 80
in-order  : 20 30 35 40 50 60 70 80
post-order: 20 35 40 30 60 80 70 50
count = 8, height = 4, leaves = 4
min = 20, max = 80
contains 35: yes
contains 65: no
shape (rotated, root on the left):
        80
    70
        60
50
        40
            35
    30
        20`,
    hints: [
      "Start with `bst_insert` and `print_order` for in-order only; the in-order line must come out sorted, and the second 40 must not appear.",
      "`print_order`: `if (!t) return; if (which == 0) printf(\" %d\", t->val); print_order(t->left, which); if (which == 1) printf(...); print_order(t->right, which); if (which == 2) printf(...);`",
      "`print_sideways`: `printf(\"%*s%d\\n\", 4 * depth, \"\", t->val);` prints `4 * depth` spaces then the value. Recurse right with `depth + 1` first so the biggest values are at the top."
    ],
    solution: String.raw`#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

struct node {
    int val;
    struct node *left;
    struct node *right;
};

static struct node *new_node(int v)
{
    struct node *n = malloc(sizeof *n);
    if (n == NULL) {
        perror("malloc");
        exit(1);
    }
    n->val = v;
    n->left = n->right = NULL;
    return n;
}

void bst_insert(struct node **t, int v)
{
    while (*t != NULL) {
        if (v == (*t)->val)
            return;                         /* duplicate: ignore */
        t = (v < (*t)->val) ? &(*t)->left : &(*t)->right;
    }
    *t = new_node(v);                       /* root or a parent's field */
}

bool contains(const struct node *t, int v)
{
    while (t != NULL && t->val != v)
        t = (v < t->val) ? t->left : t->right;
    return t != NULL;
}

int min_val(const struct node *t)
{
    while (t->left != NULL)
        t = t->left;
    return t->val;
}

int max_val(const struct node *t)
{
    while (t->right != NULL)
        t = t->right;
    return t->val;
}

void print_order(const struct node *t, int which)
{
    if (t == NULL)
        return;
    if (which == 0) printf(" %d", t->val);  /* pre  */
    print_order(t->left, which);
    if (which == 1) printf(" %d", t->val);  /* in   */
    print_order(t->right, which);
    if (which == 2) printf(" %d", t->val);  /* post */
}

int count(const struct node *t)
{
    if (t == NULL)
        return 0;
    return 1 + count(t->left) + count(t->right);
}

int height(const struct node *t)
{
    if (t == NULL)
        return 0;
    int l = height(t->left);
    int r = height(t->right);
    return 1 + (l > r ? l : r);
}

int leaves(const struct node *t)
{
    if (t == NULL)
        return 0;
    if (t->left == NULL && t->right == NULL)
        return 1;
    return leaves(t->left) + leaves(t->right);
}

void print_sideways(const struct node *t, int depth)
{
    if (t == NULL)
        return;
    print_sideways(t->right, depth + 1);
    printf("%*s%d\n", 4 * depth, "", t->val);
    print_sideways(t->left, depth + 1);
}

void free_tree(struct node *t)
{
    if (t == NULL)
        return;
    free_tree(t->left);                     /* children first ... */
    free_tree(t->right);
    free(t);                                /* ... then the node */
}

int main(void)
{
    struct node *root = NULL;
    const int input[] = {50, 30, 70, 20, 40, 60, 80, 35, 40};

    for (size_t i = 0; i < sizeof input / sizeof input[0]; i++)
        bst_insert(&root, input[i]);
    if (root == NULL) {
        printf("tree is empty\n");
        return 0;
    }

    const char *names[] = {"pre-order ", "in-order  ", "post-order"};
    for (int w = 0; w < 3; w++) {
        printf("%s:", names[w]);
        print_order(root, w);
        printf("\n");
    }
    printf("count = %d, height = %d, leaves = %d\n",
           count(root), height(root), leaves(root));
    printf("min = %d, max = %d\n", min_val(root), max_val(root));
    printf("contains 35: %s\n", contains(root, 35) ? "yes" : "no");
    printf("contains 65: %s\n", contains(root, 65) ? "yes" : "no");
    printf("shape (rotated, root on the left):\n");
    print_sideways(root, 0);

    free_tree(root);
    root = NULL;
    return 0;
}`,
    explain: "Operations that follow **one path** (insert, contains, min, max) are loops: no stack growth, no recursion needed. `bst_insert` uses the pointer-to-link idiom from the list section, so inserting into an empty tree rewires `root` itself and needs no special case; the duplicate 40 is dropped. Operations that must visit **every node** (traversals, count, height, leaves, free) are recursive, and each is a NULL base case plus two calls. `print_order` proves the traversal rule: the three orders differ only in where the `printf` sits. `print_sideways` is a reversed in-order (right, node, left), which is why reading it top to bottom gives values from biggest to smallest. `free_tree` is post-order so no node is read after it is freed. All 8 nodes are freed; `root = NULL` afterwards prevents a dangling pointer."
  }
});
