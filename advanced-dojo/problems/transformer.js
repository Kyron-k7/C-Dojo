(() => {
  const close = String.raw`static int close_to(float a, float b) { float d = a - b; return d < 1e-3f && d > -1e-3f; }
`;

  const p1 = body => String.raw`#include <stdio.h>
#include <math.h>

void layer_norm(float *x, int n)
{
` + body + String.raw`
}

` + close + String.raw`
int main(void)
{
    int passed = 0;
    float a[2] = {10, 30};
    layer_norm(a, 2);
    passed += close_to(a[0], -1) && close_to(a[1], 1);
    float b[4] = {1, 1, 3, 3};
    layer_norm(b, 4);
    passed += close_to(b[0], -1) && close_to(b[3], 1);
    float c[3] = {5, 5, 5};
    layer_norm(c, 3);
    passed += close_to(c[0], 0) && close_to(c[2], 0);
    float d[3] = {100, 200, 300};
    layer_norm(d, 3);
    passed += close_to(d[0], -1.22474f) && close_to(d[1], 0);
    printf("Passed %d/4 tests\n", passed);
    return 0;
}`;

  const p2 = body => String.raw`#include <stdio.h>

void head_scores(const float *q, const float *k, int d, int heads, float *score)
{
` + body + String.raw`
}

` + close + String.raw`
int main(void)
{
    int passed = 0;
    const float q[4] = {1, 2, 3, 4}, k[4] = {5, 6, 7, 8};
    float s[4] = {0};
    head_scores(q, k, 4, 2, s);
    passed += close_to(s[0], 17);
    passed += close_to(s[1], 53);
    head_scores(q, k, 4, 1, s);
    passed += close_to(s[0], 70);
    head_scores(q, k, 4, 4, s);
    passed += close_to(s[0], 5);
    passed += close_to(s[3], 32);
    printf("Passed %d/5 tests\n", passed);
    return 0;
}`;

  const p3 = body => String.raw`#include <stdio.h>

static float relu(float v) { return v > 0 ? v : 0; }

void think(float *x, int n, const float *up, const float *down, int m)
{
` + body + String.raw`
}

` + close + String.raw`
int main(void)
{
    int passed = 0;
    /* 2 numbers, 3 in the middle */
    const float up[6]   = {1, 0,   0, 1,   -1, -1};
    const float down[6] = {1, 0, 0,   0, 1, 2};

    float a[2] = {2, 3};
    think(a, 2, up, down, 3);
    passed += close_to(a[0], 4);       /* 2 + 2 */
    passed += close_to(a[1], 6);       /* 3 + 3 + 0 */

    float b[2] = {-1, -2};
    think(b, 2, up, down, 3);
    passed += close_to(b[0], -1);      /* -1 + 0 */
    passed += close_to(b[1], 4);       /* -2 + 0 + 2 * 3 */

    float c[2] = {0, 0};
    think(c, 2, up, down, 3);
    passed += close_to(c[0], 0) && close_to(c[1], 0);
    printf("Passed %d/5 tests\n", passed);
    return 0;
}`;

  Dojo.problems("transformer", [
    { id: "transformer-1", title: "Same loudness", difficulty: "Easy",
      statement: "Write `void layer_norm(float *x, int n)`. In place, take away the mean, then divide by `sqrtf(var + 1e-5f)`, where `var` is the average of the squared distances from the mean.",
      examples: [ { input: "x = [10, 30]", output: "[-1, 1]" } ],
      constraints: ["Change `x` in place", "A list of equal numbers must become all zeros"],
      starter: p1(String.raw`    /* TODO: mean, then var, then rescale every number */
    (void)x; (void)n; (void)sqrtf;`),
      tests: 4,
      hints: [ "Work out the mean in one loop and `var` in a second.", "`x[i] = (x[i] - mean) / sqrtf(var + 1e-5f);`" ],
      solution: p1(String.raw`    float mean = 0, var = 0;
    for (int i = 0; i < n; i++)
        mean += x[i] / (float)n;
    for (int i = 0; i < n; i++)
        var += (x[i] - mean) * (x[i] - mean) / (float)n;
    for (int i = 0; i < n; i++)
        x[i] = (x[i] - mean) / sqrtf(var + 1e-5f);`),
      complexity: "O(n) time, O(1) space",
      explain: "Both passes are needed: the spread is measured around the mean. The tiny `1e-5f` stops a divide by zero when all numbers are equal."
    },
    { id: "transformer-2", title: "Cut into heads", difficulty: "Medium",
      statement: "A query `q` and a key `k` have `d` numbers each. Cut both into `heads` equal slices. Write `void head_scores(const float *q, const float *k, int d, int heads, float *score)` so that `score[h]` is the dot product of slice `h` only.",
      examples: [ { input: "q = [1,2,3,4], k = [5,6,7,8], heads = 2", output: "[17, 53]" } ],
      constraints: ["`d` divides evenly by `heads`", "Each `score[h]` starts from 0"],
      starter: p2(String.raw`    /* TODO: one dot product per head */
    (void)q; (void)k; (void)d; (void)heads; (void)score;`),
      tests: 5,
      hints: [ "`int size = d / heads;`", "Slice `h` starts at index `h * size`." ],
      solution: p2(String.raw`    int size = d / heads;
    for (int h = 0; h < heads; h++) {
        score[h] = 0;
        for (int i = h * size; i < (h + 1) * size; i++)
            score[h] += q[i] * k[i];
    }`),
      complexity: "O(d)",
      explain: "Splitting into heads costs no extra multiplications: the same `d` pairs are used, but they give several separate answers."
    },
    { id: "transformer-3", title: "Think and keep", difficulty: "Hard",
      statement: "Write `void think(float *x, int n, const float *up, const float *down, int m)`: a feed-forward step with a residual. First `mid[j] = relu(row j of up times x)` for `m` middle numbers. Then **add** `row i of down times mid` to `x[i]`. `up` is `m` rows of `n`, `down` is `n` rows of `m`. `m` is at most 64.",
      examples: [ { input: "x = [2, 3], up = [1,0; 0,1; -1,-1], down = [1,0,0; 0,1,2]", output: "x = [4, 6]" } ],
      constraints: ["Fill all of `mid` before changing `x`", "Add to `x`, do not replace it"],
      starter: p3(String.raw`    /* TODO: up, bend with relu, down, and add to x */
    (void)x; (void)n; (void)up; (void)down; (void)m; (void)relu;`),
      tests: 5,
      hints: [ "Keep a `float mid[64];`.", "Row `j` of `up` starts at `up + j * n`. Row `i` of `down` starts at `down + i * m`.", "`x[i] += down[i * m + j] * mid[j];`" ],
      solution: p3(String.raw`    float mid[64];
    for (int j = 0; j < m; j++) {
        float s = 0;
        for (int i = 0; i < n; i++)
            s += up[j * n + i] * x[i];
        mid[j] = relu(s);
    }
    for (int i = 0; i < n; i++)
        for (int j = 0; j < m; j++)
            x[i] += down[i * m + j] * mid[j];`),
      complexity: "O(n * m)",
      explain: "`mid` is built from the old `x`, so it must be complete before `x` starts to change. The `+=` is the residual connection."
    }
  ]);
})();
