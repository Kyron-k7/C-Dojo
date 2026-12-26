(() => {
  const head = String.raw`#include <stdio.h>

struct node { float val, grad; int a, b; char op; };

static struct node tape[256];
static int count;

static int push(float val, int a, int b, char op)
{
    tape[count] = (struct node){ val, 0.0f, a, b, op };
    return count++;
}

static int leaf(float v)      { return push(v, -1, -1, 'v'); }
static int add(int a, int b)  { return push(tape[a].val + tape[b].val, a, b, '+'); }
static int mul(int a, int b)  { return push(tape[a].val * tape[b].val, a, b, '*'); }

static void backward(int out)
{
`;
  const tail = String.raw`
}

int main(void)
{
    int a = leaf(2), b = leaf(3);
    int c = add(mul(a, b), a);
    backward(c);
    printf("c = %.0f  da = %.0f  db = %.0f\n", tape[c].val, tape[a].grad, tape[b].grad);

    float w = 0.0f, bias = 0.0f;
    for (int round = 0; round < 500; round++)
        for (int x = 0; x < 4; x++) {
            count = 0;                          /* a fresh tape each time */
            int wn = leaf(w), bn = leaf(bias);
            int pred = add(mul(wn, leaf((float)x)), bn);
            int miss = add(pred, leaf(-(2.0f * x + 1.0f)));
            int loss = mul(miss, miss);
            backward(loss);
            w -= 0.02f * tape[wn].grad;
            bias -= 0.02f * tape[bn].grad;
        }
    printf("w = %.2f  b = %.2f\n", w, bias);
    return 0;
}
`;

  Dojo.section({
    id: "autograd", order: 4, track: "ai",
    title: "Autograd: slopes for free",
    blurb: "Write down every step of a calculation, then walk the list backwards to get all the slopes. It is the engine inside every training library, in a few lines of C.",
    quiz: [
      { kind: "concept",
        q: "`c = a + b`. The blame arriving at `c` is 5. How much goes to `a`?",
        opts: ["2.5", "0", "5", "`a` times 5"],
        a: 2,
        why: "Raising `a` by a little raises `c` by the same little. So `+` passes the blame on unchanged, to both sides." },
      { kind: "concept",
        q: "`c = a * b` with `a = 2`, `b = 7`. The blame at `c` is 1. What does `a` receive?",
        opts: ["7", "2", "14", "1"],
        a: 0,
        why: "Raising `a` by a little raises `c` by that much times `b`. Multiply passes each side the **other** side's value." },
      { kind: "bug",
        q: "For `y = a + a` this gives `a` a slope of 1 instead of 2. Why?",
        code: String.raw`tape[n.a].grad = n.grad;
tape[n.b].grad = n.grad;`,
        opts: ["`+` needs the values", "The second line overwrites the first; it must use `+=`", "`a` cannot be used twice", "The loop runs forwards"],
        a: 1,
        why: "A value used twice receives blame twice, and the shares must be added up." },
      { kind: "concept",
        q: "Why is it enough to walk the tape from the last entry to the first?",
        opts: ["The last entry is always the biggest", "The inputs are stored last", "Order does not matter", "Every entry is used only by entries written after it"],
        a: 3,
        why: "By the time you reach an entry, everything that used it has already added its blame." },
      { kind: "predict",
        q: "What prints?",
        code: String.raw`#include <stdio.h>
int main(void) {
    float x = 3, g = 0;
    g += x;
    g += x;
    printf("%.0f\n", g);
}`,
        opts: ["`3`", "`6`", "`9`", "`0`"],
        a: 1,
        why: "This is the slope of `x * x`: `x` appears twice, and each use adds the other value. The result is `2x`." },
      { kind: "read",
        q: "What does this line start off?",
        code: String.raw`tape[out].grad = 1.0f;
for (int i = out; i >= 0; i--)
    /* pass each grad to its parents */;`,
        opts: ["It sets the learning rate", "It clears the tape", "The output's slope with respect to itself is 1", "It marks the output as trained"],
        a: 2,
        why: "If the output goes up by a little, the output goes up by that little: slope 1. Everything else follows from it." },
      { kind: "concept",
        q: "What does an autograd engine save you from?",
        opts: ["Writing each backward pass by hand", "Choosing the inputs", "Doing the forward pass", "Using memory"],
        a: 0,
        why: "You write only the forward calculation. The tape records it, and one general `backward` does the rest." }
    ],
    lesson: [
      { h: "1. The receipt" },
      { p: "A shop prints every step on a receipt: price times count, then plus tax. If the total is wrong, you read the receipt **from the bottom up** to see which entry caused it. A computer can keep the same receipt for any calculation. It is called the **tape**." },
      { table: [
        ["Line", "What happened", "Value"],
        ["0", "a", "2"],
        ["1", "b", "3"],
        ["2", "line 0 x line 1", "6"],
        ["3", "line 2 + line 0", "8"]
      ] },
      { h: "2. Two rules are enough to start" },
      { list: [
        "**Plus** hands the blame to both sides, unchanged.",
        "**Times** hands each side the blame multiplied by the **other** side's value.",
        "A line used twice **adds up** what it receives."
      ] },
      { code: String.raw`#include <stdio.h>
int main(void) {
    float a = 2, b = 3;
    float m = a * b, c = m + a;
    float gc = 1;                  /* start at the bottom */
    float gm = gc, ga = gc;        /* plus */
    ga += gm * b;                  /* times */
    float gb = gm * a;
    printf("c=%.0f da=%.0f db=%.0f\n", c, ga, gb);
}`,
        caption: "The receipt above, walked backwards by hand. It prints c=8 da=4 db=2." },
      { note: "**Your turn:** change `b` to 10. Guess all three numbers first." },
      { h: "3. Let the program keep the receipt" },
      { p: "Each entry stores its value, its blame, which lines it came from, and what was done. `backward` reads the entries from last to first and applies the matching rule. That is **automatic differentiation**." },
      { code: String.raw`struct node { float val, grad; int a, b; char op; };`,
        caption: "One line of the receipt. a and b are line numbers." },
      { note: "PyTorch does this same thing, with whole matrices on each line instead of single numbers." }
    ],
    task: {
      title: "Build the engine",
      goal: "You will write `backward` for plus and times. The same engine then finds a secret rule without any hand-written gradient.",
      steps: [
        "Set the output's `grad` to 1.",
        "Walk from `out` down to 0.",
        "For `+` add the blame to both parents. For `*` multiply by the other parent's value."
      ],
      starter: head + String.raw`    /* TODO: tape[out].grad = 1, then walk backwards and pass the blame on */
    (void)out;` + tail,
      expected: String.raw`c = 8  da = 4  db = 2
w = 2.00  b = 1.00`,
      hints: [
        "Loop `for (int i = out; i >= 0; i--)` and `switch (tape[i].op)`.",
        "Use `+=` on the parents, never `=`.",
        "For `*`: `tape[n.a].grad += n.grad * tape[n.b].val;` and the mirror image for `n.b`."
      ],
      solution: head + String.raw`    tape[out].grad = 1.0f;
    for (int i = out; i >= 0; i--) {
        struct node n = tape[i];
        if (n.op == '+') {
            tape[n.a].grad += n.grad;
            tape[n.b].grad += n.grad;
        } else if (n.op == '*') {
            tape[n.a].grad += n.grad * tape[n.b].val;
            tape[n.b].grad += n.grad * tape[n.a].val;
        }
    }` + tail,
      explain: "`main` never mentions a gradient formula. It only calculates; the engine works out the slopes."
    }
  });
})();
