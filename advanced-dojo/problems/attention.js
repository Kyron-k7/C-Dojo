Dojo.problems("attention", [
  { id: "attention-1", title: "Shares with no peeking", difficulty: "Easy",
    statement: "Write `void shares(const float *score, int n, int t, float *a)`. Positions 0 to `t` get the softmax of their scores. Positions after `t` get 0.",
    examples: [ { input: "score = [0, 0, 9], n = 3, t = 1", output: "a = [0.5, 0.5, 0]" } ],
    constraints: ["`t` is between 0 and `n - 1`", "Future scores must not affect the total"],
    starter: String.raw`#include <stdio.h>
#include <math.h>

void shares(const float *score, int n, int t, float *a)
{
    /* TODO: zero the future, softmax the rest */
    (void)score; (void)t;
    for (int s = 0; s < n; s++)
        a[s] = 0;
}

static int close_to(float x, float y) { return fabsf(x - y) < 1e-4f; }

int main(void)
{
    int passed = 0;
    float a[3];
    const float s[] = {0, 0, 9}, u[] = {1, 0, 0};
    shares(s, 3, 1, a);
    passed += close_to(a[0], 0.5f);
    passed += close_to(a[1], 0.5f);
    passed += close_to(a[2], 0.0f);
    shares(s, 3, 0, a);
    passed += close_to(a[0], 1.0f);
    shares(u, 3, 2, a);
    passed += close_to(a[0], 0.5761f);
    passed += close_to(a[1], 0.2119f);
    printf("Passed %d/6 tests\n", passed);
    return 0;
}`,
    tests: 6,
    hints: [ "Set every `a[s]` to 0 first.", "Both the adding and the dividing loop stop at `t`." ],
    solution: String.raw`#include <stdio.h>
#include <math.h>

void shares(const float *score, int n, int t, float *a)
{
    float total = 0;
    for (int s = 0; s < n; s++)
        a[s] = 0;
    for (int s = 0; s <= t; s++)
        total += a[s] = expf(score[s]);
    for (int s = 0; s <= t; s++)
        a[s] /= total;
}

static int close_to(float x, float y) { return fabsf(x - y) < 1e-4f; }

int main(void)
{
    int passed = 0;
    float a[3];
    const float s[] = {0, 0, 9}, u[] = {1, 0, 0};
    shares(s, 3, 1, a);
    passed += close_to(a[0], 0.5f);
    passed += close_to(a[1], 0.5f);
    passed += close_to(a[2], 0.0f);
    shares(s, 3, 0, a);
    passed += close_to(a[0], 1.0f);
    shares(u, 3, 2, a);
    passed += close_to(a[0], 0.5761f);
    passed += close_to(a[1], 0.2119f);
    printf("Passed %d/6 tests\n", passed);
    return 0;
}`,
    complexity: "O(n) time, O(1) space",
    explain: "A score of 9 in the future changes nothing, because it is never added to the total."
  },
  { id: "attention-2", title: "Ask, match, mix", difficulty: "Medium",
    statement: "Write `float attend(const float *q, const float key[][2], const float *value, int n)`. Each key has 2 numbers. Score each key as its dot product with `q` divided by `sqrt(2)`, softmax the `n` scores, and return the weighted sum of the values.",
    examples: [ { input: "q = [0, 0], any 2 keys, value = [2, 6]", output: "4" } ],
    constraints: ["`n` is at most 16", "All `n` positions are visible"],
    starter: String.raw`#include <stdio.h>
#include <math.h>

float attend(const float *q, const float key[][2], const float *value, int n)
{
    /* TODO: score, softmax, mix */
    (void)q; (void)key; (void)value; (void)n;
    return 0.0f;
}

static int close_to(float x, float y) { return fabsf(x - y) < 1e-3f; }

int main(void)
{
    int passed = 0;
    const float zero[2] = {0, 0}, q[2] = {1, 0}, big[2] = {50, 0};
    const float key[2][2] = {{1, 0}, {0, 1}};
    const float value[2] = {2, 6};
    passed += close_to(attend(zero, key, value, 2), 4.0f);
    passed += close_to(attend(q, key, value, 2), 3.321f);
    passed += close_to(attend(big, key, value, 2), 2.0f);
    passed += close_to(attend(q, key, value, 1), 2.0f);
    printf("Passed %d/4 tests\n", passed);
    return 0;
}`,
    tests: 4,
    hints: [ "Keep a running `total` and a running `mix`; divide once at the end.", "`float w = expf((q[0] * key[s][0] + q[1] * key[s][1]) / sqrtf(2.0f));`" ],
    solution: String.raw`#include <stdio.h>
#include <math.h>

float attend(const float *q, const float key[][2], const float *value, int n)
{
    float total = 0, mix = 0;
    for (int s = 0; s < n; s++) {
        float w = expf((q[0] * key[s][0] + q[1] * key[s][1]) / sqrtf(2.0f));
        total += w;
        mix += w * value[s];
    }
    return mix / total;
}

static int close_to(float x, float y) { return fabsf(x - y) < 1e-3f; }

int main(void)
{
    int passed = 0;
    const float zero[2] = {0, 0}, q[2] = {1, 0}, big[2] = {50, 0};
    const float key[2][2] = {{1, 0}, {0, 1}};
    const float value[2] = {2, 6};
    passed += close_to(attend(zero, key, value, 2), 4.0f);
    passed += close_to(attend(q, key, value, 2), 3.321f);
    passed += close_to(attend(big, key, value, 2), 2.0f);
    passed += close_to(attend(q, key, value, 1), 2.0f);
    printf("Passed %d/4 tests\n", passed);
    return 0;
}`,
    complexity: "O(n) time, O(1) space",
    explain: "Dividing at the end gives the same answer as building the shares first, without storing them."
  },
  { id: "attention-3", title: "Blame for the scores", difficulty: "Hard",
    statement: "Shares `a` are the softmax of `score`, `out` is the sum of `a[i] * v[i]`, and the loss is `(out - want) * (out - want) / 2`. Write `void slopes(const double *score, const double *v, int n, double want, double *g)` giving the slope of the loss for every score. The rule is `g[i] = (out - want) * a[i] * (v[i] - out)`. The test compares you with a wiggle check.",
    examples: [ { input: "score = [0, 0], v = [1, 3], want = 0", output: "g = [-1, 1]" } ],
    constraints: ["`n` is at most 16", "Use `double`"],
    starter: String.raw`#include <stdio.h>
#include <math.h>

void slopes(const double *score, const double *v, int n, double want, double *g)
{
    /* TODO: shares, then out, then the slope of each score */
    (void)score; (void)v; (void)want;
    for (int i = 0; i < n; i++)
        g[i] = 0;
}

static double loss(const double *score, const double *v, int n, double want)
{
    double total = 0, mix = 0;
    for (int i = 0; i < n; i++) {
        total += exp(score[i]);
        mix += exp(score[i]) * v[i];
    }
    double miss = mix / total - want;
    return miss * miss / 2;
}

int main(void)
{
    int passed = 0;
    double s[2] = {0, 0}, v[2] = {1, 3}, g[3];
    slopes(s, v, 2, 0, g);
    passed += fabs(g[0] + 1) < 1e-6;
    passed += fabs(g[1] - 1) < 1e-6;

    double s3[3] = {0.5, -1, 2}, v3[3] = {4, -2, 1};
    slopes(s3, v3, 3, 1, g);
    for (int i = 0; i < 3; i++) {
        double old = s3[i], e = 1e-5;
        s3[i] = old + e;
        double up = loss(s3, v3, 3, 1);
        s3[i] = old - e;
        double down = loss(s3, v3, 3, 1);
        s3[i] = old;
        passed += fabs((up - down) / (2 * e) - g[i]) < 1e-6;
    }
    printf("Passed %d/5 tests\n", passed);
    return 0;
}`,
    tests: 5,
    hints: [ "You need all the shares and `out` before the first slope.", "Keep the shares in `double a[16];`." ],
    solution: String.raw`#include <stdio.h>
#include <math.h>

void slopes(const double *score, const double *v, int n, double want, double *g)
{
    double a[16], total = 0, out = 0;
    for (int i = 0; i < n; i++)
        total += a[i] = exp(score[i]);
    for (int i = 0; i < n; i++) {
        a[i] /= total;
        out += a[i] * v[i];
    }
    for (int i = 0; i < n; i++)
        g[i] = (out - want) * a[i] * (v[i] - out);
}

static double loss(const double *score, const double *v, int n, double want)
{
    double total = 0, mix = 0;
    for (int i = 0; i < n; i++) {
        total += exp(score[i]);
        mix += exp(score[i]) * v[i];
    }
    double miss = mix / total - want;
    return miss * miss / 2;
}

int main(void)
{
    int passed = 0;
    double s[2] = {0, 0}, v[2] = {1, 3}, g[3];
    slopes(s, v, 2, 0, g);
    passed += fabs(g[0] + 1) < 1e-6;
    passed += fabs(g[1] - 1) < 1e-6;

    double s3[3] = {0.5, -1, 2}, v3[3] = {4, -2, 1};
    slopes(s3, v3, 3, 1, g);
    for (int i = 0; i < 3; i++) {
        double old = s3[i], e = 1e-5;
        s3[i] = old + e;
        double up = loss(s3, v3, 3, 1);
        s3[i] = old - e;
        double down = loss(s3, v3, 3, 1);
        s3[i] = old;
        passed += fabs((up - down) / (2 * e) - g[i]) < 1e-6;
    }
    printf("Passed %d/5 tests\n", passed);
    return 0;
}`,
    complexity: "O(n) time, O(n) space",
    explain: "A score only helps if its value is on the side you need. If `v[i]` equals `out`, moving that share changes nothing."
  }
]);
