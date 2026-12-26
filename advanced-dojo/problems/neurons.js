Dojo.problems("neurons", [
  { id: "neurons-1", title: "One nudge", difficulty: "Easy",
    statement: "Write `float nudge(float w, float x, float target, float step)` that returns the new weight after one learning step: the miss is `w * x - target`, and the weight moves by `-step * miss * x`.",
    examples: [ { input: "w = 0, x = 3, target = 6, step = 0.05", output: "0.9" } ],
    constraints: ["Use `float`", "An input of 0 must leave the weight unchanged"],
    starter: String.raw`#include <stdio.h>

float nudge(float w, float x, float target, float step)
{
    /* TODO: compute the miss, then return the new weight */
    (void)x; (void)target; (void)step;
    return w;
}

static int close_to(float a, float b) { float d = a - b; return d < 1e-4f && d > -1e-4f; }

int main(void)
{
    int passed = 0;
    passed += close_to(nudge(0, 3, 6, 0.05f), 0.9f);
    passed += close_to(nudge(5, 2, 4, 0.1f), 3.8f);
    passed += close_to(nudge(7, 0, 3, 0.5f), 7.0f);
    passed += close_to(nudge(2, 3, 6, 0.5f), 2.0f);
    passed += close_to(nudge(1, -2, 2, 0.1f), 0.2f);
    printf("Passed %d/5 tests\n", passed);
    return 0;
}`,
    tests: 5,
    hints: [ "`float miss = w * x - target;`", "Return `w - step * miss * x`." ],
    solution: String.raw`#include <stdio.h>

float nudge(float w, float x, float target, float step)
{
    float miss = w * x - target;
    return w - step * miss * x;
}

static int close_to(float a, float b) { float d = a - b; return d < 1e-4f && d > -1e-4f; }

int main(void)
{
    int passed = 0;
    passed += close_to(nudge(0, 3, 6, 0.05f), 0.9f);
    passed += close_to(nudge(5, 2, 4, 0.1f), 3.8f);
    passed += close_to(nudge(7, 0, 3, 0.5f), 7.0f);
    passed += close_to(nudge(2, 3, 6, 0.5f), 2.0f);
    passed += close_to(nudge(1, -2, 2, 0.1f), 0.2f);
    printf("Passed %d/5 tests\n", passed);
    return 0;
}`,
    complexity: "O(1)",
    explain: "When the guess is already right the miss is 0 and nothing moves. When the input is 0 the weight had no say, so it is left alone."
  },
  { id: "neurons-2", title: "Train a whole neuron", difficulty: "Medium",
    statement: "Write `void train(float *w, float *b, const float *x, int n, float target, float step)`. The guess is `*b` plus the dot product of `w` and `x`. Update every weight and the bias once, all using the **same** miss.",
    examples: [ { input: "w = [0,0], b = 0, x = [1,2], target = 1, step = 0.1", output: "w = [0.1, 0.2], b = 0.1" } ],
    constraints: ["Compute the miss before changing anything", "Change `w` and `b` in place"],
    starter: String.raw`#include <stdio.h>

void train(float *w, float *b, const float *x, int n, float target, float step)
{
    /* TODO: guess, miss, then update every weight and the bias */
    (void)w; (void)b; (void)x; (void)n; (void)target; (void)step;
}

static int close_to(float a, float c) { float d = a - c; return d < 1e-4f && d > -1e-4f; }

int main(void)
{
    int passed = 0;
    float w[2] = {0, 0}, b = 0;
    const float x[2] = {1, 2};

    train(w, &b, x, 2, 1.0f, 0.1f);
    passed += close_to(w[0], 0.1f);
    passed += close_to(w[1], 0.2f);
    passed += close_to(b, 0.1f);

    train(w, &b, x, 2, 1.0f, 0.1f);      /* guess is now 0.6, miss -0.4 */
    passed += close_to(w[0], 0.14f);
    passed += close_to(w[1], 0.28f);
    passed += close_to(b, 0.14f);

    printf("Passed %d/6 tests\n", passed);
    return 0;
}`,
    tests: 6,
    hints: [ "Start the guess at `*b`, then add `w[i] * x[i]`.", "Store the miss in a variable first. If you recompute it inside the loop, earlier updates change it." ],
    solution: String.raw`#include <stdio.h>

void train(float *w, float *b, const float *x, int n, float target, float step)
{
    float guess = *b;
    for (int i = 0; i < n; i++)
        guess += w[i] * x[i];
    float miss = guess - target;
    for (int i = 0; i < n; i++)
        w[i] -= step * miss * x[i];
    *b -= step * miss;
}

static int close_to(float a, float c) { float d = a - c; return d < 1e-4f && d > -1e-4f; }

int main(void)
{
    int passed = 0;
    float w[2] = {0, 0}, b = 0;
    const float x[2] = {1, 2};

    train(w, &b, x, 2, 1.0f, 0.1f);
    passed += close_to(w[0], 0.1f);
    passed += close_to(w[1], 0.2f);
    passed += close_to(b, 0.1f);

    train(w, &b, x, 2, 1.0f, 0.1f);      /* guess is now 0.6, miss -0.4 */
    passed += close_to(w[0], 0.14f);
    passed += close_to(w[1], 0.28f);
    passed += close_to(b, 0.14f);

    printf("Passed %d/6 tests\n", passed);
    return 0;
}`,
    complexity: "O(n) time, O(1) space",
    explain: "All the updates must be based on the same guess. That is why the miss is worked out once, before any weight moves."
  },
  { id: "neurons-3", title: "Pass the blame back", difficulty: "Hard",
    statement: "Two neurons in a row: `h = relu(w1 * x)` and `y = w2 * h`. Write `void step2(float *w1, float *w2, float x, float target, float step)`. With `miss = y - target`: the gradient for `w2` is `miss * h`. The blame reaching `h` is `miss * w2`, so the gradient for `w1` is `miss * w2 * x`, or 0 when ReLU blocked it (`h` is 0). Use the **old** `w2` for `w1`.",
    examples: [ { input: "w1 = 1, w2 = 1, x = 2, target = 4, step = 0.1", output: "w1 = 1.4, w2 = 1.4" } ],
    constraints: ["Update both weights once", "No gradient passes through ReLU when `h` is 0"],
    starter: String.raw`#include <stdio.h>

void step2(float *w1, float *w2, float x, float target, float step)
{
    /* TODO: go forward, find the miss, then send the blame back */
    (void)w1; (void)w2; (void)x; (void)target; (void)step;
}

static int close_to(float a, float b) { float d = a - b; return d < 1e-4f && d > -1e-4f; }

int main(void)
{
    int passed = 0;
    float a = 1, b = 1;
    step2(&a, &b, 2, 4, 0.1f);
    passed += close_to(a, 1.4f);
    passed += close_to(b, 1.4f);

    a = 2; b = 3;
    step2(&a, &b, 1, 0, 0.1f);       /* h = 2, y = 6 */
    passed += close_to(a, 0.2f);
    passed += close_to(b, 1.8f);

    a = -1; b = 5;
    step2(&a, &b, 2, 3, 0.1f);       /* ReLU blocks */
    passed += close_to(a, -1.0f);
    passed += close_to(b, 5.0f);

    printf("Passed %d/6 tests\n", passed);
    return 0;
}`,
    tests: 6,
    hints: [ "Forward first: `float h = *w1 * x; if (h < 0) h = 0;`", "Work out both gradients before changing either weight.", "`float g1 = h > 0 ? miss * *w2 * x : 0;`" ],
    solution: String.raw`#include <stdio.h>

void step2(float *w1, float *w2, float x, float target, float step)
{
    float h = *w1 * x;
    if (h < 0)
        h = 0;
    float miss = *w2 * h - target;
    float g2 = miss * h;
    float g1 = h > 0 ? miss * *w2 * x : 0;
    *w1 -= step * g1;
    *w2 -= step * g2;
}

static int close_to(float a, float b) { float d = a - b; return d < 1e-4f && d > -1e-4f; }

int main(void)
{
    int passed = 0;
    float a = 1, b = 1;
    step2(&a, &b, 2, 4, 0.1f);
    passed += close_to(a, 1.4f);
    passed += close_to(b, 1.4f);

    a = 2; b = 3;
    step2(&a, &b, 1, 0, 0.1f);       /* h = 2, y = 6 */
    passed += close_to(a, 0.2f);
    passed += close_to(b, 1.8f);

    a = -1; b = 5;
    step2(&a, &b, 2, 3, 0.1f);       /* ReLU blocks */
    passed += close_to(a, -1.0f);
    passed += close_to(b, 5.0f);

    printf("Passed %d/6 tests\n", passed);
    return 0;
}`,
    complexity: "O(1)",
    explain: "This is backpropagation in its smallest form. A big network does the same thing layer by layer, from the last to the first."
  }
]);
