(() => {
  const near = String.raw`static int near_to(float a, float b) { float d = a - b; return d < 0.01f && d > -0.01f; }`;

  const p1 = body => String.raw`#include <stdio.h>

static float leaky(float v) { return v > 0 ? v : 0.1f * v; }

void forward(const float *w, const float *b, const float *x, float *h, int nh, int ni)
{
` + body + String.raw`
}

` + near + String.raw`

int main(void)
{
    const float w[] = {1, 2, -1, -1}, x[] = {3, 1}, b0[] = {0, 0}, b1[] = {-10, 5};
    float h[2] = {9, 9};
    int passed = 0;
    forward(w, b0, x, h, 2, 2);
    passed += near_to(h[0], 5.0f);
    passed += near_to(h[1], -0.4f);
    forward(w, b1, x, h, 2, 2);
    passed += near_to(h[0], -0.5f);
    passed += near_to(h[1], 1.0f);
    printf("Passed %d/4 tests\n", passed);
    return 0;
}`;

  const p2 = body => String.raw`#include <stdio.h>

double slope_at(double (*f)(double), double w)
{
` + body + String.raw`
}

static double square(double w) { return w * w; }
static double line(double w) { return 4 * w - 1; }
static double loss(double w) { return (2 * w - 6) * (2 * w - 6); }

` + near + String.raw`

int main(void)
{
    int passed = 0;
    passed += near_to((float)slope_at(square, 3), 6);
    passed += near_to((float)slope_at(square, -1), -2);
    passed += near_to((float)slope_at(line, 10), 4);
    passed += near_to((float)slope_at(loss, 0), -24);
    passed += near_to((float)slope_at(loss, 3), 0);
    printf("Passed %d/5 tests\n", passed);
    return 0;
}`;

  const p3 = body => String.raw`#include <stdio.h>

void blame(float *w, float *b, const float *v, const float *z, const float *x,
           float miss, float step, int nh, int ni)
{
` + body + String.raw`
}

` + near + String.raw`

int main(void)
{
    float w[4] = {0, 0, 0, 0}, b[2] = {0, 0};
    const float v[] = {2, -1}, z[] = {1, -1}, x[] = {1, 3};
    int passed = 0;
    blame(w, b, v, z, x, 1.0f, 0.1f, 2, 2);
    passed += near_to(w[0], -0.2f);
    passed += near_to(w[1], -0.6f);
    passed += near_to(w[2], 0.01f);
    passed += near_to(w[3], 0.03f);
    passed += near_to(b[0], -0.2f);
    passed += near_to(b[1], 0.01f);
    printf("Passed %d/6 tests\n", passed);
    return 0;
}`;

  Dojo.problems("backprop", [
    { id: "backprop-1", title: "Forward through a hidden layer", difficulty: "Easy",
      statement: "Write `void forward(const float *w, const float *b, const float *x, float *h, int nh, int ni)`. `w` is `nh` by `ni`, row-major. Set `h[j]` to the leaky ReLU of row `j` dotted with `x`, plus `b[j]`.",
      examples: [ { input: "w = [[1,2],[-1,-1]], x = [3,1], b = [0,0]", output: "[5, -0.4]" } ],
      constraints: ["`h` may hold old values"],
      starter: p1("    /* TODO */\n    (void)w; (void)b; (void)x; (void)h; (void)nh; (void)ni; (void)leaky;"),
      tests: 4,
      hints: ["The row for neuron `j` starts at `w[j * ni]`.", "Start at `b[j]`, add the products, then `h[j] = leaky(s);`."],
      solution: p1(`    for (int j = 0; j < nh; j++) {
        float s = b[j];
        for (int i = 0; i < ni; i++)
            s += w[j * ni + i] * x[i];
        h[j] = leaky(s);
    }`),
      complexity: "O(nh x ni)",
      explain: "This is a matrix times a vector, then the bend." },
    { id: "backprop-2", title: "The wiggle test", difficulty: "Medium",
      statement: "Write `double slope_at(double (*f)(double), double w)` that estimates the slope of `f` at `w`: evaluate `f` a little to the right and a little to the left, and divide the difference by the distance between the two points.",
      examples: [ { input: "f(w) = w*w, w = 3", output: "about 6" } ],
      constraints: ["Use a wiggle of 0.001"],
      starter: p2("    /* TODO */\n    (void)f; (void)w;\n    return 0;"),
      tests: 5,
      hints: ["The two points are `w + e` and `w - e`; they are `2 * e` apart.", "`return (f(w + e) - f(w - e)) / (2 * e);`"],
      solution: p2(`    double e = 0.001;
    return (f(w + e) - f(w - e)) / (2 * e);`),
      complexity: "Two calls of f per weight",
      explain: "Too slow for training, perfect for checking that backpropagation is right." },
    { id: "backprop-3", title: "Blame the hidden layer", difficulty: "Hard",
      statement: "Write `void blame(...)` that updates the hidden weights. For neuron `j`: `dz = miss * v[j] * slope`, where slope is 1 if `z[j] > 0` and 0.1 otherwise. Then `w[j][i] -= step * dz * x[i]` and `b[j] -= step * dz`.",
      examples: [ { input: "v = [2,-1], z = [1,-1], x = [1,3], miss = 1, step = 0.1, all weights 0", output: "w = [-0.2,-0.6,0.01,0.03]" } ],
      constraints: ["`w` is `nh` by `ni`, row-major"],
      starter: p3("    /* TODO */\n    (void)w; (void)b; (void)v; (void)z; (void)x; (void)miss; (void)step; (void)nh; (void)ni;"),
      tests: 6,
      hints: ["Loop over neurons, then over inputs.", "`float dz = miss * v[j] * (z[j] > 0 ? 1.0f : 0.1f);`"],
      solution: p3(`    for (int j = 0; j < nh; j++) {
        float dz = miss * v[j] * (z[j] > 0 ? 1.0f : 0.1f);
        for (int i = 0; i < ni; i++)
            w[j * ni + i] -= step * dz * x[i];
        b[j] -= step * dz;
    }`),
      complexity: "O(nh x ni)",
      explain: "The same three factors at every hidden neuron: the miss, how much it was used, and whether it was awake." }
  ]);
})();
