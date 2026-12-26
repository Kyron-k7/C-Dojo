Dojo.section({
  id: "training", order: 5, track: "ai",
  title: "Training well",
  blurb: "Turn scores into chances, learn from small groups, and test on things never seen. Then save what was learned so it is not lost when the program ends.",
  quiz: [
    { kind: "concept",
      q: "What is true about the numbers that **softmax** gives back?",
      opts: ["They are all whole numbers", "The biggest one is always 1", "They are all above 0 and add up to 1", "They add up to the number of classes"],
      a: 2,
      why: "Softmax cuts one whole pie into slices. No slice is negative, and together they make exactly one pie." },
    { kind: "concept",
      q: "The network gave the **right** digit a chance of 0.99. What is the loss `-log(chance)` like?",
      opts: ["Close to 0", "Close to 1", "Very large", "Exactly -0.99"],
      a: 0,
      why: "No surprise means almost no loss. The smaller the chance given to the truth, the bigger the loss." },
    { kind: "predict",
      q: "The chances are `p` and the truth is class 1. The blame is `p[k] - target`. What prints?",
      code: String.raw`#include <stdio.h>
int main(void) {
    float p[3] = {0.2f, 0.7f, 0.1f};
    for (int k = 0; k < 3; k++)
        printf("%.1f ", p[k] - (k == 1));
}`,
      opts: ["`0.2 0.7 0.1`", "`0.2 -0.3 0.1`", "`-0.2 0.3 -0.1`", "`0.8 0.3 0.9`"],
      a: 1,
      why: "Only the true class has a target of 1. Its blame is negative, so its score is pushed up. The others are pushed down." },
    { kind: "bug",
      q: "A batch of 10 makes training jump about wildly. What is missing?",
      code: String.raw`for (int e = 0; e < 10; e++)
    g += (w * x[e] - y[e]) * x[e];
w -= 0.1f * g;`,
      opts: ["`g` must be an `int`", "The loop should start at 1", "`w` must be inside the loop", "The blame must be divided by 10"],
      a: 3,
      why: "`g` is the total of ten blames, so the step is ten times too big. Use the average: `g / 10`." },
    { kind: "concept",
      q: "A network scores 100 on its practice examples and 60 on new ones. What happened?",
      opts: ["It learned too little", "It memorised the practice examples", "The test set is too big", "The weights were not saved"],
      a: 1,
      why: "This is **overfitting**. It learned the accidents of the practice examples, not only the shape of each digit." },
    { kind: "read",
      q: "What does `seed = 42;` before making random data give you?",
      opts: ["The same data every run", "Better data", "Data with no repeats", "Faster training"],
      a: 0,
      why: "Our generator is a fixed recipe. The same start gives the same list, so results can be compared and bugs can be repeated." },
    { kind: "predict",
      q: "`w` is `float w[10][35]`. What prints where a `float` is 4 bytes?",
      code: String.raw`#include <stdio.h>
int main(void) {
    float w[10][35];
    printf("%zu\n", sizeof w);
}`,
      opts: ["`350`", "`40`", "`1400`", "`8`"],
      a: 2,
      why: "`sizeof` gives the whole array in bytes: 10 x 35 x 4 = 1400. That is what `fwrite(w, sizeof w, 1, f)` writes." }
  ],
  lesson: [
      { note: "The programs in this level use the maths library. Add `-lm` at the end: `gcc try.c -o try -lm && ./try`." },
    { h: "1. Cutting the pie" },
    { p: "Three children shout how much they want the pie: 1, 2 and 3. You cut one pie so the louder child gets a **much** bigger slice. First make every shout positive with `expf`, then divide by the total." },
    { code: String.raw`#include <math.h>
#include <stdio.h>
int main(void) {
    float s[3] = {1, 2, 3};
    float sum = 0;
    for (int k = 0; k < 3; k++)
        sum += expf(s[k]);
    for (int k = 0; k < 3; k++)
        printf("%.2f ", expf(s[k]) / sum);
    printf("\n");
}`,
      caption: "Guess first: will the biggest slice be half of the pie, or more?" },
    { note: "**Your turn:** make the shouts 11, 12 and 13. Guess the slices before you run it." },
    { p: "Scores turned into chances this way is called **softmax**. Only the gaps between scores matter. That is why real code subtracts the biggest score first, so `expf` never gets a huge number." },

    { h: "2. How surprised are you?" },
    { p: "The weather app says rain is 99 in 100. It rains. You are not surprised. It says 1 in 100 and it rains: you are very surprised. Measure the surprise with `-log(chance)` of **what really happened**." },
    { code: String.raw`#include <math.h>
#include <stdio.h>
int main(void) {
    float chance[4] = {0.99f, 0.5f, 0.1f, 0.01f};
    for (int i = 0; i < 4; i++)
        printf("chance %.2f  surprise %.2f\n", chance[i], -logf(chance[i]));
}`,
      caption: "The smaller the chance you gave to the truth, the bigger the number." },
    { note: "**Your turn:** add the chance 1.0. What surprise do you expect?" },
    { p: "This surprise is the **cross-entropy loss**. Training means making the network less surprised by the right answers." },

    { h: "3. The nudge is simple" },
    { p: "Each score gets the blame `chance - target`. The target is 1 for the true class and 0 for the rest. So the true score goes up and the others go down." },
    { code: String.raw`#include <math.h>
#include <stdio.h>
int main(void) {
    float s[3] = {0, 0, 0};
    int truth = 2;
    for (int turn = 1; turn <= 4; turn++) {
        float sum = expf(s[0]) + expf(s[1]) + expf(s[2]);
        float p[3];
        for (int k = 0; k < 3; k++)
            p[k] = expf(s[k]) / sum;
        printf("turn %d: chance of the truth %.2f\n", turn, p[truth]);
        for (int k = 0; k < 3; k++)
            s[k] -= 1.0f * (p[k] - (k == truth));
    }
}`,
      caption: "Three scores learn which one should win." },
    { note: "**Your turn:** change `truth` to 0, then change the step `1.0f` to `0.1f`." },

    { h: "4. Ask a few friends before you move" },
    { p: "One friend says move left, but that friend may be odd. Ask four, take the **average**, then move once. A small group of examples is called a **batch**." },
    { code: String.raw`#include <stdio.h>
int main(void) {
    float x[4] = {1, 2, 3, 4};
    float y[4] = {3.5f, 5.5f, 9.5f, 11.5f};   /* about 3 times x */
    float w = 0;
    for (int round = 1; round <= 20; round++) {
        float g = 0;
        for (int i = 0; i < 4; i++)
            g += (w * x[i] - y[i]) * x[i];    /* collect */
        w -= 0.1f * g / 4;                    /* move once */
    }
    printf("w = %.2f\n", w);
}`,
      caption: "No single pair is exactly 3 times, yet w settles near 3." },
    { note: "**Your turn:** delete the `/ 4`. Guess what happens, then run it." },

    { h: "5. Random, but the same every time" },
    { p: "Real handwriting is never twice the same. We fake that by flipping some squares of each digit at random. We use our own recipe, so the same **seed** always gives the same noise." },
    { code: String.raw`#include <stdio.h>
static unsigned seed = 7;
static unsigned next_random(void) {
    seed ^= seed << 13;
    seed ^= seed >> 17;
    seed ^= seed << 5;
    return seed;
}
int main(void) {
    const char *one = "..#...##....#....#....#....#...###.";
    for (int i = 0; i < 35; i++) {
        int ink = one[i] == '#';
        if (next_random() % 100 < 15)
            ink = !ink;
        putchar(ink ? '#' : '.');
        if (i % 5 == 4)
            putchar('\n');
    }
}`,
      caption: "A smudged 1. About 15 squares in every 100 are flipped." },
    { note: "**Your turn:** change the seed. Then change 15 to 40. Can you still read it?" },

    { h: "6. Keep some questions for the exam" },
    { p: "A child who saw the exam paper gets full marks and learned nothing. So we hide some examples. The **train set** is for practice. The **test set** is only for checking." },
    { code: String.raw`#include <stdio.h>
int main(void) {
    int seen_x[3] = {1, 2, 3}, seen_y[3] = {2, 4, 6};
    int new_x[2] = {4, 5}, new_y[2] = {8, 10};
    int memory = 0, rule = 0;
    for (int t = 0; t < 2; t++) {
        int guess = 0;                        /* the memoriser */
        for (int i = 0; i < 3; i++)
            if (seen_x[i] == new_x[t])
                guess = seen_y[i];
        memory += guess == new_y[t];
        rule += 2 * new_x[t] == new_y[t];     /* the learner of the rule */
    }
    (void)seen_y;
    printf("memoriser %d/2   rule %d/2\n", memory, rule);
}`,
      caption: "Both are perfect on the train set. Only one passes the exam." },
    { p: "Doing great on practice and poorly on the exam is **overfitting**. It happens most when there are few examples and many weights. The cure is more examples." },

    { h: "7. Do not forget it all" },
    { p: "When a program ends, its memory is wiped. Write the weights to a file, like putting a drawing in a drawer. Read them back later." },
    { code: String.raw`#include <stdio.h>
int main(void) {
    float w[3] = {0.5f, -2.0f, 7.0f}, back[3] = {0};
    FILE *f = fopen("weights.bin", "wb");
    if (!f) return 1;
    fwrite(w, sizeof w, 1, f);
    fclose(f);

    f = fopen("weights.bin", "rb");
    if (!f) return 1;
    size_t got = fread(back, sizeof back, 1, f);
    fclose(f);
    remove("weights.bin");
    printf("%zu: %.1f %.1f %.1f\n", got, back[0], back[1], back[2]);
}`,
      caption: "The file holds the raw bytes of the array. Read it with the same shape you wrote." },
    { note: "**Your turn:** make `back` hold 4 floats and read again. What does `got` become, and why?" },

    { h: "8. Extra: real handwriting (not needed)" },
    { p: "A famous set of handwritten digits called **MNIST** comes in the **IDX** file format. If you have the files and want to try them, here is the shape. An image file starts with four numbers of 4 bytes each, then one byte for every pixel. A label file starts with two numbers, then one byte for every label." },
    { table: [
      ["Bytes", "Image file", "Label file"],
      ["0 to 3", "magic number 2051", "magic number 2049"],
      ["4 to 7", "how many images", "how many labels"],
      ["8 to 11", "rows (28)", "first labels start here"],
      ["12 to 15", "columns (28)", ""],
      ["after that", "pixels, 0 to 255, row by row", ""]
    ] },
    { p: "The 4-byte numbers have the **biggest** byte first. Most computers store the smallest first, so build the number yourself. This is called **big-endian**." },
    { code: String.raw`#include <stdio.h>
int main(void) {
    unsigned char h[4] = {0, 0, 8, 3};
    unsigned n = (unsigned)h[0] << 24 | (unsigned)h[1] << 16
               | (unsigned)h[2] << 8 | h[3];
    printf("%u\n", n);
}`,
      caption: "The first four bytes of an image file make the magic number." }
  ],
  task: {
    title: "Train, test and save a digit reader",
    goal: "You will write softmax, the batch step, and saving. The program trains on noisy digits twice, once with very few examples and once with many, then saves and reloads the weights.",
    steps: [
      "Finish `softmax`: ten chances that add up to 1.",
      "In `train_batch`, add up the blame `p[k] - target` for every example.",
      "Then move the weights and biases against the average blame.",
      "Finish `save` and `load` with `fwrite` and `fread`."
    ],
    starter: String.raw`#include <math.h>
#include <stdio.h>
#include <string.h>

#define PIXELS 35

static const char *digits[10] = {
    ".###.#...##...##...##...##...#.###.",   /* 0 */
    "..#...##....#....#....#....#...###.",   /* 1 */
    ".###.#...#....#...#...#...#...#####",   /* 2 */
    ".###.#...#....#..##.....##...#.###.",   /* 3 */
    "...#...##..#.#.#..#.#####...#....#.",   /* 4 */
    "######....####.....#....##...#.###.",   /* 5 */
    ".###.#....#....####.#...##...#.###.",   /* 6 */
    "#####....#...#...#...#....#....#...",   /* 7 */
    ".###.#...##...#.###.#...##...#.###.",   /* 8 */
    ".###.#...##...#.####....#....#.###.",   /* 9 */
};

static float w[10][PIXELS];
static float b[10];
static unsigned seed;

/* our own random numbers: the same seed gives the same list every time */
static unsigned next_random(void)
{
    seed ^= seed << 13;
    seed ^= seed >> 17;
    seed ^= seed << 5;
    return seed;
}

/* digit d, with about 15 squares in every 100 flipped */
static void noisy(int d, float *x)
{
    for (int i = 0; i < PIXELS; i++) {
        int ink = digits[d][i] == '#';
        if (next_random() % 100 < 15)
            ink = !ink;
        x[i] = (float)ink;
    }
}

static void scores(const float *x, float *s)
{
    for (int k = 0; k < 10; k++) {
        s[k] = b[k];
        for (int i = 0; i < PIXELS; i++)
            s[k] += w[k][i] * x[i];
    }
}

static void softmax(const float *s, float *p)
{
    /* TODO 1: p[k] = exp(s[k]) divided by the sum of all ten */
    (void)s; (void)expf;
    for (int k = 0; k < 10; k++)
        p[k] = 0.1f;
}

/* learn from n pictures at once: add up the blame, then move once */
static void train_batch(float x[][PIXELS], const int *truth, int n)
{
    float gw[10][PIXELS] = {{0}};
    float gb[10] = {0};

    for (int e = 0; e < n; e++) {
        float s[10], p[10];
        scores(x[e], s);
        softmax(s, p);
        /* TODO 2: miss = p[k] - (1 if k is the truth, else 0).
           Add miss * x[e][i] to gw[k][i] and miss to gb[k] */
        (void)truth; (void)p;
    }

    /* TODO 3: move w and b against the AVERAGE blame (divide by n), step 0.5 */
    (void)gw; (void)gb;
}

/* the share of pictures read correctly, out of 100 */
static float accuracy(float x[][PIXELS], const int *truth, int n)
{
    int right = 0;
    for (int e = 0; e < n; e++) {
        float s[10];
        int best = 0;
        scores(x[e], s);
        for (int k = 1; k < 10; k++)
            if (s[k] > s[best])
                best = k;
        right += best == truth[e];
    }
    return 100.0f * right / n;
}

static int save(const char *path)
{
    /* TODO 4: fopen "wb", fwrite w and b, fclose. Return 1 if it all worked */
    (void)path;
    return 0;
}

static int load(const char *path)
{
    /* TODO 4: fopen "rb", fread w and b, fclose. Return 1 if it all worked */
    (void)path;
    return 0;
}

static float train_x[500][PIXELS], test_x[500][PIXELS];
static int train_y[500], test_y[500];

static void experiment(int n)
{
    memset(w, 0, sizeof w);
    memset(b, 0, sizeof b);
    seed = 1;
    for (int e = 0; e < n; e++) {
        train_y[e] = e % 10;
        noisy(e % 10, train_x[e]);
    }
    for (int round = 0; round < 100; round++)
        for (int start = 0; start < n; start += 10)
            train_batch(&train_x[start], &train_y[start], 10);
    printf("%3d examples: train %5.1f  test %5.1f\n", n,
           accuracy(train_x, train_y, n), accuracy(test_x, test_y, 500));
}

int main(void)
{
    seed = 99;                              /* the exam: never trained on */
    for (int e = 0; e < 500; e++) {
        test_y[e] = e % 10;
        noisy(e % 10, test_x[e]);
    }

    experiment(20);
    experiment(500);

    int saved = save("digits.bin");
    memset(w, 0, sizeof w);                 /* forget everything */
    memset(b, 0, sizeof b);
    int loaded = load("digits.bin");
    printf("saved %d  loaded %d  test %5.1f\n", saved, loaded,
           accuracy(test_x, test_y, 500));
    remove("digits.bin");
    return 0;
}
`,
    expected: String.raw` 20 examples: train 100.0  test  78.4
500 examples: train  99.8  test  89.8
saved 1  loaded 1  test  89.8`,
    hints: [
      "Subtract the biggest score before `expf`, add the results into `sum`, then divide each by `sum`.",
      "`float miss = p[k] - (k == truth[e] ? 1.0f : 0.0f);` then `gw[k][i] += miss * x[e][i];` and `gb[k] += miss;`.",
      "`w[k][i] -= 0.5f * gw[k][i] / n;` and the same for `b[k]`.",
      "`fwrite(w, sizeof w, 1, f) == 1 && fwrite(b, sizeof b, 1, f) == 1`. Loading is the same with `fread` and mode `\"rb\"`."
    ],
    solution: String.raw`#include <math.h>
#include <stdio.h>
#include <string.h>

#define PIXELS 35

static const char *digits[10] = {
    ".###.#...##...##...##...##...#.###.",   /* 0 */
    "..#...##....#....#....#....#...###.",   /* 1 */
    ".###.#...#....#...#...#...#...#####",   /* 2 */
    ".###.#...#....#..##.....##...#.###.",   /* 3 */
    "...#...##..#.#.#..#.#####...#....#.",   /* 4 */
    "######....####.....#....##...#.###.",   /* 5 */
    ".###.#....#....####.#...##...#.###.",   /* 6 */
    "#####....#...#...#...#....#....#...",   /* 7 */
    ".###.#...##...#.###.#...##...#.###.",   /* 8 */
    ".###.#...##...#.####....#....#.###.",   /* 9 */
};

static float w[10][PIXELS];
static float b[10];
static unsigned seed;

/* our own random numbers: the same seed gives the same list every time */
static unsigned next_random(void)
{
    seed ^= seed << 13;
    seed ^= seed >> 17;
    seed ^= seed << 5;
    return seed;
}

/* digit d, with about 15 squares in every 100 flipped */
static void noisy(int d, float *x)
{
    for (int i = 0; i < PIXELS; i++) {
        int ink = digits[d][i] == '#';
        if (next_random() % 100 < 15)
            ink = !ink;
        x[i] = (float)ink;
    }
}

static void scores(const float *x, float *s)
{
    for (int k = 0; k < 10; k++) {
        s[k] = b[k];
        for (int i = 0; i < PIXELS; i++)
            s[k] += w[k][i] * x[i];
    }
}

static void softmax(const float *s, float *p)
{
    float top = s[0], sum = 0.0f;
    for (int k = 1; k < 10; k++)
        if (s[k] > top)
            top = s[k];
    for (int k = 0; k < 10; k++) {
        p[k] = expf(s[k] - top);
        sum += p[k];
    }
    for (int k = 0; k < 10; k++)
        p[k] /= sum;
}

/* learn from n pictures at once: add up the blame, then move once */
static void train_batch(float x[][PIXELS], const int *truth, int n)
{
    float gw[10][PIXELS] = {{0}};
    float gb[10] = {0};

    for (int e = 0; e < n; e++) {
        float s[10], p[10];
        scores(x[e], s);
        softmax(s, p);
        for (int k = 0; k < 10; k++) {
            float miss = p[k] - (k == truth[e] ? 1.0f : 0.0f);
            for (int i = 0; i < PIXELS; i++)
                gw[k][i] += miss * x[e][i];
            gb[k] += miss;
        }
    }

    for (int k = 0; k < 10; k++) {
        for (int i = 0; i < PIXELS; i++)
            w[k][i] -= 0.5f * gw[k][i] / n;
        b[k] -= 0.5f * gb[k] / n;
    }
}

/* the share of pictures read correctly, out of 100 */
static float accuracy(float x[][PIXELS], const int *truth, int n)
{
    int right = 0;
    for (int e = 0; e < n; e++) {
        float s[10];
        int best = 0;
        scores(x[e], s);
        for (int k = 1; k < 10; k++)
            if (s[k] > s[best])
                best = k;
        right += best == truth[e];
    }
    return 100.0f * right / n;
}

static int save(const char *path)
{
    FILE *f = fopen(path, "wb");
    if (!f)
        return 0;
    int ok = fwrite(w, sizeof w, 1, f) == 1 && fwrite(b, sizeof b, 1, f) == 1;
    return fclose(f) == 0 && ok;
}

static int load(const char *path)
{
    FILE *f = fopen(path, "rb");
    if (!f)
        return 0;
    int ok = fread(w, sizeof w, 1, f) == 1 && fread(b, sizeof b, 1, f) == 1;
    fclose(f);
    return ok;
}

static float train_x[500][PIXELS], test_x[500][PIXELS];
static int train_y[500], test_y[500];

static void experiment(int n)
{
    memset(w, 0, sizeof w);
    memset(b, 0, sizeof b);
    seed = 1;
    for (int e = 0; e < n; e++) {
        train_y[e] = e % 10;
        noisy(e % 10, train_x[e]);
    }
    for (int round = 0; round < 100; round++)
        for (int start = 0; start < n; start += 10)
            train_batch(&train_x[start], &train_y[start], 10);
    printf("%3d examples: train %5.1f  test %5.1f\n", n,
           accuracy(train_x, train_y, n), accuracy(test_x, test_y, 500));
}

int main(void)
{
    seed = 99;                              /* the exam: never trained on */
    for (int e = 0; e < 500; e++) {
        test_y[e] = e % 10;
        noisy(e % 10, test_x[e]);
    }

    experiment(20);
    experiment(500);

    int saved = save("digits.bin");
    memset(w, 0, sizeof w);                 /* forget everything */
    memset(b, 0, sizeof b);
    int loaded = load("digits.bin");
    printf("saved %d  loaded %d  test %5.1f\n", saved, loaded,
           accuracy(test_x, test_y, 500));
    remove("digits.bin");
    return 0;
}
`,
    explain: "With 20 examples it is perfect on practice but much worse on the exam: it overfit. With 500 examples the practice score is a little lower and the exam score is higher. The exam score is the one that matters."
  }
});
