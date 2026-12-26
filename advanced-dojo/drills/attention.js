Dojo.drills("attention", {
  intro: "Attention is three moves: match, share, mix. Drill them until your fingers know them.",
  map: [
    { concept: "Measure how well two lists match",
      pattern: "Dot product",
      problems: ["1570. Dot Product of Two Sparse Vectors"],
      move: "Multiply place by place and add." },
    { concept: "Only use what came before",
      pattern: "Prefix computation",
      problems: ["303. Range Sum Query - Immutable"],
      move: "Walk forwards and let each position see only the ones up to itself." },
    { concept: "Mix items by their importance",
      pattern: "Weighted average",
      problems: ["2256. Minimum Average Difference"],
      move: "Keep a weighted total and a total weight, then divide." }
  ],
  drills: [
    { id: "attention-d1",
      title: "Scaled match",
      minutes: 2,
      prompt: "Write `float match(const float *q, const float *k, int n)`: the dot product divided by `sqrt(n)`. Test it and print `OK`.",
      solution: String.raw`#include <stdio.h>
#include <math.h>

float match(const float *q, const float *k, int n)
{
    float s = 0;
    for (int i = 0; i < n; i++)
        s += q[i] * k[i];
    return s / sqrtf((float)n);
}

int main(void)
{
    const float a[] = {1, 1, 1, 1}, b[] = {1, -1, 1, -1};
    if (match(a, a, 4) == 2.0f && match(a, b, 4) == 0.0f)
        puts("OK");
    return 0;
}
`,
      tip: "Reflex: multiply, add, divide by the square root of the length." },
    { id: "attention-d2",
      title: "The staircase",
      minutes: 2,
      prompt: "Fill a 4 by 4 table of shares for the case where all scores are equal and no one may look ahead. Check that every row adds up to 1, then print `OK`.",
      solution: String.raw`#include <stdio.h>
#include <math.h>

int main(void)
{
    float a[4][4] = {{0}};
    int ok = 1;
    for (int t = 0; t < 4; t++) {
        float sum = 0;
        for (int s = 0; s <= t; s++)
            a[t][s] = 1.0f / (t + 1);
        for (int s = 0; s < 4; s++)
            sum += a[t][s];
        ok &= fabsf(sum - 1) < 1e-5f && (t == 3 || a[t][t + 1] == 0);
    }
    if (ok)
        puts("OK");
    return 0;
}
`,
      tip: "Reflex: the loop bound `s <= t` is the mask." },
    { id: "attention-d3",
      title: "Wiggle check",
      minutes: 3,
      prompt: "Write `double wiggle(double (*f)(double), double x)` returning the slope of `f` at `x` from a step up and a step down. Test it on `x * x` at 3 and print `OK`.",
      solution: String.raw`#include <stdio.h>
#include <math.h>

double wiggle(double (*f)(double), double x)
{
    double e = 1e-5;
    return (f(x + e) - f(x - e)) / (2 * e);
}

static double square(double x) { return x * x; }

int main(void)
{
    if (fabs(wiggle(square, 3) - 6) < 1e-6)
        puts("OK");
    return 0;
}
`,
      tip: "Reflex: up minus down, over twice the step." }
  ]
});
