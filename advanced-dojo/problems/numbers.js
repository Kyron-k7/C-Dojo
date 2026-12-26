Dojo.problems("numbers", [
  { id: "numbers-1", title: "Dot product", difficulty: "Easy",
    statement: "Write `float dot(const float *a, const float *b, int n)` that returns the sum of `a[i] * b[i]`. Keep the running total in a `double` so long vectors stay accurate.",
    examples: [
      { input: "a = [1, 2, 3], b = [4, 5, 6]", output: "32" },
      { input: "n = 0", output: "0" }
    ],
    constraints: ["n can be 0", "Do not modify the inputs"],
    starter: String.raw`#include <stdio.h>

float dot(const float *a, const float *b, int n)
{
    /* TODO: sum a[i] * b[i] in a double */
    (void)a; (void)b; (void)n;
    return 0.0f;
}

static int close_to(float x, float y) { float d = x - y; return d < 1e-3f && d > -1e-3f; }

static float big_a[100000], big_b[100000];

int main(void)
{
    const float a[] = {1, 2, 3}, b[] = {4, 5, 6}, c[] = {-1, 0.5f}, d[] = {2, 4};
    int passed = 0;

    passed += close_to(dot(a, b, 3), 32.0f);
    passed += close_to(dot(a, b, 0), 0.0f);
    passed += close_to(dot(a, b, 1), 4.0f);
    passed += close_to(dot(c, d, 2), 0.0f);
    passed += close_to(dot(a, a, 3), 14.0f);

    for (int i = 0; i < 100000; i++) { big_a[i] = 0.1f; big_b[i] = 1.0f; }
    float got = dot(big_a, big_b, 100000);
    if (got > 9999.9f && got < 10000.1f)
        passed++;
    else
        printf("FAIL: long vector gave %f, expected about 10000\n", got);

    printf("Passed %d/6 tests\n", passed);
    return 0;
}`,
    tests: 6,
    hints: [
      "Declare `double s = 0.0;` and add inside one loop.",
      "Cast one side before multiplying: `s += (double)a[i] * b[i];`. Return `(float)s`."
    ],
    solution: String.raw`#include <stdio.h>

float dot(const float *a, const float *b, int n)
{
    double s = 0.0;
    for (int i = 0; i < n; i++)
        s += (double)a[i] * b[i];
    return (float)s;
}

static int close_to(float x, float y) { float d = x - y; return d < 1e-3f && d > -1e-3f; }

static float big_a[100000], big_b[100000];

int main(void)
{
    const float a[] = {1, 2, 3}, b[] = {4, 5, 6}, c[] = {-1, 0.5f}, d[] = {2, 4};
    int passed = 0;

    passed += close_to(dot(a, b, 3), 32.0f);
    passed += close_to(dot(a, b, 0), 0.0f);
    passed += close_to(dot(a, b, 1), 4.0f);
    passed += close_to(dot(c, d, 2), 0.0f);
    passed += close_to(dot(a, a, 3), 14.0f);

    for (int i = 0; i < 100000; i++) { big_a[i] = 0.1f; big_b[i] = 1.0f; }
    float got = dot(big_a, big_b, 100000);
    if (got > 9999.9f && got < 10000.1f)
        passed++;
    else
        printf("FAIL: long vector gave %f, expected about 10000\n", got);

    printf("Passed %d/6 tests\n", passed);
    return 0;
}`,
    complexity: "O(n) time, O(1) space",
    explain: "A `float` total drifts badly over 100000 additions; a `double` total does not. The result is converted back to `float` once, at the end."
  },
  { id: "numbers-2", title: "Softer decisions: ReLU layer", difficulty: "Medium",
    statement: "Write `void relu_layer(const float *w, const float *x, const float *b, float *y, int rows, int cols)`. `w` is a row-major `rows` by `cols` matrix. Set `y[r]` to the dot product of row `r` and `x`, plus `b[r]`, then replace negative results with 0 (**ReLU**).",
    examples: [
      { input: "w = [[1,2],[-1,0]], x = [3,1], b = [0,0]", output: "[5, 0]" }
    ],
    constraints: ["`w` holds rows * cols floats", "`y` has room for `rows` floats and may hold old values"],
    starter: String.raw`#include <stdio.h>

void relu_layer(const float *w, const float *x, const float *b,
                float *y, int rows, int cols)
{
    /* TODO: one dot product per row, add the bias, clamp below at 0 */
    (void)w; (void)x; (void)b; (void)y; (void)rows; (void)cols;
}

int main(void)
{
    const float w[] = {1, 2, -1, 0}, x[] = {3, 1}, b0[] = {0, 0}, b1[] = {-10, 4};
    const float w2[] = {1, 1, 1, 2, 0, -2}, x2[] = {1, 2, 3}, b2[] = {0.5f, 0};
    float y[2] = {99, 99};
    int passed = 0;

    relu_layer(w, x, b0, y, 2, 2);
    passed += y[0] == 5.0f;
    passed += y[1] == 0.0f;

    relu_layer(w, x, b1, y, 2, 2);
    passed += y[0] == 0.0f;
    passed += y[1] == 1.0f;

    relu_layer(w2, x2, b2, y, 2, 3);
    passed += y[0] == 6.5f;
    passed += y[1] == 0.0f;

    printf("Passed %d/6 tests\n", passed);
    return 0;
}`,
    tests: 6,
    hints: [
      "The row starts at `w[r * cols]`.",
      "Start the sum at `b[r]`, add `w[r * cols + c] * x[c]`, then store `s > 0 ? s : 0`."
    ],
    solution: String.raw`#include <stdio.h>

void relu_layer(const float *w, const float *x, const float *b,
                float *y, int rows, int cols)
{
    for (int r = 0; r < rows; r++) {
        float s = b[r];
        for (int c = 0; c < cols; c++)
            s += w[r * cols + c] * x[c];
        y[r] = s > 0.0f ? s : 0.0f;
    }
}

int main(void)
{
    const float w[] = {1, 2, -1, 0}, x[] = {3, 1}, b0[] = {0, 0}, b1[] = {-10, 4};
    const float w2[] = {1, 1, 1, 2, 0, -2}, x2[] = {1, 2, 3}, b2[] = {0.5f, 0};
    float y[2] = {99, 99};
    int passed = 0;

    relu_layer(w, x, b0, y, 2, 2);
    passed += y[0] == 5.0f;
    passed += y[1] == 0.0f;

    relu_layer(w, x, b1, y, 2, 2);
    passed += y[0] == 0.0f;
    passed += y[1] == 1.0f;

    relu_layer(w2, x2, b2, y, 2, 3);
    passed += y[0] == 6.5f;
    passed += y[1] == 0.0f;

    printf("Passed %d/6 tests\n", passed);
    return 0;
}`,
    complexity: "O(rows x cols) time, O(1) extra space",
    explain: "This is a whole neural-network layer. Without a step like ReLU between them, stacked layers collapse into a single matrix multiply."
  },
  { id: "numbers-3", title: "Cache-friendly matrix multiply", difficulty: "Hard",
    statement: "Write `void matmul(const float *a, const float *b, float *c, int n, int m, int p)`: `a` is n by m, `b` is m by p, `c` is n by p, all row-major. `c` may hold old values. Use the i, k, j order.",
    examples: [
      { input: "a = [[1,2]], b = [[3],[4]]", output: "[[11]]" }
    ],
    constraints: ["Clear `c` yourself", "n, m, p are at least 1", "Do not modify `a` or `b`"],
    starter: String.raw`#include <stdio.h>

void matmul(const float *a, const float *b, float *c, int n, int m, int p)
{
    /* TODO: zero c, then loop i, k, j */
    (void)a; (void)b; (void)c; (void)n; (void)m; (void)p;
}

static int check(const float *a, const float *b, int n, int m, int p)
{
    float c[64];
    for (int i = 0; i < 64; i++)
        c[i] = 123.0f;                     /* stale values must be cleared */
    matmul(a, b, c, n, m, p);
    for (int i = 0; i < n; i++)
        for (int j = 0; j < p; j++) {
            float want = 0.0f;
            for (int k = 0; k < m; k++)
                want += a[i * m + k] * b[k * p + j];
            if (c[i * p + j] != want)
                return 0;
        }
    return c[n * p] == 123.0f;             /* must not write past the end */
}

int main(void)
{
    float a[40], b[40];
    for (int i = 0; i < 40; i++) { a[i] = (float)(i % 7 - 3); b[i] = (float)(i % 5 + 1); }
    int passed = 0;

    passed += check(a, b, 1, 1, 1);
    passed += check(a, b, 1, 2, 1);
    passed += check(a, b, 2, 3, 2);
    passed += check(a, b, 3, 2, 4);
    passed += check(a, b, 4, 4, 4);
    passed += check(a, b, 5, 8, 3);
    passed += check(a, b, 2, 1, 7);

    printf("Passed %d/7 tests\n", passed);
    return 0;
}`,
    tests: 7,
    hints: [
      "First loop over all `n * p` entries of `c` and set them to 0.",
      "Read `a[i * m + k]` once into a variable before the `j` loop.",
      "Inside: `c[i * p + j] += aik * b[k * p + j];`."
    ],
    solution: String.raw`#include <stdio.h>

void matmul(const float *a, const float *b, float *c, int n, int m, int p)
{
    for (int i = 0; i < n * p; i++)
        c[i] = 0.0f;
    for (int i = 0; i < n; i++)
        for (int k = 0; k < m; k++) {
            float aik = a[i * m + k];
            for (int j = 0; j < p; j++)
                c[i * p + j] += aik * b[k * p + j];
        }
}

static int check(const float *a, const float *b, int n, int m, int p)
{
    float c[64];
    for (int i = 0; i < 64; i++)
        c[i] = 123.0f;                     /* stale values must be cleared */
    matmul(a, b, c, n, m, p);
    for (int i = 0; i < n; i++)
        for (int j = 0; j < p; j++) {
            float want = 0.0f;
            for (int k = 0; k < m; k++)
                want += a[i * m + k] * b[k * p + j];
            if (c[i * p + j] != want)
                return 0;
        }
    return c[n * p] == 123.0f;             /* must not write past the end */
}

int main(void)
{
    float a[40], b[40];
    for (int i = 0; i < 40; i++) { a[i] = (float)(i % 7 - 3); b[i] = (float)(i % 5 + 1); }
    int passed = 0;

    passed += check(a, b, 1, 1, 1);
    passed += check(a, b, 1, 2, 1);
    passed += check(a, b, 2, 3, 2);
    passed += check(a, b, 3, 2, 4);
    passed += check(a, b, 4, 4, 4);
    passed += check(a, b, 5, 8, 3);
    passed += check(a, b, 2, 1, 7);

    printf("Passed %d/7 tests\n", passed);
    return 0;
}`,
    complexity: "O(n x m x p) time, O(1) extra space",
    explain: "The inner loop walks `b` and `c` one float at a time, which the cache and the compiler's vector instructions both like. Faster libraries add tiling and threads on top of this same loop."
  }
]);
