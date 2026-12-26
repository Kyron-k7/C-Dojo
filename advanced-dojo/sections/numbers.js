Dojo.section({
  id: "numbers", order: 1, track: "ai",
  title: "Vectors and matrices",
  blurb: "Every neural network is mostly multiply and add on big arrays of floats. Learn what a float really holds, how a matrix sits in memory, and why the order of your loops changes the speed.",
  quiz: [
    { kind: "predict",
      q: "What does this print?",
      code: String.raw`#include <stdio.h>
int main(void) {
    double x = 0.1 + 0.2;
    printf("%d\n", x == 0.3);
}`,
      opts: ["`1`", "`0.3`", "`0`", "It does not compile"],
      a: 2,
      why: "0.1, 0.2 and 0.3 have no exact binary form. The sum is a hair above the stored value of 0.3, so `==` is false. Compare floating-point results with a tolerance." },
    { kind: "predict",
      q: "What does this print? (`float` has 24 bits of precision, and 16777216 is 2 to the power 24.)",
      code: String.raw`#include <stdio.h>
int main(void) {
    float f = 16777216.0f;
    f = f + 1.0f;
    printf("%.1f\n", f);
}`,
      opts: ["`16777217.0`", "`16777216.0`", "`16777218.0`", "`inf`"],
      a: 1,
      why: "At this size neighbouring floats are 2 apart, so 16777217 cannot be stored and rounds back to 16777216. This is why long sums are often accumulated in a `double`." },
    { kind: "predict",
      q: "The array holds a 2 by 3 matrix, row after row. What prints?",
      code: String.raw`#include <stdio.h>
int main(void) {
    float m[] = {1, 2, 3, 4, 5, 6};
    int cols = 3, r = 1, c = 1;
    printf("%.0f\n", m[r * cols + c]);
}`,
      opts: ["`2`", "`3`", "`4`", "`5`"],
      a: 3,
      why: "Index is `1 * 3 + 1 = 4`, and `m[4]` is 5. Row `r`, column `c` of a row-major matrix lives at `r * cols + c`." },
    { kind: "bug",
      q: "This should add up row `r` of a `rows` by `cols` matrix. What is wrong?",
      code: String.raw`float row_sum(const float *m, int rows, int cols, int r) {
    float s = 0.0f;
    for (int c = 0; c < cols; c++)
        s += m[r * rows + c];
    return s;
}`,
      opts: ["The stride must be `cols`: `m[r * cols + c]`", "The loop must run to `rows`", "`s` must be an `int`", "`m` cannot be `const`"],
      a: 0,
      why: "To skip `r` whole rows you step over `r * cols` elements. Using `rows` happens to work only for square matrices, which is why square test data hides this bug." },
    { kind: "bug",
      q: "What is wrong with this allocation?",
      code: String.raw`#include <stdlib.h>
float *mat_new(int rows, int cols) {
    float *m = malloc(rows * cols);
    return m;
}`,
      opts: ["`malloc` cannot be used for matrices", "It must return `float **`", "It asks for `rows * cols` bytes, not that many floats", "`m` must be set to 0 before the call"],
      a: 2,
      why: "`malloc` counts bytes. Write `malloc((size_t)rows * (size_t)cols * sizeof *m)`, or use `calloc` to also get zeros." },
    { kind: "concept",
      q: "Matrix multiply with loop order i, k, j is usually much faster than i, j, k on large matrices. Why?",
      opts: ["It does fewer multiplications", "The inner loop walks memory in order, so the CPU cache is used well", "It uses integer arithmetic", "The compiler skips bounds checks"],
      a: 1,
      why: "Both orders do the same arithmetic. In i, j, k the inner loop jumps `cols` floats at each step through B; in i, k, j it moves to the very next float in B and C." },
    { kind: "read",
      q: "What does this function return?",
      code: String.raw`int f(const float *x, int n) {
    int best = 0;
    for (int i = 1; i < n; i++)
        if (x[i] > x[best])
            best = i;
    return best;
}`,
      opts: ["The largest value", "The number of positive values", "The last index", "The index of the largest value"],
      a: 3,
      why: "This is argmax. A classifier uses it to turn ten output scores into one answer: which digit scored highest." }
  ],
  lesson: [
    { h: "How to train on this page" },
    { p: "Do the tabs from left to right: **Quiz** (guess, it is fine to be wrong), **Lesson**, **Task**, then **Problems**. You need a C compiler called `gcc` and any text editor." },
    { list: [
      "Type the program into a file called `try.c`.",
      "**Guess** what it will print and write your guess down.",
      "Run `gcc try.c -o try && ./try` in the terminal.",
      "Do the **Your turn** change, guess again, run again."
    ] },
    { p: "Every idea comes with a **picture** from everyday life, a **tiny program** and a **your turn** change. The grown-up name comes last." },
    { h: "Using an AI agent?" },
    { p: "Copy this to your agent first. If it can open the dojo folder, it should also read `AGENTS.md`." },
    { code: String.raw`You are my C tutor. I am learning, so do not solve things for me.
- Explain with an everyday picture first, in short simple sentences.
- Before we run code, ask me to guess the output.
- Give one hint at a time. Show a full solution only if I ask after trying.
- Let me type the code. Compile with: gcc -std=c11 -Wall -Wextra
- When I solve it, ask me to explain it back to you.`,
      caption: "Paste it, then tell the agent which step you are on." },
    { h: "1. The shopping bill" },
    { p: "You buy 3 apples at 2 coins, 1 cake at 5 coins and 4 sweets at 1 coin. What do you pay? You multiply each pair, then add them all up: 6 + 5 + 4 = 15. Grown-ups call this a **dot product**. It is the most used move in all of AI." },
    { code: String.raw`#include <stdio.h>
int main(void) {
    float price[] = {2, 5, 1};
    float count[] = {3, 1, 4};
    float total = 0;
    for (int i = 0; i < 3; i++)
        total += price[i] * count[i];
    printf("%.0f\n", total);
}`,
      caption: "Guess first, then run. It prints 15." },
    { note: "**Your turn:** make the sweets cost 3 coins. Say the new total out loud before you run it." },

    { h: "2. Seats in a cinema" },
    { p: "A cinema has 3 rows with 4 seats in each. Number the seats one after another: 0, 1, 2, 3, then the next row starts at 4. To find row 2, seat 1, you walk past 2 whole rows (8 seats) and 1 more: seat 9. A computer stores a grid of numbers exactly like this, in one long line." },
    { diagram: String.raw`          seat 0  seat 1  seat 2  seat 3
  row 0 |   0       1       2       3
  row 1 |   4       5       6       7
  row 2 |   8      [9]     10      11

  number = row * seats_per_row + seat  =  2 * 4 + 1  =  9`,
      caption: "A grid of numbers is called a matrix. The rule is always row * cols + col." },
    { code: String.raw`#include <stdio.h>
int main(void) {
    int cols = 4;
    for (int r = 0; r < 3; r++) {
        for (int c = 0; c < cols; c++)
            printf("%3d", r * cols + c);
        printf("\n");
    }
}`,
      caption: "It draws the cinema: 0 to 11 in three rows." },
    { note: "**Your turn:** make it 5 seats per row. Which number is row 2, seat 1 now?" },

    { h: "3. Two friends, two shops" },
    { p: "Asha wants 2 lemonades and 1 cake. Ben wants 0 lemonades and 3 cakes. Shop one charges 1 and 4 coins, shop two charges 2 and 3. What would **each friend** pay in **each shop**? That is four shopping bills, and that is all **matrix multiplication** is." },
    { table: [
      ["", "Shop one", "Shop two"],
      ["Asha", "2x1 + 1x4 = 6", "2x2 + 1x3 = 7"],
      ["Ben", "0x1 + 3x4 = 12", "0x2 + 3x3 = 9"]
    ] },
    { code: String.raw`#include <stdio.h>
int main(void) {
    float want[]  = {2, 1,     /* Asha: lemonade, cake */
                     0, 3};    /* Ben                  */
    float price[] = {1, 2,     /* lemonade: shop one, shop two */
                     4, 3};    /* cake                         */
    for (int friend = 0; friend < 2; friend++) {
        for (int shop = 0; shop < 2; shop++) {
            float bill = 0;
            for (int item = 0; item < 2; item++)
                bill += want[friend * 2 + item] * price[item * 2 + shop];
            printf("%4.0f", bill);
        }
        printf("\n");
    }
}`,
      caption: "Three loops: who, where, and what. It prints 6 7, then 12 9." },
    { note: "**Your turn:** Asha gets hungrier and wants 2 cakes. Which two numbers change?" },

    { h: "4. A ruler with marks" },
    { p: "A ruler can only show the marks printed on it. A computer's decimal numbers are the same: a `float` or `double` can only land on certain marks, so some numbers get rounded to the nearest one." },
    { code: String.raw`#include <stdio.h>
int main(void) {
    double x = 0.1 + 0.2;
    printf("%.17f\n", x);
    printf("%s\n", x == 0.3 ? "same" : "not the same");
}`,
      caption: "It prints 0.30000000000000004, then: not the same." },
    { note: "So never ask \"are these two decimals equal?\". Ask \"are they very close?\": take the difference, drop the minus sign, check that it is tiny. A `float` keeps about 7 good digits, a `double` about 16." },

    { h: "5. The library trolley" },
    { p: "Your helper never brings one book from the library. They bring the whole shelf, 16 books. If you read them in order, one trip serves 16 reads. If you jump to a different shelf every time, they run back and forth all day. The computer's memory works like this: the trolley is the **cache**." },
    { code: String.raw`#include <stdio.h>
#include <stdlib.h>
#include <time.h>
#define N 2048
int main(void) {
    float *g = calloc((size_t)N * N, sizeof *g);
    if (g == NULL) return 1;
    for (int i = 0; i < N * N; i++) g[i] = 1.0f;   /* really fill the memory */
    double sum = 0;
    clock_t t0 = clock();
    for (int r = 0; r < N; r++)
        for (int c = 0; c < N; c++) sum += g[r * N + c];   /* along the row */
    clock_t t1 = clock();
    for (int c = 0; c < N; c++)
        for (int r = 0; r < N; r++) sum += g[r * N + c];   /* down the column */
    clock_t t2 = clock();
    printf("rows %.3fs  columns %.3fs  (%.0f)\n",
           (double)(t1 - t0) / CLOCKS_PER_SEC,
           (double)(t2 - t1) / CLOCKS_PER_SEC, sum);
    free(g);
}`,
      caption: "Same numbers, same adding, different order. Compile with gcc -O2 and compare the two times." },
    { note: "**Your turn:** try N as 256, then 4096. When does the order start to matter? Your numbers depend on your computer." },
    { p: "This is why fast matrix multiply uses the loop order **i, k, j**: its inner loop walks along rows, like reading a shelf in order." },

    { h: "6. A tiny brain that decides" },
    { p: "Should you go to the park? Sunshine pushes you towards yes (+3). Unfinished homework pushes towards no (-2). And you are a little lazy (-0.5). Multiply each fact by how much it matters, add them up, and go if the answer is above zero. You have just built a **neuron**." },
    { code: String.raw`#include <stdio.h>
int main(void) {
    float facts[]   = {1, 1};        /* sunny? homework left? */
    float weights[] = {3, -2};
    float bias = -0.5f;
    float score = bias;
    for (int i = 0; i < 2; i++)
        score += weights[i] * facts[i];
    printf("%.1f %s\n", score, score > 0 ? "park!" : "stay in");
}`,
      caption: "It prints 0.5 park!" },
    { note: "**Your turn:** find weights that keep you home whenever there is homework, sunny or not." },
    { p: "Many neurons side by side make a **linear layer**, `y = W x + b`: the shopping bills from step 3, plus one bias each. In level 2 the computer learns the weights by itself." }
  ],
  task: {
    title: "Multiply matrices two ways, then build a layer",
    goal: "You will write a flat matrix type, multiply with two loop orders, check they agree, and use the same ideas to compute one linear layer.",
    steps: [
      "Finish `mat_new`: allocate `rows * cols` floats, all zero.",
      "Finish `mul_ijk`: each entry of C is a dot product.",
      "Finish `mul_ikj`: same result, cache-friendly order.",
      "Finish `linear`: `y = W x + b`."
    ],
    starter: String.raw`#include <stdio.h>
#include <stdlib.h>

struct mat { int rows, cols; float *d; };

static struct mat mat_new(int rows, int cols)
{
    struct mat m = { rows, cols, NULL };
    /* TODO 1: allocate rows * cols floats, all zero */
    return m;
}

/* c must be a.rows by b.cols and already zero */
static void mul_ijk(struct mat a, struct mat b, struct mat c)
{
    /* TODO 2 */
    (void)a; (void)b; (void)c;
}

static void mul_ikj(struct mat a, struct mat b, struct mat c)
{
    /* TODO 3 */
    (void)a; (void)b; (void)c;
}

static void linear(struct mat w, const float *x, const float *bias, float *y)
{
    /* TODO 4: y[r] = dot(row r of w, x) + bias[r] */
    (void)w; (void)x; (void)bias; (void)y;
}

static void print_mat(const char *name, struct mat m)
{
    printf("%s:\n", name);
    for (int r = 0; r < m.rows; r++) {
        for (int c = 0; c < m.cols; c++)
            printf("%g%s", m.d ? m.d[r * m.cols + c] : 0.0f, c + 1 < m.cols ? " " : "\n");
    }
}

static int agree(int n)
{
    struct mat a = mat_new(n, n), b = mat_new(n, n), p = mat_new(n, n), q = mat_new(n, n);
    int same = a.d && b.d && p.d && q.d;
    if (same) {
        for (int i = 0; i < n * n; i++) {
            a.d[i] = (float)(i % 5);
            b.d[i] = (float)(i % 3);
        }
        mul_ijk(a, b, p);
        mul_ikj(a, b, q);
        float total = 0.0f;
        for (int i = 0; i < n * n; i++) {
            if (p.d[i] != q.d[i])          /* small whole numbers are exact */
                same = 0;
            total += p.d[i];
        }
        if (total == 0.0f)
            same = 0;
    }
    free(a.d); free(b.d); free(p.d); free(q.d);
    return same;
}

int main(void)
{
    struct mat a = mat_new(2, 3), b = mat_new(3, 2);
    struct mat c = mat_new(2, 2), d = mat_new(2, 2);
    if (a.d && b.d) {
        for (int i = 0; i < 6; i++) {
            a.d[i] = (float)(i + 1);
            b.d[i] = (float)(i + 7);
        }
    }
    mul_ijk(a, b, c);
    mul_ikj(a, b, d);
    print_mat("ijk", c);
    print_mat("ikj", d);

    const float x[3] = { 1.0f, 0.0f, -1.0f };
    const float bias[2] = { 0.5f, -0.5f };
    float y[2] = { 0.0f, 0.0f };
    linear(a, x, bias, y);
    printf("layer: %.1f %.1f\n", y[0], y[1]);
    printf("64x64 agree: %s\n", agree(64) ? "yes" : "no");

    free(a.d); free(b.d); free(c.d); free(d.d);
    return 0;
}
`,
    expected: String.raw`ijk:
58 64
139 154
ikj:
58 64
139 154
layer: -1.5 -2.5
64x64 agree: yes`,
    hints: [
      "`calloc((size_t)rows * (size_t)cols, sizeof *m.d)` gives zeroed floats.",
      "The inner size is `a.cols`, which equals `b.rows`. The width of C and B is `b.cols`.",
      "Entry (r, c) of a matrix `m` is `m.d[r * m.cols + c]`. Use each matrix's own `cols`."
    ],
    solution: String.raw`#include <stdio.h>
#include <stdlib.h>

struct mat { int rows, cols; float *d; };

static struct mat mat_new(int rows, int cols)
{
    struct mat m = { rows, cols, NULL };
    m.d = calloc((size_t)rows * (size_t)cols, sizeof *m.d);
    return m;
}

/* c must be a.rows by b.cols and already zero */
static void mul_ijk(struct mat a, struct mat b, struct mat c)
{
    for (int i = 0; i < a.rows; i++)
        for (int j = 0; j < b.cols; j++) {
            float s = 0.0f;
            for (int k = 0; k < a.cols; k++)
                s += a.d[i * a.cols + k] * b.d[k * b.cols + j];
            c.d[i * c.cols + j] = s;
        }
}

static void mul_ikj(struct mat a, struct mat b, struct mat c)
{
    for (int i = 0; i < a.rows; i++)
        for (int k = 0; k < a.cols; k++) {
            float aik = a.d[i * a.cols + k];
            for (int j = 0; j < b.cols; j++)
                c.d[i * c.cols + j] += aik * b.d[k * b.cols + j];
        }
}

static void linear(struct mat w, const float *x, const float *bias, float *y)
{
    for (int r = 0; r < w.rows; r++) {
        float s = bias[r];
        for (int c = 0; c < w.cols; c++)
            s += w.d[r * w.cols + c] * x[c];
        y[r] = s;
    }
}

static void print_mat(const char *name, struct mat m)
{
    printf("%s:\n", name);
    for (int r = 0; r < m.rows; r++) {
        for (int c = 0; c < m.cols; c++)
            printf("%g%s", m.d ? m.d[r * m.cols + c] : 0.0f, c + 1 < m.cols ? " " : "\n");
    }
}

static int agree(int n)
{
    struct mat a = mat_new(n, n), b = mat_new(n, n), p = mat_new(n, n), q = mat_new(n, n);
    int same = a.d && b.d && p.d && q.d;
    if (same) {
        for (int i = 0; i < n * n; i++) {
            a.d[i] = (float)(i % 5);
            b.d[i] = (float)(i % 3);
        }
        mul_ijk(a, b, p);
        mul_ikj(a, b, q);
        float total = 0.0f;
        for (int i = 0; i < n * n; i++) {
            if (p.d[i] != q.d[i])          /* small whole numbers are exact */
                same = 0;
            total += p.d[i];
        }
        if (total == 0.0f)
            same = 0;
    }
    free(a.d); free(b.d); free(p.d); free(q.d);
    return same;
}

int main(void)
{
    struct mat a = mat_new(2, 3), b = mat_new(3, 2);
    struct mat c = mat_new(2, 2), d = mat_new(2, 2);
    if (a.d && b.d) {
        for (int i = 0; i < 6; i++) {
            a.d[i] = (float)(i + 1);
            b.d[i] = (float)(i + 7);
        }
    }
    mul_ijk(a, b, c);
    mul_ikj(a, b, d);
    print_mat("ijk", c);
    print_mat("ikj", d);

    const float x[3] = { 1.0f, 0.0f, -1.0f };
    const float bias[2] = { 0.5f, -0.5f };
    float y[2] = { 0.0f, 0.0f };
    linear(a, x, bias, y);
    printf("layer: %.1f %.1f\n", y[0], y[1]);
    printf("64x64 agree: %s\n", agree(64) ? "yes" : "no");

    free(a.d); free(b.d); free(c.d); free(d.d);
    return 0;
}
`,
    explain: "A flat array with `r * cols + c` is how real numeric libraries store matrices. Both loop orders compute the same sums; only the path through memory differs. `linear` is the same dot product once per output."
  }
});
