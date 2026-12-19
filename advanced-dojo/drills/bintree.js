Dojo.drills("bintree", {
  intro: "Tree problems are a big slice of LeetCode Easy and Medium, and almost all of them are the same three-line shape: a NULL base case, two recursive calls, one line that combines them. Writing that shape without thinking is what makes tree questions fast.",
  map: [
    { concept: "Tree functions read like definitions: NULL base case plus two recursive calls",
      pattern: "DFS recursion on a tree",
      problems: ["104. Maximum Depth of Binary Tree", "543. Diameter of Binary Tree", "110. Balanced Binary Tree", "112. Path Sum"],
      move: "Start every function with `if (t == NULL) return <base>;`, then combine `f(t->left)` and `f(t->right)` in one line." },
    { concept: "Walking two trees in lockstep",
      pattern: "Parallel DFS",
      problems: ["100. Same Tree", "101. Symmetric Tree", "572. Subtree of Another Tree"],
      move: "Handle NULL with `if (!a || !b) return a == b;`, then compare values and recurse on matching children." },
    { concept: "BST search follows one path, so a loop is enough",
      pattern: "BST walk",
      problems: ["700. Search in a Binary Search Tree", "235. Lowest Common Ancestor of a Binary Search Tree", "270. Closest Binary Search Tree Value"],
      move: "`while (t && t->val != v) t = (v < t->val) ? t->left : t->right;` with no recursion and no stack." },
    { concept: "Inserting with the `**` idiom",
      pattern: "Modify a tree in place",
      problems: ["701. Insert into a Binary Search Tree", "450. Delete Node in a BST"],
      move: "Walk `struct node **link = &root;` down to the NULL slot, then `*link = new_node;` so the empty tree needs no special case." },
    { concept: "In-order traversal of a BST visits values in sorted order",
      pattern: "In-order traversal",
      problems: ["94. Binary Tree Inorder Traversal", "230. Kth Smallest Element in a BST", "98. Validate Binary Search Tree", "530. Minimum Absolute Difference in BST"],
      move: "Recurse left, handle the node, recurse right, and carry shared state (a counter, the previous value) through a pointer argument." }
  ],
  drills: [
    { id: "bintree-d1",
      title: "Same tree",
      minutes: 4,
      prompt: "Write `bool same_tree(const struct node *a, const struct node *b)` with `struct node { int val; struct node *left, *right; };`. Return true if both trees have the same shape and the same values (this is LeetCode 100. Same Tree). In `main`, build a few trees from local `struct node` variables (no malloc) and check equal trees, a changed value, a left child vs a right child, and NULL inputs. Print `OK` if every check passes.",
      solution: String.raw`#include <stdio.h>
#include <stdbool.h>
#include <stddef.h>

struct node { int val; struct node *left, *right; };

bool same_tree(const struct node *a, const struct node *b)
{
    if (a == NULL || b == NULL)
        return a == b;              /* equal only if both are NULL */
    return a->val == b->val
        && same_tree(a->left, b->left)
        && same_tree(a->right, b->right);
}

int main(void)
{
    /*  a and b:  1      c:  1      d:  1
                 / \        /            \
                2   3      2              2   */
    struct node a2 = {2, NULL, NULL}, a3 = {3, NULL, NULL}, a1 = {1, &a2, &a3};
    struct node b2 = {2, NULL, NULL}, b3 = {3, NULL, NULL}, b1 = {1, &b2, &b3};
    struct node c2 = {2, NULL, NULL}, c1 = {1, &c2, NULL};
    struct node d2 = {2, NULL, NULL}, d1 = {1, NULL, &d2};

    int ok = same_tree(&a1, &b1)
          && !same_tree(&a1, &c1)
          && !same_tree(&c1, &d1)          /* same values, different shape */
          && same_tree(NULL, NULL)
          && !same_tree(&a1, NULL);
    b3.val = 4;
    ok = ok && !same_tree(&a1, &b1);       /* one value differs */

    if (ok)
        printf("OK\n");
    return ok ? 0 : 1;
}`,
      tip: "The reflex is `if (!a || !b) return a == b;`: one line that covers all three NULL cases. Flip the children in the recursive calls (`a->left` with `b->right`) and you have 101. Symmetric Tree for free." },
    { id: "bintree-d2",
      title: "BST insert with `**` and search with a loop",
      minutes: 6,
      prompt: "With `struct node { int val; struct node *left, *right; };`, write `struct node *bst_insert(struct node *root, int v)` (iterative, using a `struct node **link` that starts at `&root`; return the root, like LeetCode 701), `struct node *bst_search(struct node *root, int v)` (a loop, like LeetCode 700, NULL if absent) and `void bst_free(struct node *t)` (post-order). In `main`, insert 5 3 8 1 4 9 into an empty tree, check the root is 5 and that 4 is the right child of 3, check search finds 4 and not 7, free the tree, and print `OK`.",
      solution: String.raw`#include <stdio.h>
#include <stdlib.h>

struct node { int val; struct node *left, *right; };

struct node *bst_insert(struct node *root, int v)
{
    struct node **link = &root;           /* address of the slot to fill */
    while (*link != NULL)
        link = (v < (*link)->val) ? &(*link)->left : &(*link)->right;

    struct node *n = malloc(sizeof *n);
    if (n == NULL)
        return root;
    n->val = v;
    n->left = n->right = NULL;
    *link = n;                            /* works for the empty tree too */
    return root;
}

struct node *bst_search(struct node *root, int v)
{
    while (root != NULL && root->val != v)
        root = (v < root->val) ? root->left : root->right;
    return root;
}

void bst_free(struct node *t)
{
    if (t == NULL)
        return;
    bst_free(t->left);
    bst_free(t->right);
    free(t);                              /* children first: post-order */
}

int main(void)
{
    int keys[] = { 5, 3, 8, 1, 4, 9 };
    struct node *root = NULL;
    for (size_t i = 0; i < sizeof keys / sizeof keys[0]; i++)
        root = bst_insert(root, keys[i]);

    int ok = root != NULL && root->val == 5
          && root->left != NULL && root->left->right != NULL
          && root->left->right->val == 4;
    struct node *hit = bst_search(root, 4);
    ok = ok && hit != NULL && hit->val == 4
            && bst_search(root, 7) == NULL
            && bst_search(NULL, 1) == NULL;

    bst_free(root);
    if (ok)
        printf("OK\n");
    return ok ? 0 : 1;
}`,
      tip: "Watch the precedence in `&(*link)->left`: `->` binds first, then `&` takes the address of that field. Once this loop is in your fingers, 450. Delete Node in a BST is the same walk followed by a relink through `*link`." },
    { id: "bintree-d3",
      title: "K-th smallest with an in-order counter",
      minutes: 8,
      prompt: "Write `int kth_smallest(const struct node *root, int k)` that returns the k-th smallest value (1-based) in a BST, or -1 if the tree has fewer than k nodes (LeetCode 230. Kth Smallest Element in a BST). Use a recursive in-order helper that takes `int *k` and `int *out`, decrements `*k` at each visited node, and stops early once it hits 0. In `main`, build a BST from 5 3 6 2 4 1 (write a small insert), check k = 1..6 return 1..6 and k = 7 returns -1, free the tree, and print `OK`.",
      solution: String.raw`#include <stdio.h>
#include <stdlib.h>

struct node { int val; struct node *left, *right; };

static struct node *insert(struct node *t, int v)
{
    if (t == NULL) {
        t = malloc(sizeof *t);
        if (t != NULL) { t->val = v; t->left = t->right = NULL; }
        return t;
    }
    if (v < t->val) t->left = insert(t->left, v);
    else            t->right = insert(t->right, v);
    return t;
}

static void free_tree(struct node *t)
{
    if (t == NULL) return;
    free_tree(t->left);
    free_tree(t->right);
    free(t);
}

static void inorder_kth(const struct node *t, int *k, int *out)
{
    if (t == NULL || *k == 0)
        return;
    inorder_kth(t->left, k, out);
    if (*k == 0)
        return;                     /* found in the left subtree */
    if (--*k == 0) {
        *out = t->val;              /* this node is the k-th visited */
        return;
    }
    inorder_kth(t->right, k, out);
}

int kth_smallest(const struct node *root, int k)
{
    int ans = -1;
    inorder_kth(root, &k, &ans);
    return ans;
}

int main(void)
{
    int keys[] = { 5, 3, 6, 2, 4, 1 };
    struct node *root = NULL;
    for (size_t i = 0; i < sizeof keys / sizeof keys[0]; i++)
        root = insert(root, keys[i]);

    int ok = 1;
    for (int k = 1; k <= 6; k++)
        if (kth_smallest(root, k) != k)
            ok = 0;
    if (kth_smallest(root, 7) != -1)
        ok = 0;

    free_tree(root);
    if (ok)
        printf("OK\n");
    return ok ? 0 : 1;
}`,
      tip: "Shared state that survives across recursive calls goes through a pointer, never a plain parameter: a plain `int k` is copied and every call counts from scratch. The same \"carry a pointer to prev\" trick solves 98. Validate Binary Search Tree and 530. Minimum Absolute Difference in BST." }
  ]
});
