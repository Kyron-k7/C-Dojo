Dojo.drills("numbers", {
  intro: "The matrix problems on LeetCode train the same index arithmetic you need for models. The drills below are three moves every network uses.",
  map: [
    { concept: "Element (r, c) of a flat matrix is at r * cols + c",
      pattern: "Index arithmetic",
      problems: ["867. Transpose Matrix", "1572. Matrix Diagonal Sum", "48. Rotate Image"],
      move: "Write the index formula for the source and the destination first, then the loops." },
    { concept: "A dot product is the unit of work",
      pattern: "Pairwise multiply and accumulate",
      problems: ["1570. Dot Product of Two Sparse Vectors", "311. Sparse Matrix Multiplication"],
      move: "Accumulate in a wider type than the inputs." },
    { concept: "Keep the best index, not just the best value",
      pattern: "Single pass argmax",
      problems: ["643. Maximum Average Subarray I"],
      move: "Start at index 0 and move only on a strictly larger value." }
  ],
  drills: [
    { id: "numbers-d1",
      title: "Argmax",
      minutes: 2,
      prompt: "Write `int argmax(const float *x, int n)` that returns the index of the largest value (the first one on a tie). `n` is at least 1. Test it in `main` and print `OK`.",
      solution: String.raw`#include <stdio.h>

int argmax(const float *x, int n)
{
    int best = 0;
    for (int i = 1; i < n; i++)
        if (x[i] > x[best])
            best = i;
    return best;
}

int main(void)
{
    const float a[] = {0.1f, 0.7f, 0.2f, 0.7f}, b[] = {-3.0f};
    if (argmax(a, 4) == 1 && argmax(b, 1) == 0)
        puts("OK");
    return 0;
}
`,
      tip: "Reflex: compare against `x[best]`, not against a starting value like 0, so all-negative inputs work." },
    { id: "numbers-d2",
      title: "Transpose a flat matrix",
      minutes: 3,
      prompt: "Write `void transpose(const float *a, float *t, int rows, int cols)`: `t` becomes the `cols` by `rows` transpose of `a`. Test with a 2 by 3 matrix and print `OK`.",
      solution: String.raw`#include <stdio.h>

void transpose(const float *a, float *t, int rows, int cols)
{
    for (int r = 0; r < rows; r++)
        for (int c = 0; c < cols; c++)
            t[c * rows + r] = a[r * cols + c];
}

int main(void)
{
    const float a[] = {1, 2, 3, 4, 5, 6};
    const float want[] = {1, 4, 2, 5, 3, 6};
    float t[6];
    transpose(a, t, 2, 3);
    for (int i = 0; i < 6; i++)
        if (t[i] != want[i])
            return 1;
    puts("OK");
    return 0;
}
`,
      tip: "Reflex: the transposed matrix has width `rows`, so its index is `c * rows + r`." },
    { id: "numbers-d3",
      title: "Mean squared error",
      minutes: 3,
      prompt: "Write `float mse(const float *got, const float *want, int n)`: the average of the squared differences. This is how a network measures how wrong it is. `n` is at least 1. Print `OK` when your tests pass.",
      solution: String.raw`#include <stdio.h>

float mse(const float *got, const float *want, int n)
{
    double s = 0.0;
    for (int i = 0; i < n; i++) {
        double d = (double)got[i] - want[i];
        s += d * d;
    }
    return (float)(s / n);
}

int main(void)
{
    const float a[] = {1, 2, 3}, b[] = {1, 4, 0};
    float e = mse(a, b, 3), want = 13.0f / 3.0f;
    float d = e - want;
    if (mse(a, a, 3) == 0.0f && d < 1e-5f && d > -1e-5f)
        puts("OK");
    return 0;
}
`,
      tip: "Reflex: square the difference, then average. Level 2 starts from exactly this number." }
  ]
});
