(() => {
  const p1 = body => String.raw`#include <stdio.h>
#include <string.h>

int alphabet(const char *text, char *itos)
{
` + body + String.raw`
}

int main(void)
{
    int passed = 0;
    char a[257];
    int n = alphabet("banana", a);
    passed += n == 3;
    passed += n == 3 && memcmp(a, "abn", 3) == 0;
    n = alphabet("to be", a);
    passed += n == 5 && memcmp(a, " beot", 5) == 0;
    passed += alphabet("", a) == 0;
    n = alphabet("zzzz", a);
    passed += n == 1 && a[0] == 'z';
    printf("Passed %d/5 tests\n", passed);
    return 0;
}`;

  const p2 = body => String.raw`#include <stdio.h>

int pick(const float *p, int n, float dart)
{
` + body + String.raw`
}

int main(void)
{
    int passed = 0;
    const float p[3] = {0.5f, 0.25f, 0.25f};
    passed += pick(p, 3, 0.0f) == 0;
    passed += pick(p, 3, 0.49f) == 0;
    passed += pick(p, 3, 0.5f) == 1;
    passed += pick(p, 3, 0.8f) == 2;
    const float q[3] = {0.25f, 0.25f, 0.25f};   /* adds to less than 1 */
    passed += pick(q, 3, 0.9f) == 2;
    printf("Passed %d/5 tests\n", passed);
    return 0;
}`;

  const p3 = body => String.raw`#include <stdio.h>
#include <math.h>

struct node { float val, grad; int a; char op; };

void pass_back(struct node *tape, int i)
{
` + body + String.raw`
}

static int close_to(float a, float b) { float d = a - b; return d < 1e-4f && d > -1e-4f; }

static float slope(char op, float in, float out, float blame)
{
    struct node tape[2] = { {in, 0.0f, -1, 'v'}, {out, blame, 0, op} };
    pass_back(tape, 1);
    return tape[0].grad;
}

int main(void)
{
    int passed = 0;
    passed += close_to(slope('e', 0.0f, 1.0f, 3.0f), 3.0f);
    passed += close_to(slope('e', 1.0f, expf(1.0f), 1.0f), expf(1.0f));
    passed += close_to(slope('l', 4.0f, logf(4.0f), 2.0f), 0.5f);
    passed += close_to(slope('r', 5.0f, 5.0f, 7.0f), 7.0f);
    passed += close_to(slope('r', -5.0f, 0.0f, 7.0f), 0.0f);

    /* the same parent used twice must add up */
    struct node t[3] = { {2.0f, 0.0f, -1, 'v'},
                         {logf(2.0f), 1.0f, 0, 'l'},
                         {2.0f, 1.0f, 0, 'r'} };
    pass_back(t, 2);
    pass_back(t, 1);
    passed += close_to(t[0].grad, 1.5f);
    printf("Passed %d/6 tests\n", passed);
    return 0;
}`;

  Dojo.problems("gpt", [
    { id: "gpt-1", title: "Build the alphabet", difficulty: "Easy",
      statement: "Write `int alphabet(const char *text, char *itos)`. Put each different character of `text` into `itos` once, in order of its byte value, and return how many there are. The text is plain ASCII.",
      examples: [ { input: "\"banana\"", output: "3, itos = a b n" } ],
      constraints: ["`itos` has room for 257 characters", "Cast to `unsigned char` before using a character as an index"],
      starter: p1(String.raw`    /* TODO: mark what you see, then collect the marks in order */
    (void)text; (void)itos;
    return 0;`),
      tests: 5,
      hints: [ "`int seen[256] = {0};`", "After marking, loop `c` from 0 to 255 and keep the marked ones." ],
      solution: p1(String.raw`    int seen[256] = {0}, n = 0;
    for (int i = 0; text[i]; i++)
        seen[(unsigned char)text[i]] = 1;
    for (int c = 0; c < 256; c++)
        if (seen[c])
            itos[n++] = (char)c;
    return n;`),
      complexity: "O(length of text)",
      explain: "Two passes: one to mark, one to collect. Collecting from 0 upward gives the same numbering every time."
    },
    { id: "gpt-2", title: "Spin the wheel", difficulty: "Medium",
      statement: "Write `int pick(const float *p, int n, float dart)`. The chances in `p` are slices laid end to end, starting at 0. Return the index of the slice the dart lands in. A dart exactly on a border belongs to the next slice. If rounding leaves the dart past the end, return `n - 1`.",
      examples: [ { input: "p = [0.5, 0.25, 0.25], dart = 0.8", output: "2" } ],
      constraints: ["`n` is at least 1", "Never read past `p[n - 1]`"],
      starter: p2(String.raw`    /* TODO: walk the slices, taking each away from the dart */
    (void)p; (void)n; (void)dart;
    return 0;`),
      tests: 5,
      hints: [ "Start at `i = 0`.", "While `i < n - 1` and `dart >= p[i]`: subtract `p[i]` and move on." ],
      solution: p2(String.raw`    int i = 0;
    while (i < n - 1 && dart >= p[i])
        dart -= p[i++];
    return i;`),
      complexity: "O(n)",
      explain: "Stopping at `n - 1` keeps you inside the array even when the chances add up to a hair less than 1."
    },
    { id: "gpt-3", title: "Three new rules for the tape", difficulty: "Hard",
      statement: "Write `void pass_back(struct node *tape, int i)` for a node with one parent `a`. Op `'e'` is exp: the parent gets blame times this node's value. Op `'l'` is log: blame divided by the parent's value. Op `'r'` is relu: the blame if this node's value is above 0, else nothing. Any other op does nothing.",
      examples: [ { input: "log node with parent 4 and blame 2", output: "parent gets 0.5" } ],
      constraints: ["Add to the parent's `grad`, never replace it"],
      starter: p3(String.raw`    /* TODO: one branch for each op */
    (void)tape; (void)i;`),
      tests: 6,
      hints: [ "`struct node n = tape[i];`", "For exp: `tape[n.a].grad += n.grad * n.val;`", "For log you need `tape[n.a].val`, the input, not the output." ],
      solution: p3(String.raw`    struct node n = tape[i];
    if (n.op == 'e')
        tape[n.a].grad += n.grad * n.val;
    else if (n.op == 'l')
        tape[n.a].grad += n.grad / tape[n.a].val;
    else if (n.op == 'r' && n.val > 0)
        tape[n.a].grad += n.grad;`),
      complexity: "O(1)",
      explain: "These three rules plus the ones for plus and times are all the calculus your GPT needs."
    }
  ]);
})();
