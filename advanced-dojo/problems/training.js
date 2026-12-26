Dojo.problems("training", [
  { id: "training-1", title: "Softmax", difficulty: "Easy",
    statement: "Write `void softmax(const float *s, float *p, int n)` that turns `n` scores into `n` chances. Each chance is `expf(score)` divided by the sum of all of them. Huge scores such as 1000 must still work.",
    examples: [ { input: "s = [0, 0]", output: "p = [0.5, 0.5]" } ],
    constraints: ["`n` is at least 1", "Subtract the biggest score before calling `expf`"],
    starter: String.raw`#include <math.h>
#include <stdio.h>

void softmax(const float *s, float *p, int n)
{
    /* TODO: find the biggest, then exp, sum and divide */
    (void)s; (void)p; (void)n;
}

static int close_to(float a, float b) { return fabsf(a - b) < 1e-4f; }

int main(void)
{
    int passed = 0;
    float p[3] = {0};

    const float a[2] = {0, 0};
    softmax(a, p, 2);
    passed += close_to(p[0], 0.5f) && close_to(p[1], 0.5f);

    const float c[3] = {1, 2, 3};
    softmax(c, p, 3);
    passed += close_to(p[0], 0.090031f) && close_to(p[2], 0.665241f);
    passed += close_to(p[0] + p[1] + p[2], 1.0f);

    const float d[3] = {1001, 1002, 1003};
    softmax(d, p, 3);
    passed += close_to(p[0], 0.090031f) && close_to(p[2], 0.665241f);

    const float e[1] = {-5};
    softmax(e, p, 1);
    passed += close_to(p[0], 1.0f);

    printf("Passed %d/5 tests\n", passed);
    return 0;
}`,
    tests: 5,
    hints: [ "Start with `float top = s[0];` and look for bigger ones.", "Set `p[i] = expf(s[i] - top)` and add it to `sum`. Divide every `p[i]` by `sum` in a second loop." ],
    solution: String.raw`#include <math.h>
#include <stdio.h>

void softmax(const float *s, float *p, int n)
{
    float top = s[0], sum = 0.0f;
    for (int i = 1; i < n; i++)
        if (s[i] > top)
            top = s[i];
    for (int i = 0; i < n; i++) {
        p[i] = expf(s[i] - top);
        sum += p[i];
    }
    for (int i = 0; i < n; i++)
        p[i] /= sum;
}

static int close_to(float a, float b) { return fabsf(a - b) < 1e-4f; }

int main(void)
{
    int passed = 0;
    float p[3] = {0};

    const float a[2] = {0, 0};
    softmax(a, p, 2);
    passed += close_to(p[0], 0.5f) && close_to(p[1], 0.5f);

    const float c[3] = {1, 2, 3};
    softmax(c, p, 3);
    passed += close_to(p[0], 0.090031f) && close_to(p[2], 0.665241f);
    passed += close_to(p[0] + p[1] + p[2], 1.0f);

    const float d[3] = {1001, 1002, 1003};
    softmax(d, p, 3);
    passed += close_to(p[0], 0.090031f) && close_to(p[2], 0.665241f);

    const float e[1] = {-5};
    softmax(e, p, 1);
    passed += close_to(p[0], 1.0f);

    printf("Passed %d/5 tests\n", passed);
    return 0;
}`,
    complexity: "O(n) time, O(1) extra space",
    explain: "Taking away the same number from every score leaves the chances unchanged, and it keeps `expf` small."
  },
  { id: "training-2", title: "Loss of a batch", difficulty: "Medium",
    statement: "`p` holds the chances for `n` examples, `classes` numbers per example, one example after another. Write `float batch_loss(const float *p, const int *truth, int n, int classes)`: the average of `-logf(chance of the true class)`.",
    examples: [ { input: "one example, p = [0.5, 0.5], truth = 0", output: "0.6931" } ],
    constraints: ["Example `e` starts at `p[e * classes]`", "Return the average, not the total"],
    starter: String.raw`#include <math.h>
#include <stdio.h>

float batch_loss(const float *p, const int *truth, int n, int classes)
{
    /* TODO: average surprise at the true class */
    (void)p; (void)truth; (void)n; (void)classes;
    return 0.0f;
}

static int close_to(float a, float b) { return fabsf(a - b) < 1e-4f; }

int main(void)
{
    int passed = 0;
    const float half[2] = {0.5f, 0.5f};
    const int zero[1] = {0};
    passed += close_to(batch_loss(half, zero, 1, 2), 0.693147f);

    const float p[6] = {0.7f, 0.2f, 0.1f,
                        0.1f, 0.1f, 0.8f};
    const int good[2] = {0, 2}, bad[2] = {2, 0};
    passed += close_to(batch_loss(p, good, 2, 3), 0.289909f);
    passed += close_to(batch_loss(p, bad, 2, 3), 2.302585f);

    const float sure[2] = {1.0f, 0.0f};
    passed += close_to(batch_loss(sure, zero, 1, 2), 0.0f) && batch_loss(half, zero, 1, 2) > 0;

    printf("Passed %d/4 tests\n", passed);
    return 0;
}`,
    tests: 4,
    hints: [ "The chance you want is `p[e * classes + truth[e]]`.", "Add up `-logf(...)` over all examples, then divide by `n`." ],
    solution: String.raw`#include <math.h>
#include <stdio.h>

float batch_loss(const float *p, const int *truth, int n, int classes)
{
    float total = 0.0f;
    for (int e = 0; e < n; e++)
        total -= logf(p[e * classes + truth[e]]);
    return total / n;
}

static int close_to(float a, float b) { return fabsf(a - b) < 1e-4f; }

int main(void)
{
    int passed = 0;
    const float half[2] = {0.5f, 0.5f};
    const int zero[1] = {0};
    passed += close_to(batch_loss(half, zero, 1, 2), 0.693147f);

    const float p[6] = {0.7f, 0.2f, 0.1f,
                        0.1f, 0.1f, 0.8f};
    const int good[2] = {0, 2}, bad[2] = {2, 0};
    passed += close_to(batch_loss(p, good, 2, 3), 0.289909f);
    passed += close_to(batch_loss(p, bad, 2, 3), 2.302585f);

    const float sure[2] = {1.0f, 0.0f};
    passed += close_to(batch_loss(sure, zero, 1, 2), 0.0f) && batch_loss(half, zero, 1, 2) > 0;

    printf("Passed %d/4 tests\n", passed);
    return 0;
}`,
    complexity: "O(n) time, O(1) space",
    explain: "Only the chance given to the truth counts. The average lets you compare batches of different sizes."
  },
  { id: "training-3", title: "A file that checks itself", difficulty: "Hard",
    statement: "Write `int save(const char *path, const float *w, int n)` and `int load(const char *path, float *w, int n)`. The file holds the number `n` as an `int`, then the `n` floats. `load` must refuse a file whose count is not `n`, or that is too short. Both return 1 on success and 0 on failure.",
    examples: [ { input: "save 3 floats, then load with n = 4", output: "0" } ],
    constraints: ["Open with `\"wb\"` and `\"rb\"`", "Always close a file you opened"],
    starter: String.raw`#include <stdio.h>

int save(const char *path, const float *w, int n)
{
    /* TODO: write n, then the floats */
    (void)path; (void)w; (void)n;
    return 0;
}

int load(const char *path, float *w, int n)
{
    /* TODO: read the count, check it, then read the floats */
    (void)path; (void)w; (void)n;
    return 0;
}

int main(void)
{
    int passed = 0;
    const float w[3] = {1.5f, -2.0f, 3.25f};
    float r[4] = {0};

    passed += save("t3.bin", w, 3) == 1;
    passed += load("t3.bin", r, 3) == 1 && r[0] == 1.5f && r[1] == -2.0f && r[2] == 3.25f;
    passed += load("t3.bin", r, 4) == 0;
    passed += load("no-such-file.bin", r, 3) == 0;

    FILE *f = fopen("t3.bin", "wb");        /* says 3, holds only 1 */
    if (f) {
        int n = 3;
        fwrite(&n, sizeof n, 1, f);
        fwrite(w, sizeof *w, 1, f);
        fclose(f);
    }
    passed += f != NULL && save("t4.bin", w, 2) == 1 && load("t3.bin", r, 3) == 0;

    remove("t3.bin");
    remove("t4.bin");
    printf("Passed %d/5 tests\n", passed);
    return 0;
}`,
    tests: 5,
    hints: [ "`fwrite(&n, sizeof n, 1, f)` then `fwrite(w, sizeof *w, n, f)`.", "`fread` returns how many items it really read. Compare it with `(size_t)n`.", "Read the count into a new variable and compare it with `n` before reading floats." ],
    solution: String.raw`#include <stdio.h>

int save(const char *path, const float *w, int n)
{
    FILE *f = fopen(path, "wb");
    if (!f)
        return 0;
    int ok = fwrite(&n, sizeof n, 1, f) == 1
          && fwrite(w, sizeof *w, (size_t)n, f) == (size_t)n;
    return fclose(f) == 0 && ok;
}

int load(const char *path, float *w, int n)
{
    FILE *f = fopen(path, "rb");
    if (!f)
        return 0;
    int count = 0;
    int ok = fread(&count, sizeof count, 1, f) == 1 && count == n
          && fread(w, sizeof *w, (size_t)n, f) == (size_t)n;
    fclose(f);
    return ok;
}

int main(void)
{
    int passed = 0;
    const float w[3] = {1.5f, -2.0f, 3.25f};
    float r[4] = {0};

    passed += save("t3.bin", w, 3) == 1;
    passed += load("t3.bin", r, 3) == 1 && r[0] == 1.5f && r[1] == -2.0f && r[2] == 3.25f;
    passed += load("t3.bin", r, 4) == 0;
    passed += load("no-such-file.bin", r, 3) == 0;

    FILE *f = fopen("t3.bin", "wb");        /* says 3, holds only 1 */
    if (f) {
        int n = 3;
        fwrite(&n, sizeof n, 1, f);
        fwrite(w, sizeof *w, 1, f);
        fclose(f);
    }
    passed += f != NULL && save("t4.bin", w, 2) == 1 && load("t3.bin", r, 3) == 0;

    remove("t3.bin");
    remove("t4.bin");
    printf("Passed %d/5 tests\n", passed);
    return 0;
}`,
    complexity: "O(n) time, O(1) extra space",
    explain: "A file from somewhere else can be wrong or cut short. Writing the size first lets the reader check before it trusts the data."
  }
]);
