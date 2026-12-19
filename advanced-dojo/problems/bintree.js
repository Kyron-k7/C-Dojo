Dojo.problems("bintree", [
  { id: "bintree-1", title: "Invert a binary tree", difficulty: "Easy",
    statement: "Mirror a binary tree in place: at **every** node, swap its `left` and `right` children. Return the root. Trees in the examples are written in level order, with `#` for a missing child (the test harness builds them from strings like `\"4 2 7 1 3 6 9\"`).",
    examples: [
      { input: "root = 4 2 7 1 3 6 9", output: "4 7 2 9 6 3 1" },
      { input: "root = 1 2", output: "1 # 2", explain: "The single left child becomes a right child." },
      { input: "root = (empty)", output: "(empty)" }
    ],
    constraints: ["`0 <= nodes <= 100`", "`-100 <= val <= 100`"],
    starter: String.raw`#include <stdio.h>
#include <stdlib.h>

struct node {
    int val;
    struct node *left;
    struct node *right;
};

/* Swap left and right at every node; return the root. */
struct node *invert(struct node *t)
{
    /* TODO: base case, swap, recurse on both children */
    return t;
}

/* ---- test helpers: build a tree from level order, "#" = no child ---- */
static struct node *new_node(int v)
{
    struct node *n = malloc(sizeof *n);
    if (n == NULL)
        exit(1);
    n->val = v;
    n->left = n->right = NULL;
    return n;
}

/* Read the next token: 0 = end, 1 = number in *v, 2 = "#". */
static int next_tok(const char **s, int *v)
{
    while (**s == ' ')
        (*s)++;
    if (**s == '\0')
        return 0;
    if (**s == '#') {
        (*s)++;
        return 2;
    }
    char *end;
    *v = (int)strtol(*s, &end, 10);
    *s = end;
    return 1;
}

static struct node *build(const char *s)
{
    struct node *q[128];
    int qh = 0, qt = 0, v;
    if (next_tok(&s, &v) != 1)
        return NULL;
    struct node *root = new_node(v);
    q[qt++] = root;
    while (qh < qt) {
        struct node *p = q[qh++];
        int k = next_tok(&s, &v);
        if (k == 0) break;
        if (k == 1) q[qt++] = p->left = new_node(v);
        k = next_tok(&s, &v);
        if (k == 0) break;
        if (k == 1) q[qt++] = p->right = new_node(v);
    }
    return root;
}

static int same_tree(const struct node *a, const struct node *b)
{
    if (a == NULL || b == NULL)
        return a == b;
    return a->val == b->val && same_tree(a->left, b->left)
                            && same_tree(a->right, b->right);
}

static void free_tree(struct node *t)
{
    if (t == NULL)
        return;
    free_tree(t->left);
    free_tree(t->right);
    free(t);                           /* post-order: children first */
}

static int passed = 0, total = 0;

static void check(const char *name, const char *in, const char *want)
{
    struct node *t = build(in);
    struct node *w = build(want);
    t = invert(t);
    total++;
    if (same_tree(t, w))
        passed++;
    else
        printf("FAIL %s\n", name);
    free_tree(t);
    free_tree(w);
}

int main(void)
{
    check("full tree", "4 2 7 1 3 6 9", "4 7 2 9 6 3 1");
    check("three nodes", "2 1 3", "2 3 1");
    check("empty", "", "");
    check("single", "1", "1");
    check("left child only", "1 2", "1 # 2");
    check("right chain", "1 # 2 # 3", "1 2 # 3");
    check("uneven", "5 3 8 1 4 # 9 # 2", "5 8 3 9 # 4 1 # # # # 2");

    struct node *t = build("8 4 12 2 6 # 14 1");
    struct node *copy = build("8 4 12 2 6 # 14 1");
    t = invert(invert(t));
    total++;
    if (same_tree(t, copy) && t->left != NULL && t->left->val == 4)
        passed++;
    else
        printf("FAIL invert twice\n");
    free_tree(t);
    free_tree(copy);

    printf("Passed %d/%d tests\n", passed, total);
    return 0;
}`,
    tests: 8,
    hints: [
      "Base case: an empty tree (`t == NULL`) is its own mirror.",
      "Swap the two child pointers with a temporary: `struct node *tmp = t->left; t->left = t->right; t->right = tmp;`.",
      "Then call `invert` on both children (order does not matter) and return `t`."
    ],
    solution: String.raw`#include <stdio.h>
#include <stdlib.h>

struct node {
    int val;
    struct node *left;
    struct node *right;
};

/* Swap left and right at every node; return the root. */
struct node *invert(struct node *t)
{
    if (t == NULL)
        return NULL;

    struct node *tmp = t->left;
    t->left = t->right;
    t->right = tmp;

    invert(t->left);
    invert(t->right);
    return t;
}

/* ---- test helpers: build a tree from level order, "#" = no child ---- */
static struct node *new_node(int v)
{
    struct node *n = malloc(sizeof *n);
    if (n == NULL)
        exit(1);
    n->val = v;
    n->left = n->right = NULL;
    return n;
}

/* Read the next token: 0 = end, 1 = number in *v, 2 = "#". */
static int next_tok(const char **s, int *v)
{
    while (**s == ' ')
        (*s)++;
    if (**s == '\0')
        return 0;
    if (**s == '#') {
        (*s)++;
        return 2;
    }
    char *end;
    *v = (int)strtol(*s, &end, 10);
    *s = end;
    return 1;
}

static struct node *build(const char *s)
{
    struct node *q[128];
    int qh = 0, qt = 0, v;
    if (next_tok(&s, &v) != 1)
        return NULL;
    struct node *root = new_node(v);
    q[qt++] = root;
    while (qh < qt) {
        struct node *p = q[qh++];
        int k = next_tok(&s, &v);
        if (k == 0) break;
        if (k == 1) q[qt++] = p->left = new_node(v);
        k = next_tok(&s, &v);
        if (k == 0) break;
        if (k == 1) q[qt++] = p->right = new_node(v);
    }
    return root;
}

static int same_tree(const struct node *a, const struct node *b)
{
    if (a == NULL || b == NULL)
        return a == b;
    return a->val == b->val && same_tree(a->left, b->left)
                            && same_tree(a->right, b->right);
}

static void free_tree(struct node *t)
{
    if (t == NULL)
        return;
    free_tree(t->left);
    free_tree(t->right);
    free(t);                           /* post-order: children first */
}

static int passed = 0, total = 0;

static void check(const char *name, const char *in, const char *want)
{
    struct node *t = build(in);
    struct node *w = build(want);
    t = invert(t);
    total++;
    if (same_tree(t, w))
        passed++;
    else
        printf("FAIL %s\n", name);
    free_tree(t);
    free_tree(w);
}

int main(void)
{
    check("full tree", "4 2 7 1 3 6 9", "4 7 2 9 6 3 1");
    check("three nodes", "2 1 3", "2 3 1");
    check("empty", "", "");
    check("single", "1", "1");
    check("left child only", "1 2", "1 # 2");
    check("right chain", "1 # 2 # 3", "1 2 # 3");
    check("uneven", "5 3 8 1 4 # 9 # 2", "5 8 3 9 # 4 1 # # # # 2");

    struct node *t = build("8 4 12 2 6 # 14 1");
    struct node *copy = build("8 4 12 2 6 # 14 1");
    t = invert(invert(t));
    total++;
    if (same_tree(t, copy) && t->left != NULL && t->left->val == 4)
        passed++;
    else
        printf("FAIL invert twice\n");
    free_tree(t);
    free_tree(copy);

    printf("Passed %d/%d tests\n", passed, total);
    return 0;
}`,
    complexity: "O(n) time, O(h) stack depth for a tree of height h",
    explain: "The mirror of a tree is: the same root, with the mirror of the right subtree on the left and the mirror of the left subtree on the right. The code says exactly that: swap the two pointers, then fix each subtree recursively. Only pointers move; no node is allocated, copied or freed, and each node is visited once. The swap needs a temporary, because after `t->left = t->right;` the old left pointer would be lost. A seasoned reader notices that this is a pre-order walk (work on the node, then the children), but post-order works just as well here, and that the starter's `return t;` already passes the symmetric tests, which is why the harness includes lopsided trees like `1 2` and `1 # 2 # 3`. Inverting twice gives back the original tree, which the last test uses as a cheap self-check." },

  { id: "bintree-2", title: "Validate a binary search tree", difficulty: "Medium",
    statement: "Return `true` if the tree is a valid **binary search tree**: for every node, **all** values in its left subtree are strictly smaller, and **all** values in its right subtree are strictly bigger. Checking only a node against its direct children is not enough. Values can be anywhere in the `int` range, including `INT_MIN` and `INT_MAX`.",
    examples: [
      { input: "root = 2 1 3", output: "true" },
      { input: "root = 5 1 4 # # 3 6", output: "false", explain: "4 is in the right subtree of 5 but is smaller than 5." },
      { input: "root = 5 4 6 # # 3 7", output: "false", explain: "Each parent-child pair looks fine (6 > 3), but 3 sits in the right subtree of 5." }
    ],
    constraints: ["`0 <= nodes <= 100`", "`INT_MIN <= val <= INT_MAX`", "Duplicates are not allowed in a valid BST", "An empty tree is valid"],
    starter: String.raw`#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

struct node {
    int val;
    struct node *left;
    struct node *right;
};

/* Return true if t is a valid BST (strict: no duplicates). */
bool is_valid_bst(const struct node *t)
{
    /* TODO: check each node against the bounds set by its ancestors */
    (void)t;
    return false;
}

/* ---- test helpers: build a tree from level order, "#" = no child ---- */
static struct node *new_node(int v)
{
    struct node *n = malloc(sizeof *n);
    if (n == NULL)
        exit(1);
    n->val = v;
    n->left = n->right = NULL;
    return n;
}

/* Read the next token: 0 = end, 1 = number in *v, 2 = "#". */
static int next_tok(const char **s, int *v)
{
    while (**s == ' ')
        (*s)++;
    if (**s == '\0')
        return 0;
    if (**s == '#') {
        (*s)++;
        return 2;
    }
    char *end;
    *v = (int)strtol(*s, &end, 10);
    *s = end;
    return 1;
}

static struct node *build(const char *s)
{
    struct node *q[128];
    int qh = 0, qt = 0, v;
    if (next_tok(&s, &v) != 1)
        return NULL;
    struct node *root = new_node(v);
    q[qt++] = root;
    while (qh < qt) {
        struct node *p = q[qh++];
        int k = next_tok(&s, &v);
        if (k == 0) break;
        if (k == 1) q[qt++] = p->left = new_node(v);
        k = next_tok(&s, &v);
        if (k == 0) break;
        if (k == 1) q[qt++] = p->right = new_node(v);
    }
    return root;
}

static void free_tree(struct node *t)
{
    if (t == NULL)
        return;
    free_tree(t->left);
    free_tree(t->right);
    free(t);
}

static int passed = 0, total = 0;

static void check(const char *name, const char *in, bool want)
{
    struct node *t = build(in);
    total++;
    if (is_valid_bst(t) == want)
        passed++;
    else
        printf("FAIL %s\n", name);
    free_tree(t);
}

int main(void)
{
    check("small valid", "2 1 3", true);
    check("right child too small", "5 1 4 # # 3 6", false);
    check("empty", "", true);
    check("duplicate", "1 1", false);
    check("grandchild breaks rule", "5 4 6 # # 3 7", false);
    check("INT_MAX alone", "2147483647", true);
    check("INT_MIN and INT_MAX", "-2147483648 # 2147483647", true);
    check("deep violation", "10 5 15 # # 6 20", false);
    check("full valid", "8 4 12 2 6 10 14", true);

    printf("Passed %d/%d tests\n", passed, total);
    return 0;
}`,
    tests: 9,
    hints: [
      "Each node has a range it must fall in, set by its ancestors: going left sets an upper bound (the parent), going right sets a lower bound.",
      "Write a helper `ok(t, lo, hi)` where `lo` and `hi` are **pointers to the bounding nodes**, or `NULL` for \"no bound\". This avoids needing a value smaller than `INT_MIN`.",
      "In the helper: empty is valid; fail if `lo && t->val <= lo->val` or `hi && t->val >= hi->val`; then recurse with `ok(t->left, lo, t) && ok(t->right, t, hi)`."
    ],
    solution: String.raw`#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

struct node {
    int val;
    struct node *left;
    struct node *right;
};

/* lo and hi are the nodes that bound t's value, or NULL for no bound. */
static bool in_range(const struct node *t,
                     const struct node *lo, const struct node *hi)
{
    if (t == NULL)
        return true;
    if (lo != NULL && t->val <= lo->val)
        return false;
    if (hi != NULL && t->val >= hi->val)
        return false;
    return in_range(t->left, lo, t)        /* left: t is the new upper bound */
        && in_range(t->right, t, hi);      /* right: t is the new lower bound */
}

/* Return true if t is a valid BST (strict: no duplicates). */
bool is_valid_bst(const struct node *t)
{
    return in_range(t, NULL, NULL);
}

/* ---- test helpers: build a tree from level order, "#" = no child ---- */
static struct node *new_node(int v)
{
    struct node *n = malloc(sizeof *n);
    if (n == NULL)
        exit(1);
    n->val = v;
    n->left = n->right = NULL;
    return n;
}

/* Read the next token: 0 = end, 1 = number in *v, 2 = "#". */
static int next_tok(const char **s, int *v)
{
    while (**s == ' ')
        (*s)++;
    if (**s == '\0')
        return 0;
    if (**s == '#') {
        (*s)++;
        return 2;
    }
    char *end;
    *v = (int)strtol(*s, &end, 10);
    *s = end;
    return 1;
}

static struct node *build(const char *s)
{
    struct node *q[128];
    int qh = 0, qt = 0, v;
    if (next_tok(&s, &v) != 1)
        return NULL;
    struct node *root = new_node(v);
    q[qt++] = root;
    while (qh < qt) {
        struct node *p = q[qh++];
        int k = next_tok(&s, &v);
        if (k == 0) break;
        if (k == 1) q[qt++] = p->left = new_node(v);
        k = next_tok(&s, &v);
        if (k == 0) break;
        if (k == 1) q[qt++] = p->right = new_node(v);
    }
    return root;
}

static void free_tree(struct node *t)
{
    if (t == NULL)
        return;
    free_tree(t->left);
    free_tree(t->right);
    free(t);
}

static int passed = 0, total = 0;

static void check(const char *name, const char *in, bool want)
{
    struct node *t = build(in);
    total++;
    if (is_valid_bst(t) == want)
        passed++;
    else
        printf("FAIL %s\n", name);
    free_tree(t);
}

int main(void)
{
    check("small valid", "2 1 3", true);
    check("right child too small", "5 1 4 # # 3 6", false);
    check("empty", "", true);
    check("duplicate", "1 1", false);
    check("grandchild breaks rule", "5 4 6 # # 3 7", false);
    check("INT_MAX alone", "2147483647", true);
    check("INT_MIN and INT_MAX", "-2147483648 # 2147483647", true);
    check("deep violation", "10 5 15 # # 6 20", false);
    check("full valid", "8 4 12 2 6 10 14", true);

    printf("Passed %d/%d tests\n", passed, total);
    return 0;
}`,
    complexity: "O(n) time, O(h) stack depth",
    explain: "The BST rule is about whole subtrees, so each node must sit inside an open interval set by **all** its ancestors: every time you go left, the parent becomes the new upper bound; every time you go right, it becomes the new lower bound. Passing those bounds down the recursion checks every node against every ancestor in one O(n) walk. The classic wrong answer compares a node only with its two children; it accepts `5 4 6 # # 3 7`, where 3 is a fine left child of 6 but illegally sits right of 5. The second trap is the sentinel: using `INT_MIN` and `INT_MAX` as \"no bound\" breaks on trees that contain those values. Passing **pointers to the bounding nodes**, with `NULL` meaning no bound, needs no sentinel at all (widening to `long long` also works, but only because it is wider). A seasoned reader also reads the `const struct node *` parameters as a promise: this function only looks. Another valid approach is an in-order walk that checks each value is bigger than the previous one." },

  { id: "bintree-3", title: "Lowest common ancestor in a BST", difficulty: "Medium",
    statement: "Given a **binary search tree** and two values `p` and `q` that are both in it, return the node that is their **lowest common ancestor**: the deepest node that has both in its subtree. A node counts as an ancestor of itself. Use the BST ordering so you only walk **one path** down from the root.",
    examples: [
      { input: "root = 6 2 8 0 4 7 9 # # 3 5, p = 2, q = 8", output: "6" },
      { input: "root = 6 2 8 0 4 7 9 # # 3 5, p = 2, q = 4", output: "2", explain: "2 is an ancestor of 4, and of itself." },
      { input: "root = 2 1, p = 2, q = 1", output: "2" }
    ],
    constraints: ["`2 <= nodes <= 100`", "All values are distinct", "`p` and `q` are both in the tree (they may be equal)"],
    starter: String.raw`#include <stdio.h>
#include <stdlib.h>

struct node {
    int val;
    struct node *left;
    struct node *right;
};

/* Return the lowest common ancestor of values p and q in BST t. */
const struct node *lca(const struct node *t, int p, int q)
{
    /* TODO: go left while both are smaller, right while both are bigger */
    (void)t; (void)p; (void)q;
    return NULL;
}

/* ---- test helpers: build a tree from level order, "#" = no child ---- */
static struct node *new_node(int v)
{
    struct node *n = malloc(sizeof *n);
    if (n == NULL)
        exit(1);
    n->val = v;
    n->left = n->right = NULL;
    return n;
}

/* Read the next token: 0 = end, 1 = number in *v, 2 = "#". */
static int next_tok(const char **s, int *v)
{
    while (**s == ' ')
        (*s)++;
    if (**s == '\0')
        return 0;
    if (**s == '#') {
        (*s)++;
        return 2;
    }
    char *end;
    *v = (int)strtol(*s, &end, 10);
    *s = end;
    return 1;
}

static struct node *build(const char *s)
{
    struct node *q[128];
    int qh = 0, qt = 0, v;
    if (next_tok(&s, &v) != 1)
        return NULL;
    struct node *root = new_node(v);
    q[qt++] = root;
    while (qh < qt) {
        struct node *p = q[qh++];
        int k = next_tok(&s, &v);
        if (k == 0) break;
        if (k == 1) q[qt++] = p->left = new_node(v);
        k = next_tok(&s, &v);
        if (k == 0) break;
        if (k == 1) q[qt++] = p->right = new_node(v);
    }
    return root;
}

static void free_tree(struct node *t)
{
    if (t == NULL)
        return;
    free_tree(t->left);
    free_tree(t->right);
    free(t);
}

static int passed = 0, total = 0;

static void check(const char *name, const struct node *t, int p, int q, int want)
{
    const struct node *got = lca(t, p, q);
    total++;
    if (got != NULL && got->val == want)
        passed++;
    else
        printf("FAIL %s\n", name);
}

int main(void)
{
    struct node *t = build("6 2 8 0 4 7 9 # # 3 5");
    check("split at root", t, 2, 8, 6);
    check("ancestor is p", t, 2, 4, 2);
    check("deep split", t, 3, 5, 4);
    check("order of p, q swapped", t, 5, 0, 2);
    check("right side", t, 7, 9, 8);
    check("root is p", t, 6, 9, 6);
    check("p equals q", t, 3, 3, 3);
    free_tree(t);

    struct node *small = build("2 1");
    check("two nodes", small, 2, 1, 2);
    free_tree(small);

    printf("Passed %d/%d tests\n", passed, total);
    return 0;
}`,
    tests: 8,
    hints: [
      "Start at the root. If **both** `p` and `q` are smaller than the current value, the answer is in the left subtree. If both are bigger, it is in the right subtree.",
      "Otherwise they split here (one on each side), or one of them **is** this node. Either way, this node is the answer.",
      "A simple loop is enough: `while (t) { if (p < t->val && q < t->val) t = t->left; else if (...) t = t->right; else return t; }`."
    ],
    solution: String.raw`#include <stdio.h>
#include <stdlib.h>

struct node {
    int val;
    struct node *left;
    struct node *right;
};

/* Return the lowest common ancestor of values p and q in BST t. */
const struct node *lca(const struct node *t, int p, int q)
{
    while (t != NULL) {
        if (p < t->val && q < t->val)
            t = t->left;              /* both on the left */
        else if (p > t->val && q > t->val)
            t = t->right;             /* both on the right */
        else
            return t;                 /* they split here, or one is t */
    }
    return NULL;                      /* only if p or q is missing */
}

/* ---- test helpers: build a tree from level order, "#" = no child ---- */
static struct node *new_node(int v)
{
    struct node *n = malloc(sizeof *n);
    if (n == NULL)
        exit(1);
    n->val = v;
    n->left = n->right = NULL;
    return n;
}

/* Read the next token: 0 = end, 1 = number in *v, 2 = "#". */
static int next_tok(const char **s, int *v)
{
    while (**s == ' ')
        (*s)++;
    if (**s == '\0')
        return 0;
    if (**s == '#') {
        (*s)++;
        return 2;
    }
    char *end;
    *v = (int)strtol(*s, &end, 10);
    *s = end;
    return 1;
}

static struct node *build(const char *s)
{
    struct node *q[128];
    int qh = 0, qt = 0, v;
    if (next_tok(&s, &v) != 1)
        return NULL;
    struct node *root = new_node(v);
    q[qt++] = root;
    while (qh < qt) {
        struct node *p = q[qh++];
        int k = next_tok(&s, &v);
        if (k == 0) break;
        if (k == 1) q[qt++] = p->left = new_node(v);
        k = next_tok(&s, &v);
        if (k == 0) break;
        if (k == 1) q[qt++] = p->right = new_node(v);
    }
    return root;
}

static void free_tree(struct node *t)
{
    if (t == NULL)
        return;
    free_tree(t->left);
    free_tree(t->right);
    free(t);
}

static int passed = 0, total = 0;

static void check(const char *name, const struct node *t, int p, int q, int want)
{
    const struct node *got = lca(t, p, q);
    total++;
    if (got != NULL && got->val == want)
        passed++;
    else
        printf("FAIL %s\n", name);
}

int main(void)
{
    struct node *t = build("6 2 8 0 4 7 9 # # 3 5");
    check("split at root", t, 2, 8, 6);
    check("ancestor is p", t, 2, 4, 2);
    check("deep split", t, 3, 5, 4);
    check("order of p, q swapped", t, 5, 0, 2);
    check("right side", t, 7, 9, 8);
    check("root is p", t, 6, 9, 6);
    check("p equals q", t, 3, 3, 3);
    free_tree(t);

    struct node *small = build("2 1");
    check("two nodes", small, 2, 1, 2);
    free_tree(small);

    printf("Passed %d/%d tests\n", passed, total);
    return 0;
}`,
    complexity: "O(h) time for a tree of height h (O(log n) if balanced, O(n) if it is a chain), O(1) space",
    explain: "In a BST every value has exactly one path from the root, decided by `<` and `>`. While `p` and `q` would take the same turn, they are both still below the current node's child, so go that way. The first node where they would take **different** turns, or where one of them equals the node, is the deepest node with both underneath: the LCA. This uses the search path from the lesson, so it touches only O(h) nodes, unlike the general binary-tree LCA, which must search both subtrees. The function is a loop rather than recursion because each step makes only one call at the end (a tail call), so a loop is the natural shape and uses no stack. A seasoned reader notices the strict comparisons: `<` and `>` (not `<=`) make the equal case fall into the `else`, which is exactly the \"a node is its own ancestor\" rule. The return type `const struct node *` matches the `const` parameter: the caller gets a read-only view into the tree." }
]);
