Dojo.section({
  id: "neurons", order: 2, track: "ai",
  title: "Teaching a network",
  blurb: "A machine learns by guessing, seeing how far off it was, and nudging its numbers. Build that loop by hand, then train a small network to read digits.",
  quiz: [
    { kind: "predict",
      q: "What does this print?",
      code: String.raw`#include <stdio.h>
int main(void) {
    float w = 0.0f, x = 2.0f, target = 8.0f;
    float miss = w * x - target;
    w = w - 0.25f * miss * x;
    printf("%.1f\n", w);
}`,
      opts: ["`-4.0`", "`2.0`", "`4.0`", "`8.0`"],
      a: 2,
      why: "The guess is 0, so the miss is -8. The nudge is `0.25 * -8 * 2 = -4`, and `0 - (-4)` is 4. Since `4 * 2 = 8`, one step was enough here." },
    { kind: "concept",
      q: "The guess is **too big** and the input is positive. What should happen to the weight?",
      opts: ["It should go down", "It should go up", "It should stay the same", "It should become zero"],
      a: 0,
      why: "A positive input times a smaller weight gives a smaller guess. The update `w - step * miss * input` does this by itself, because the miss is positive." },
    { kind: "concept",
      q: "While training, the misses get bigger and bigger. What is the most likely cause?",
      opts: ["The computer is too slow", "The step size is too big", "There are too few digits", "The weights started at zero"],
      a: 1,
      why: "A big step jumps past the right value and lands further away on the other side, again and again. Make the step smaller." },
    { kind: "predict",
      q: "ReLU keeps positive numbers and turns negative numbers into 0. What prints?",
      code: String.raw`#include <stdio.h>
static float relu(float v) { return v > 0 ? v : 0; }
int main(void) {
    printf("%.0f %.0f\n", relu(-3.0f), relu(2.0f));
}`,
      opts: ["`-3 2`", "`3 2`", "`0 0`", "`0 2`"],
      a: 3,
      why: "-3 is negative, so it becomes 0. 2 is positive, so it stays." },
    { kind: "bug",
      q: "This training step makes the network worse. Why?",
      code: String.raw`void step(float *w, float x, float target) {
    float miss = *w * x - target;
    *w = *w + 0.1f * miss * x;
}`,
      opts: ["`w` should not be a pointer", "It should not multiply by `x`", "It adds the nudge; it must subtract it", "`miss` must be an `int`"],
      a: 2,
      why: "Adding pushes the weight in the direction that grows the miss. Learning goes the opposite way: `*w - step * miss * x`." },
    { kind: "read",
      q: "A network has 35 inputs and 10 outputs, fully connected. How many weights (not counting biases)?",
      opts: ["45", "350", "35", "100"],
      a: 1,
      why: "Every output looks at every input with its own weight: `10 * 35 = 350`. It is the matrix from level 1." },
    { kind: "concept",
      q: "Why does a network with a hidden layer need something like ReLU between the layers?",
      opts: ["Without it, two layers can only do what one layer can", "It makes the program use less memory", "It stops `printf` rounding", "It makes the weights whole numbers"],
      a: 0,
      why: "Multiplying by one matrix and then another is the same as multiplying by one combined matrix. A bend between them, like ReLU, lets the network learn things such as XOR." }
  ],
  lesson: [
    { h: "1. The guessing game" },
    { p: "Your friend thinks of a secret rule: **multiply by something**. You give 3 and they answer 6. You guess the something is 0, so you say 3 x 0 = 0. You were 6 too low, so you push your guess **up**. Try again, miss by less, push again. That is learning." },
    { code: String.raw`#include <stdio.h>
int main(void) {
    float w = 0.0f;                 /* your guess for the secret number */
    for (int turn = 1; turn <= 5; turn++) {
        float miss = w * 3.0f - 6.0f;    /* what you said minus the truth */
        w = w - 0.05f * miss * 3.0f;     /* nudge the other way */
        printf("turn %d: w = %.2f\n", turn, w);
    }
}`,
      caption: "Guess first: which number does w creep towards?" },
    { note: "**Your turn:** change the step from 0.05 to 0.25. Guess what happens, then run it." },
    { p: "The number you adjust is a **weight**. The miss is measured by the **loss**, and the nudge `miss * input` is the **gradient**: it says which way is downhill." },

    { h: "2. Why multiply by the input?" },
    { p: "Three helpers carry buckets and the total is too heavy. Who should carry less? The one carrying the most. An input that was zero did nothing, so its weight is not changed. A big input did a lot, so its weight is changed a lot." },

    { h: "3. The secret rule has a head start" },
    { p: "Now the rule is **times 2, then add 1**. You need two numbers: a weight and a **bias**, the head start you get even when the input is 0." },
    { code: String.raw`#include <stdio.h>
int main(void) {
    float w = 0.0f, b = 0.0f;
    for (int round = 0; round < 500; round++)
        for (int x = 0; x < 4; x++) {
            float miss = w * x + b - (2 * x + 1);
            w -= 0.05f * miss * x;
            b -= 0.05f * miss;          /* the bias has input 1 */
        }
    printf("w = %.2f  b = %.2f\n", w, b);
}`,
      caption: "It finds w = 2.00 and b = 1.00 without being told." },
    { note: "**Your turn:** change the secret rule to `5 * x - 2`. Does it still find it?" },

    { h: "4. The puzzle one neuron cannot do" },
    { p: "A light is on when **exactly one** of two switches is up. No single neuron can do this. Two helper neurons can: one counts the switches that are up, the other shouts only when both are up." },
    { code: String.raw`#include <stdio.h>
static float relu(float v) { return v > 0 ? v : 0; }
int main(void) {
    for (int a = 0; a <= 1; a++)
        for (int b = 0; b <= 1; b++) {
            float count = relu(a + b);        /* how many are up */
            float both  = relu(a + b - 1);    /* only when both are */
            printf("%d %d -> %.0f\n", a, b, count - 2 * both);
        }
}`,
      caption: "The helpers form a hidden layer. ReLU is the bend: negative becomes 0." },
    { diagram: String.raw`  switch a ---\      /--- count ---(+1)---\
               X                              light
  switch b ---/      \--- both  ---(-2)---/`,
      caption: "Inputs, a hidden layer, an output. This shape is a neural network." },

    { h: "5. Passing the blame back" },
    { p: "With two layers, the miss is at the end but the first weights also helped cause it. So the blame travels backwards: the output tells each helper how much it mattered, and each helper tells its own inputs. This is **backpropagation**. You will do one step of it in the third problem." },

    { h: "6. Reading digits" },
    { p: "Draw a digit on a grid 5 squares wide and 7 tall. Each square is 1 (ink) or 0 (paper): 35 inputs. Build 10 neurons, one for each digit. Each one gives a score, and the highest score is the answer." },
    { diagram: String.raw`  .###.      a "3" is just 35 numbers
  #...#
  ....#      score for 0 = bias + sum of weight x square
  ..##.      score for 1 = ...
  ....#      answer       = the digit with the top score
  #...#
  .###.`,
      caption: "The weights are a 10 by 35 matrix, the same kind you multiplied in level 1." },
    { note: "These digits are tiny and drawn by hand, so one layer is enough. Real handwriting is much messier and needs hidden layers and many thousands of examples." }
  ],
  task: {
    title: "Teach a network to read digits",
    goal: "You will write the score, the choice and the learning step. The network then reads all ten digits, and also smudged copies it never trained on.",
    steps: [
      "Finish `score`: the bias plus each weight times its square.",
      "Finish `read_digit`: return the digit with the highest score.",
      "Finish `learn`: nudge the weights and the bias for all ten neurons."
    ],
    starter: String.raw`#include <stdio.h>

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

static void to_pixels(const char *art, float *x)
{
    for (int i = 0; i < PIXELS; i++)
        x[i] = art[i] == '#' ? 1.0f : 0.0f;
}

static float score(int k, const float *x)
{
    /* TODO 1: b[k] plus w[k][i] * x[i] for every square */
    (void)k; (void)x; (void)w; (void)b;
    return 0.0f;
}

static int read_digit(const float *x)
{
    /* TODO 2: which k has the highest score? */
    (void)x; (void)score;
    return 0;
}

static void learn(const float *x, int truth)
{
    for (int k = 0; k < 10; k++) {
        float target = k == truth ? 1.0f : 0.0f;
        /* TODO 3: miss = score - target, then nudge w[k][i] and b[k] with step 0.05 */
        (void)x; (void)target;
    }
}

int main(void)
{
    float x[PIXELS];

    for (int round = 0; round < 300; round++)
        for (int d = 0; d < 10; d++) {
            to_pixels(digits[d], x);
            learn(x, d);
        }

    printf("clean: ");
    for (int d = 0; d < 10; d++) {
        to_pixels(digits[d], x);
        printf("%d", read_digit(x));
    }
    printf("\nsmudged: ");
    for (int d = 0; d < 10; d++) {
        to_pixels(digits[d], x);
        x[0] = 1.0f - x[0];                 /* flip one corner square */
        printf("%d", read_digit(x));
    }
    printf("\n");
    return 0;
}
`,
    expected: String.raw`clean: 0123456789
smudged: 0123456789`,
    hints: [
      "`score` is the dot product from level 1, starting at `b[k]`.",
      "`read_digit`: start with `best = 0` and move only when `score(k, x) > score(best, x)`.",
      "Compute `float miss = score(k, x) - target;` once, before changing any weight. Then `w[k][i] -= 0.05f * miss * x[i];` and `b[k] -= 0.05f * miss;`."
    ],
    solution: String.raw`#include <stdio.h>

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

static void to_pixels(const char *art, float *x)
{
    for (int i = 0; i < PIXELS; i++)
        x[i] = art[i] == '#' ? 1.0f : 0.0f;
}

static float score(int k, const float *x)
{
    float s = b[k];
    for (int i = 0; i < PIXELS; i++)
        s += w[k][i] * x[i];
    return s;
}

static int read_digit(const float *x)
{
    int best = 0;
    for (int k = 1; k < 10; k++)
        if (score(k, x) > score(best, x))
            best = k;
    return best;
}

static void learn(const float *x, int truth)
{
    for (int k = 0; k < 10; k++) {
        float target = k == truth ? 1.0f : 0.0f;
        float miss = score(k, x) - target;
        for (int i = 0; i < PIXELS; i++)
            w[k][i] -= 0.05f * miss * x[i];
        b[k] -= 0.05f * miss;
    }
}

int main(void)
{
    float x[PIXELS];

    for (int round = 0; round < 300; round++)
        for (int d = 0; d < 10; d++) {
            to_pixels(digits[d], x);
            learn(x, d);
        }

    printf("clean: ");
    for (int d = 0; d < 10; d++) {
        to_pixels(digits[d], x);
        printf("%d", read_digit(x));
    }
    printf("\nsmudged: ");
    for (int d = 0; d < 10; d++) {
        to_pixels(digits[d], x);
        x[0] = 1.0f - x[0];                 /* flip one corner square */
        printf("%d", read_digit(x));
    }
    printf("\n");
    return 0;
}
`,
    explain: "Nobody told the program what a 3 looks like. It started with all weights at zero and nudged them until the right neuron scored highest. Larger models run the same loop with far more weights and layers."
  }
});
