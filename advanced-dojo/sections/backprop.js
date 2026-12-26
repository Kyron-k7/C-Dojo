Dojo.section({
  id: "backprop", order: 3, track: "ai",
  title: "Hidden layers",
  blurb: "Put neurons between the input and the answer, pass the blame back to them, and watch a network solve a puzzle one neuron never could.",
  quiz: [
    { kind: "predict",
      q: "A **leaky** ReLU lets a little of a negative number through. What prints?",
      code: String.raw`#include <stdio.h>
static float leaky(float v) { return v > 0 ? v : 0.1f * v; }
int main(void) {
    printf("%.1f %.1f\n", leaky(4.0f), leaky(-4.0f));
}`,
      opts: ["`4.0 0.0`", "`4.0 -0.4`", "`0.4 -4.0`", "`4.0 4.0`"],
      a: 1,
      why: "Positive numbers pass unchanged. Negative ones are shrunk to a tenth, so some blame can still flow back." },
    { kind: "concept",
      q: "A hidden neuron's output was multiplied by an output weight of **0**. How much blame reaches it for this miss?",
      opts: ["All of it", "Half of it", "It depends on the input", "None"],
      a: 3,
      why: "Blame reaching a hidden neuron is `miss * output_weight * slope`. With a weight of 0, changing that neuron could not have changed the answer." },
    { kind: "predict",
      q: "This measures a slope by wiggling `w`. What prints?",
      code: String.raw`#include <stdio.h>
static double f(double w) { return w * w; }
int main(void) {
    double e = 0.001;
    printf("%.0f\n", (f(3 + e) - f(3 - e)) / (2 * e));
}`,
      opts: ["`6`", "`9`", "`3`", "`0`"],
      a: 0,
      why: "The slope of `w * w` is `2w`, which is 6 at 3. The wiggle test finds it without any calculus." },
    { kind: "bug",
      q: "The hidden weights learn the wrong way round sometimes. What is wrong?",
      code: String.raw`v -= step * miss * h;          /* output weight */
dz  = miss * v * slope(z);     /* blame for the hidden neuron */
w  -= step * dz * x;`,
      opts: ["`slope` must not be used", "`w` should be added to", "`dz` uses `v` after it was already changed", "`miss` should be squared"],
      a: 2,
      why: "The blame must use the `v` that produced the miss. Work out all gradients first, then update." },
    { kind: "concept",
      q: "Why are the starting weights of a hidden layer usually small **random** numbers, not all zero?",
      opts: ["Zero is not a valid float", "Identical neurons would get identical blame and stay identical", "Random numbers compute faster", "So the loss starts at zero"],
      a: 1,
      why: "If every hidden neuron starts the same, they all learn the same thing, and you have effectively one neuron." },
    { kind: "read",
      q: "What is this function for?",
      code: String.raw`static unsigned seed = 1;
float next(void) {
    seed = seed * 1103515245u + 12345u;
    return (float)((seed >> 16) % 1000) / 1000.0f - 0.5f;
}`,
      opts: ["Measuring the time", "Averaging the weights", "Counting training rounds", "Making repeatable pseudo-random numbers from -0.5 to 0.5"],
      a: 3,
      why: "The same seed gives the same numbers on every run, so a training run can be repeated and debugged." },
    { kind: "concept",
      q: "You want to check that your backpropagation code is right. What is a good test?",
      opts: ["Compare its gradient with the wiggle test", "Check that it compiles", "Run it twice", "Use a bigger step"],
      a: 0,
      why: "The wiggle test is slow but hard to get wrong. If both give nearly the same numbers, your backward pass is correct." }
  ],
  lesson: [
    { h: "1. The wiggle test" },
    { p: "You are tuning a radio. Turn the knob a tiny bit right: clearer or worse? Turn it a tiny bit left: compare. That tells you which way to go, and how steeply. You can do the same to any weight." },
    { code: String.raw`#include <stdio.h>
static double loss(double w) {          /* rule: w * 3 should be 6 */
    double miss = w * 3 - 6;
    return miss * miss / 2;
}
int main(void) {
    double w = 0, e = 0.001;
    double slope = (loss(w + e) - loss(w - e)) / (2 * e);
    printf("%.1f\n", slope);
}`,
      caption: "It prints -18.0. Downhill is the other way, so w should go up." },
    { note: "**Your turn:** set `w = 2` and guess the slope before running." },

    { h: "2. Why not wiggle everything?" },
    { p: "A radio has one knob. GPT-2 has over a hundred million. Wiggling each in turn would take forever. **Backpropagation** gets every slope in one walk backwards." },

    { h: "3. A team with a middle row" },
    { p: "Think of a kitchen. Helpers chop and mix (the **hidden layer**), and the chef puts their work together (the **output**). If the soup is too salty, the chef takes the blame first, then each helper takes a share: **how much the chef used your bowl**, times **whether you actually did anything**." },
    { diagram: String.raw`  inputs x      hidden h          output y

    x1  ---w---> [h1] ---v1--\
          \ /                 [y] ---> miss = y - target
          / \                /
    x2  ---w---> [h2] ---v2--/

    blame for h1 = miss * v1 * slope of h1`,
      caption: "Forward goes left to right. Blame goes right to left." },

    { h: "4. The leaky bend" },
    { p: "With plain ReLU a helper that outputs 0 gets no blame, and may never wake up again. A **leaky** ReLU keeps a tenth of negative values, so it can always learn." },

    { h: "5. Start out different" },
    { p: "If all helpers start identical, they get identical blame and stay twins forever. So give them small random weights." },
    { code: String.raw`#include <stdio.h>
static unsigned seed = 1;
static float next(void) {
    seed = seed * 1103515245u + 12345u;
    return (float)((seed >> 16) % 1000) / 1000.0f - 0.5f;
}
int main(void) {
    for (int i = 0; i < 4; i++)
        printf("%.2f ", next());
    printf("\n");
}`,
      caption: "Looks random, but the same every time you run it." },
    { note: "**Your turn:** change the seed to 7. Then run it twice and compare." }
  ],
  task: {
    title: "A network that learns the two-switch puzzle",
    goal: "You will write the forward pass and the backward pass of a network with 4 hidden neurons, and watch it learn XOR by itself.",
    steps: [
      "Finish `forward`: fill `z` and `h`, return the output.",
      "Finish `backward`: compute the blame and update every weight."
    ],
    starter: String.raw`#include <stdio.h>

#define H 4

static float w[H][2], b[H], v[H], c;
static unsigned seed = 1;

static float next(void)
{
    seed = seed * 1103515245u + 12345u;
    return (float)((seed >> 16) % 1000) / 1000.0f - 0.5f;
}

static float leaky(float x) { return x > 0 ? x : 0.1f * x; }
static float slope(float x) { return x > 0 ? 1.0f : 0.1f; }

static float forward(const float *x, float *z, float *h)
{
    /* TODO 1: z[j] = w[j][0]*x[0] + w[j][1]*x[1] + b[j]; h[j] = leaky(z[j]);
       return c plus the sum of v[j]*h[j] */
    (void)x;
    for (int j = 0; j < H; j++)
        z[j] = h[j] = 0.0f;
    return c;
}

static void backward(const float *x, const float *z, const float *h, float miss, float step)
{
    /* TODO 2: for each j: dz = miss * v[j] * slope(z[j]);
       then update v[j], w[j][0], w[j][1], b[j]. Finally update c. */
    (void)x; (void)z; (void)h; (void)miss; (void)step; (void)slope;
}

int main(void)
{
    const float in[4][2] = { {0, 0}, {0, 1}, {1, 0}, {1, 1} };
    const float want[4] = { 0, 1, 1, 0 };
    float z[H], h[H];

    for (int j = 0; j < H; j++) {
        w[j][0] = next();
        w[j][1] = next();
        b[j] = next();
        v[j] = next();
    }
    (void)leaky;

    for (int round = 0; round < 5000; round++)
        for (int i = 0; i < 4; i++) {
            float y = forward(in[i], z, h);
            backward(in[i], z, h, y - want[i], 0.05f);
        }

    for (int i = 0; i < 4; i++) {
        float y = forward(in[i], z, h);
        printf("%.0f %.0f -> %d\n", in[i][0], in[i][1], y > 0.5f);
    }
    return 0;
}
`,
    expected: String.raw`0 0 -> 0
0 1 -> 1
1 0 -> 1
1 1 -> 0`,
    hints: [
      "`forward` is level 1's layer followed by a dot product with `v`.",
      "Compute `dz` **before** changing `v[j]`.",
      "`v[j] -= step * miss * h[j]; w[j][0] -= step * dz * x[0]; b[j] -= step * dz;` and at the end `c -= step * miss;`"
    ],
    solution: String.raw`#include <stdio.h>

#define H 4

static float w[H][2], b[H], v[H], c;
static unsigned seed = 1;

static float next(void)
{
    seed = seed * 1103515245u + 12345u;
    return (float)((seed >> 16) % 1000) / 1000.0f - 0.5f;
}

static float leaky(float x) { return x > 0 ? x : 0.1f * x; }
static float slope(float x) { return x > 0 ? 1.0f : 0.1f; }

static float forward(const float *x, float *z, float *h)
{
    float y = c;
    for (int j = 0; j < H; j++) {
        z[j] = w[j][0] * x[0] + w[j][1] * x[1] + b[j];
        h[j] = leaky(z[j]);
        y += v[j] * h[j];
    }
    return y;
}

static void backward(const float *x, const float *z, const float *h, float miss, float step)
{
    for (int j = 0; j < H; j++) {
        float dz = miss * v[j] * slope(z[j]);
        v[j] -= step * miss * h[j];
        w[j][0] -= step * dz * x[0];
        w[j][1] -= step * dz * x[1];
        b[j] -= step * dz;
    }
    c -= step * miss;
}

int main(void)
{
    const float in[4][2] = { {0, 0}, {0, 1}, {1, 0}, {1, 1} };
    const float want[4] = { 0, 1, 1, 0 };
    float z[H], h[H];

    for (int j = 0; j < H; j++) {
        w[j][0] = next();
        w[j][1] = next();
        b[j] = next();
        v[j] = next();
    }

    for (int round = 0; round < 5000; round++)
        for (int i = 0; i < 4; i++) {
            float y = forward(in[i], z, h);
            backward(in[i], z, h, y - want[i], 0.05f);
        }

    for (int i = 0; i < 4; i++) {
        float y = forward(in[i], z, h);
        printf("%.0f %.0f -> %d\n", in[i][0], in[i][1], y > 0.5f);
    }
    return 0;
}
`,
    explain: "Nobody set the helper weights by hand this time. The network found its own, by passing blame backwards."
  }
});
