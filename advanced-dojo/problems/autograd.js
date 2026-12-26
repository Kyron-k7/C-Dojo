(() => {
  const top = String.raw`#include <stdio.h>

struct node { float val, grad; int a, b; char op; };
`;
  const prog = (sig, body, main) => top + "\n" + sig + "\n{\n" + body + "\n}\n\nint main(void)\n{\n" + main + "\n    return 0;\n}";

  const m1 = String.raw`    struct node t[3] = { {2, 0, -1, -1, 'v'}, {7, 0, -1, -1, 'v'}, {14, 1, 0, 1, '*'} };
    struct node u[3] = { {2, 1, -1, -1, 'v'}, {7, 0, -1, -1, 'v'}, {9, 5, 0, 1, '+'} };
    struct node s[2] = { {3, 0, -1, -1, 'v'}, {9, 1, 0, 0, '*'} };
    int passed = 0;
    pass_blame(t, 2);
    passed += t[0].grad == 7;
    passed += t[1].grad == 2;
    pass_blame(u, 2);
    passed += u[0].grad == 6;
    passed += u[1].grad == 5;
    pass_blame(s, 1);
    passed += s[0].grad == 6;
    printf("Passed %d/5 tests\n", passed);`;

  const m2 = String.raw`    /* y = (x * w + b) * x, with x = 2, w = 3, b = 1 */
    struct node t[6] = {
        {2, 9, -1, -1, 'v'}, {3, 9, -1, -1, 'v'}, {1, 9, -1, -1, 'v'},
        {6, 9, 0, 1, '*'}, {7, 9, 3, 2, '+'}, {14, 9, 4, 0, '*'} };
    int passed = 0;
    backward(t, 6);
    passed += t[5].grad == 1;
    passed += t[4].grad == 2;
    passed += t[2].grad == 2;
    passed += t[1].grad == 4;
    passed += t[0].grad == 13;
    printf("Passed %d/5 tests\n", passed);`;

  const m3 = String.raw`    /* loss = (w - t) squared, built as: d = w - t; s = square(d) */
    struct node t[4] = { {5, 0, -1, -1, 'v'}, {3, 0, -1, -1, 'v'}, {2, 0, 0, 1, '-'}, {4, 0, 2, -1, 's'} };
    int passed = 0;
    backward(t, 4);
    passed += t[2].grad == 4;
    passed += t[0].grad == 4;
    passed += t[1].grad == -4;
    struct node u[2] = { {-3, 0, -1, -1, 'v'}, {9, 0, 0, -1, 's'} };
    backward(u, 2);
    passed += u[0].grad == -6;
    printf("Passed %d/4 tests\n", passed);`;

  const s1 = "void pass_blame(struct node *t, int i)";
  const s2 = "void backward(struct node *t, int n)";

  Dojo.problems("autograd", [
    { id: "autograd-1", title: "One line of the receipt", difficulty: "Easy",
      statement: "Write `void pass_blame(struct node *t, int i)`: entry `i` is `+` or `*`. Add its share of `t[i].grad` to the parents `t[i].a` and `t[i].b`.",
      examples: [ { input: "2 * 7, blame 1", output: "left gets 7, right gets 2" } ],
      constraints: ["Add to the parents with `+=`", "Both parents may be the same entry"],
      starter: prog(s1, "    /* TODO */\n    (void)t; (void)i;", m1),
      tests: 5,
      hints: ["Read `t[i].a` and `t[i].b` into two ints.", "For `*`, each parent gets the blame times the other parent's `val`."],
      solution: prog(s1, `    int a = t[i].a, b = t[i].b;
    if (t[i].op == '+') {
        t[a].grad += t[i].grad;
        t[b].grad += t[i].grad;
    } else if (t[i].op == '*') {
        t[a].grad += t[i].grad * t[b].val;
        t[b].grad += t[i].grad * t[a].val;
    }`, m1),
      complexity: "O(1)",
      explain: "When both parents are the same entry, the two additions give twice the value: the slope of a square." },
    { id: "autograd-2", title: "Walk the whole tape", difficulty: "Medium",
      statement: "Write `void backward(struct node *t, int n)` for a tape of `n` entries whose output is the last one. The `grad` fields hold old junk: clear them first.",
      examples: [ { input: "y = (x*w + b) * x with x=2, w=3, b=1", output: "dx = 13, dw = 4, db = 2" } ],
      constraints: ["Ops are `v` (input), `+` and `*`"],
      starter: prog(s2, "    /* TODO: clear, set the last grad to 1, walk backwards */\n    (void)t; (void)n;", m2),
      tests: 5,
      hints: ["Three steps: zero every grad, set `t[n - 1].grad = 1`, loop from `n - 1` down to 0.", "Skip entries whose op is `v`."],
      solution: prog(s2, `    for (int i = 0; i < n; i++)
        t[i].grad = 0;
    t[n - 1].grad = 1;
    for (int i = n - 1; i >= 0; i--) {
        int a = t[i].a, b = t[i].b;
        if (t[i].op == '+') {
            t[a].grad += t[i].grad;
            t[b].grad += t[i].grad;
        } else if (t[i].op == '*') {
            t[a].grad += t[i].grad * t[b].val;
            t[b].grad += t[i].grad * t[a].val;
        }
    }`, m2),
      complexity: "O(n)",
      explain: "One walk gives the slope for every input at once." },
    { id: "autograd-3", title: "Teach the engine new moves", difficulty: "Hard",
      statement: "Write `backward` for two new ops: `-` (`a - b`) and `s` (square of `a`; `b` is -1). Clear the grads first and start from the last entry.",
      examples: [ { input: "(5 - 3) squared", output: "slope 4 for the 5, -4 for the 3" } ],
      constraints: ["Only ops `v`, `-`, `s`"],
      starter: prog(s2, "    /* TODO */\n    (void)t; (void)n;", m3),
      tests: 4,
      hints: ["For `-`, the right side gets the blame with its sign flipped.", "The slope of a square is twice the value: `2 * t[a].val`."],
      solution: prog(s2, `    for (int i = 0; i < n; i++)
        t[i].grad = 0;
    t[n - 1].grad = 1;
    for (int i = n - 1; i >= 0; i--) {
        int a = t[i].a, b = t[i].b;
        if (t[i].op == '-') {
            t[a].grad += t[i].grad;
            t[b].grad -= t[i].grad;
        } else if (t[i].op == 's') {
            t[a].grad += t[i].grad * 2 * t[a].val;
        }
    }`, m3),
      complexity: "O(n)",
      explain: "A new operation needs only two things: how to compute it, and how to pass blame through it." }
  ]);
})();
