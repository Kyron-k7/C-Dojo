(() => {
  Dojo.section({
    id: "attention", order: 8, track: "ai",
    title: "Attention",
    blurb: "Let each letter look back at the earlier ones and decide which matter. Build one attention head, hide the future from it, and check its slopes by wiggling.",
    quiz: [
      { kind: "concept",
        q: "In attention, what does a **query** stand for?",
        opts: ["The answer a letter gives", "What this letter is looking for", "The position of the letter", "The loss"],
        a: 1,
        why: "The query is the question. Keys are the name tags it is compared with, and values are what gets handed over." },
      { kind: "predict",
        q: "What does this print?",
        code: String.raw`#include <stdio.h>
int main(void) {
    float q[2] = {1, 2}, k[2] = {3, -1};
    printf("%.0f\n", q[0] * k[0] + q[1] * k[1]);
}`,
        opts: ["`5`", "`3`", "`-6`", "`1`"],
        a: 3,
        why: "`1 * 3 = 3` and `2 * -1 = -2`. Added together that is 1." },
      { kind: "concept",
        q: "Why may letter 2 not look at letter 5 while learning to predict what comes next?",
        opts: ["Letter 5 is in the future: it would be peeking at the answer", "It would be too slow", "Letter 5 has no key", "Softmax cannot handle five numbers"],
        a: 0,
        why: "When writing new text the later letters do not exist yet. Training must play by the same rule." },
      { kind: "concept",
        q: "Why are the scores divided by the square root of the key size before softmax?",
        opts: ["To make them whole numbers", "To remove negative numbers", "To stop large scores making softmax all-or-nothing", "So the shares add up to 2"],
        a: 2,
        why: "Longer lists give bigger dot products. Huge gaps give one letter nearly all the share, and then the slopes nearly vanish." },
      { kind: "read",
        q: "A row of shares is `0.5 0.5 0` and the values are `2`, `6`, `100`. What is the output?",
        code: String.raw`float out = 0;
for (int s = 0; s < 3; s++)
    out += share[s] * value[s];`,
        opts: ["36", "4", "8", "108"],
        a: 1,
        why: "`0.5 * 2 + 0.5 * 6 + 0 * 100 = 4`. A share of 0 hides that value completely." },
      { kind: "bug",
        q: "This is meant to share out only letters 0 to `t`. What is wrong?",
        code: String.raw`for (int s = 0; s < T; s++)
    total += a[s] = expf(score[s]);
for (int s = 0; s <= t; s++)
    a[s] /= total;`,
        opts: ["`expf` must not be used", "The second loop should start at 1", "`total` must be divided first", "The total also counts future letters, so the shares add up to less than 1"],
        a: 3,
        why: "The mask must be applied before adding up: both loops should stop at `t`, and later shares must be 0." },
      { kind: "concept",
        q: "In a numerical gradient check, you nudge a weight up and down by `e`. Which formula estimates the slope?",
        opts: ["`(up + down) / e`", "`up - down`", "`(up - down) / (2 * e)`", "`up / down`"],
        a: 2,
        why: "The loss changed by `up - down` while the weight moved by `2 * e`. Slope is change divided by distance." }
    ],
    lesson: [
      { note: "The programs in this level use the maths library. Add `-lm` at the end: `gcc try.c -o try -lm && ./try`." },
      { h: "1. Looking back" },
      { p: "\"The dog dropped the ball because **it** was slippery.\" To understand \"it\", your eyes jump back to \"ball\". A letter predictor needs the same trick: look back at what came before. The simplest way is to take the average of everything so far." },
      { code: String.raw`#include <stdio.h>
int main(void) {
    float x[4] = {8, 0, 4, 0}, sum = 0;
    for (int t = 0; t < 4; t++) {
        sum += x[t];
        printf("%.0f ", sum / (t + 1));
    }
    printf("\n");
}`,
        caption: "Each seat averages itself and everything before it. Guess the four numbers." },
      { note: "**Your turn:** make each seat average only the last two numbers." },

      { h: "2. Some matter more" },
      { p: "In a class, you do not listen to everyone equally. You listen more to the friend who knows about your question. So each earlier letter gets a **share**, and the output is a weighted mix." },
      { code: String.raw`#include <stdio.h>
int main(void) {
    float value[3] = {10, 20, 90};
    float share[3] = {0.1f, 0.1f, 0.8f};
    float out = 0;
    for (int s = 0; s < 3; s++)
        out += share[s] * value[s];
    printf("%.0f\n", out);
}`,
        caption: "The shares add up to 1. Which value wins?" },
      { note: "**Your turn:** choose shares that make the output exactly 15." },

      { h: "3. Questions and name tags" },
      { p: "Where do the shares come from? You walk into a room asking \"who likes football?\". Everyone wears a name tag saying what they are about. You match your question against each tag. A good match means: listen to that one." },
      { p: "Your question is a **query**. Each tag is a **key**. What they tell you is a **value**. The match is a **dot product**: multiply the lists number by number and add." },
      { code: String.raw`#include <stdio.h>
int main(void) {
    float query[2] = {2, 0};                /* wants the first thing */
    float key[3][2] = {{0, 1}, {1, 0}, {-1, 0}};
    for (int s = 0; s < 3; s++)
        printf("score %.0f\n", query[0] * key[s][0] + query[1] * key[s][1]);
}`,
        caption: "Guess which of the three keys scores highest." },
      { note: "**Your turn:** change the query so that key 0 wins." },

      { h: "4. Scores into shares" },
      { p: "Scores can be negative and add up to anything. Softmax, from level 7, turns them into shares. One catch: long lists make big scores, and big scores make one letter take everything. Dividing by the square root of the list length keeps things gentle." },
      { code: String.raw`#include <stdio.h>
#include <math.h>
int main(void) {
    float score[2] = {8, 0};
    for (int size = 1; size <= 64; size *= 8) {
        float a = expf(score[0] / sqrtf((float)size));
        float b = expf(score[1] / sqrtf((float)size));
        printf("divide by sqrt(%d): %.3f %.3f\n", size, a / (a + b), b / (a + b));
    }
}`,
        caption: "Watch the shares become less extreme." },
      { p: "This is **scaled dot-product attention**." },

      { h: "5. No peeking" },
      { p: "In a guessing game you must not read the answer. Seat 1 may look at seats 0 and 1, never at seats 2 or 3. So we only score the past, and leave the future with a share of 0." },
      { code: String.raw`#include <stdio.h>
int main(void) {
    for (int t = 0; t < 4; t++) {
        for (int s = 0; s < 4; s++)
            printf("%.2f ", s <= t ? 1.0 / (t + 1) : 0.0);
        printf("\n");
    }
}`,
        caption: "All scores equal. What shape do the shares make?" },
      { note: "This staircase of zeros is called the **causal mask**." },

      { h: "6. One head" },
      { p: "Each letter arrives as one list of numbers: which letter it is, and which seat it sits in. Three small tables turn that list into its query, its key and its value. The computer learns those three tables. Together they are one **attention head**." },
      { diagram: String.raw`   x[t] --Wq--> query --\
                          match --> softmax --> shares --\
   x[s] --Wk--> key   --/    (only s <= t)                mix --> out[t]
   x[s] --Wv--> value ------------------------------------/`,
        caption: "One attention head." },

      { h: "7. Check the slopes by wiggling" },
      { p: "Code that passes blame backwards is easy to get wrong. Here is an honest test. Turn a knob a tiny bit up, then a tiny bit down, and see how the loss moved. That must agree with what your formula said." },
      { code: String.raw`#include <stdio.h>
static double f(double w) { return w * w * w; }
int main(void) {
    double w = 2, e = 1e-5;
    printf("wiggle %.4f\n", (f(w + e) - f(w - e)) / (2 * e));
    printf("formula %.4f\n", 3 * w * w);
}`,
        caption: "Two ways to find the same slope." },
      { note: "**Your turn:** break the formula on purpose, say `2 * w * w`, and see the check catch it." },
      { p: "This is a **numerical gradient check**. It is slow, so it is used to test the code and then switched off." }
    ],
    task: {
      title: "Learn to look one step back",
      goal: "Each seat must name the letter just before it. It can only manage that by looking there. You will write the forward pass of one head; the slopes and the check are given.",
      steps: [
        "Score each seat `s` from 0 to `t`: the dot product of `q[t]` and `k[s]`, divided by `sqrt(H)`, then `exp`.",
        "Divide by the total so the shares add up to 1. Seats after `t` keep 0.",
        "Mix the values: `out[t]` is the sum of `A[t][s] * v[s]`."
      ],
      starter: String.raw`#include <stdio.h>
#include <math.h>

#define T 4             /* letters in a row            */
#define V 4             /* alphabet: a b c d           */
#define D (V + T)       /* which letter, and which seat */
#define H 4             /* size of a query and a key   */

/* the three tables the head learns */
static double Wq[H][D], Wk[H][D], Wv[V][D];
/* what one forward pass leaves behind */
static double x[T][D], q[T][H], k[T][H], v[T][V], A[T][T], out[T][V];

static unsigned int seed = 11;
static double rnd(void)
{
    seed ^= seed << 13;
    seed ^= seed >> 17;
    seed ^= seed << 5;
    return (seed >> 8) / 16777216.0;
}

static void apply(int rows, const double *W, const double *in, double *res)
{
    for (int i = 0; i < rows; i++) {
        res[i] = 0;
        for (int j = 0; j < D; j++)
            res[i] += W[i * D + j] * in[j];
    }
}

static void encode(const int *word)
{
    for (int t = 0; t < T; t++) {
        for (int j = 0; j < D; j++)
            x[t][j] = 0;
        x[t][word[t]] = 1;          /* which letter */
        x[t][V + t] = 1;            /* which seat   */
        apply(H, &Wq[0][0], x[t], q[t]);
        apply(H, &Wk[0][0], x[t], k[t]);
        apply(V, &Wv[0][0], x[t], v[t]);
    }
}

static void attend(void)
{
    for (int t = 0; t < T; t++) {
        for (int s = 0; s < T; s++)
            A[t][s] = 0;
        for (int i = 0; i < V; i++)
            out[t][i] = 0;
        /* TODO 1: for s from 0 to t, A[t][s] = exp(q[t] . k[s] / sqrt(H))  */
        /* TODO 2: divide those by their total                             */
        /* TODO 3: out[t] = sum over s of A[t][s] times v[s]                */
    }
}

/* target: each seat must name the letter before it (seat 0 names itself) */
static int target(const int *word, int t) { return word[t > 0 ? t - 1 : 0]; }

static void chances(int t, double *p)
{
    double total = 0;
    for (int i = 0; i < V; i++)
        total += p[i] = exp(out[t][i]);
    for (int i = 0; i < V; i++)
        p[i] /= total;
}

static double loss(const int *word)
{
    double sum = 0, p[V];
    encode(word);
    attend();
    for (int t = 0; t < T; t++) {
        chances(t, p);
        sum -= log(p[target(word, t)]);
    }
    return sum / T;
}

static double gq[H][D], gk[H][D], gv[V][D];

/* slopes of loss(word) for all three tables */
static void backward(const int *word)
{
    double dq[T][H] = {{0}}, dk[T][H] = {{0}}, dv[T][V] = {{0}}, p[V];

    loss(word);
    for (int t = 0; t < T; t++) {
        double dout[V], dA[T], mean = 0;
        chances(t, p);
        for (int i = 0; i < V; i++)
            dout[i] = (p[i] - (i == target(word, t))) / T;
        for (int s = 0; s <= t; s++) {
            dA[s] = 0;
            for (int i = 0; i < V; i++) {
                dA[s] += dout[i] * v[s][i];
                dv[s][i] += A[t][s] * dout[i];
            }
            mean += A[t][s] * dA[s];
        }
        for (int s = 0; s <= t; s++) {
            double dS = A[t][s] * (dA[s] - mean);   /* back through softmax */
            for (int h = 0; h < H; h++) {
                dq[t][h] += dS * k[s][h] / sqrt(H);
                dk[s][h] += dS * q[t][h] / sqrt(H);
            }
        }
    }
    for (int j = 0; j < D; j++) {
        for (int h = 0; h < H; h++) {
            gq[h][j] = gk[h][j] = 0;
            for (int t = 0; t < T; t++) {
                gq[h][j] += dq[t][h] * x[t][j];
                gk[h][j] += dk[t][h] * x[t][j];
            }
        }
        for (int i = 0; i < V; i++) {
            gv[i][j] = 0;
            for (int t = 0; t < T; t++)
                gv[i][j] += dv[t][i] * x[t][j];
        }
    }
}

/* wiggle every weight and compare with what backward said */
static int check(double *W, const double *g, int n, const int *word)
{
    double biggest = 0;
    for (int i = 0; i < n; i++) {
        double old = W[i], e = 1e-5;
        W[i] = old + e;
        double up = loss(word);
        W[i] = old - e;
        double down = loss(word);
        W[i] = old;
        if (fabs((up - down) / (2 * e) - g[i]) > 1e-6)
            return 0;
        if (fabs(g[i]) > biggest)
            biggest = fabs(g[i]);
    }
    return biggest > 1e-4;          /* all zeros is not a pass */
}

static void random_word(int *word)
{
    for (int t = 0; t < T; t++)
        word[t] = (int)(rnd() * V);
}

static void learn(double *W, const double *g, int n)
{
    for (int i = 0; i < n; i++)
        W[i] -= 0.2 * g[i];
}

int main(void)
{
    int word[T] = {2, 0, 3, 1};         /* c a d b */

    for (int i = 0; i < H * D; i++) {
        (&Wq[0][0])[i] = rnd() - 0.5;
        (&Wk[0][0])[i] = rnd() - 0.5;
    }
    for (int i = 0; i < V * D; i++)
        (&Wv[0][0])[i] = rnd() - 0.5;

    backward(word);
    int good = check(&Wq[0][0], &gq[0][0], H * D, word)
             & check(&Wk[0][0], &gk[0][0], H * D, word)
             & check(&Wv[0][0], &gv[0][0], V * D, word);
    printf("gradient check: %s\n", good ? "ok" : "failed");

    for (int step = 0; step < 20000; step++) {
        int w[T];
        random_word(w);
        backward(w);
        learn(&Wq[0][0], &gq[0][0], H * D);
        learn(&Wk[0][0], &gk[0][0], H * D);
        learn(&Wv[0][0], &gv[0][0], V * D);
    }

    loss(word);
    printf("input:  cadb\nanswer: ");
    for (int t = 0; t < T; t++) {
        int best = 0;
        for (int i = 1; i < V; i++)
            if (out[t][i] > out[t][best])
                best = i;
        putchar('a' + best);
    }
    printf("\nwhere each seat looks:\n");
    for (int t = 0; t < T; t++) {
        for (int s = 0; s < T; s++)
            printf(" %.1f", A[t][s]);
        printf("\n");
    }
    return 0;
}
`,
      expected: String.raw`gradient check: ok
input:  cadb
answer: ccad
where each seat looks:
 1.0 0.0 0.0 0.0
 1.0 0.0 0.0 0.0
 0.0 1.0 0.0 0.0
 0.0 0.0 1.0 0.0`,
      hints: [
        "Loop `s <= t`, never `s < T`. That is the whole mask.",
        "`A[t][s] = exp(score / sqrt(H)); total += A[t][s];`",
        "Reset `out[t][i]` to 0, then add `A[t][s] * v[s][i]` for every `s` up to `t`."
      ],
      solution: String.raw`#include <stdio.h>
#include <math.h>

#define T 4             /* letters in a row            */
#define V 4             /* alphabet: a b c d           */
#define D (V + T)       /* which letter, and which seat */
#define H 4             /* size of a query and a key   */

/* the three tables the head learns */
static double Wq[H][D], Wk[H][D], Wv[V][D];
/* what one forward pass leaves behind */
static double x[T][D], q[T][H], k[T][H], v[T][V], A[T][T], out[T][V];

static unsigned int seed = 11;
static double rnd(void)
{
    seed ^= seed << 13;
    seed ^= seed >> 17;
    seed ^= seed << 5;
    return (seed >> 8) / 16777216.0;
}

static void apply(int rows, const double *W, const double *in, double *res)
{
    for (int i = 0; i < rows; i++) {
        res[i] = 0;
        for (int j = 0; j < D; j++)
            res[i] += W[i * D + j] * in[j];
    }
}

static void encode(const int *word)
{
    for (int t = 0; t < T; t++) {
        for (int j = 0; j < D; j++)
            x[t][j] = 0;
        x[t][word[t]] = 1;          /* which letter */
        x[t][V + t] = 1;            /* which seat   */
        apply(H, &Wq[0][0], x[t], q[t]);
        apply(H, &Wk[0][0], x[t], k[t]);
        apply(V, &Wv[0][0], x[t], v[t]);
    }
}

static void attend(void)
{
    for (int t = 0; t < T; t++) {
        double total = 0;
        for (int s = 0; s < T; s++)
            A[t][s] = 0;                    /* the future stays at 0 */
        for (int s = 0; s <= t; s++) {
            double score = 0;
            for (int h = 0; h < H; h++)
                score += q[t][h] * k[s][h];
            A[t][s] = exp(score / sqrt(H));
            total += A[t][s];
        }
        for (int s = 0; s <= t; s++)
            A[t][s] /= total;
        for (int i = 0; i < V; i++) {
            out[t][i] = 0;
            for (int s = 0; s <= t; s++)
                out[t][i] += A[t][s] * v[s][i];
        }
    }
}

/* target: each seat must name the letter before it (seat 0 names itself) */
static int target(const int *word, int t) { return word[t > 0 ? t - 1 : 0]; }

static void chances(int t, double *p)
{
    double total = 0;
    for (int i = 0; i < V; i++)
        total += p[i] = exp(out[t][i]);
    for (int i = 0; i < V; i++)
        p[i] /= total;
}

static double loss(const int *word)
{
    double sum = 0, p[V];
    encode(word);
    attend();
    for (int t = 0; t < T; t++) {
        chances(t, p);
        sum -= log(p[target(word, t)]);
    }
    return sum / T;
}

static double gq[H][D], gk[H][D], gv[V][D];

/* slopes of loss(word) for all three tables */
static void backward(const int *word)
{
    double dq[T][H] = {{0}}, dk[T][H] = {{0}}, dv[T][V] = {{0}}, p[V];

    loss(word);
    for (int t = 0; t < T; t++) {
        double dout[V], dA[T], mean = 0;
        chances(t, p);
        for (int i = 0; i < V; i++)
            dout[i] = (p[i] - (i == target(word, t))) / T;
        for (int s = 0; s <= t; s++) {
            dA[s] = 0;
            for (int i = 0; i < V; i++) {
                dA[s] += dout[i] * v[s][i];
                dv[s][i] += A[t][s] * dout[i];
            }
            mean += A[t][s] * dA[s];
        }
        for (int s = 0; s <= t; s++) {
            double dS = A[t][s] * (dA[s] - mean);   /* back through softmax */
            for (int h = 0; h < H; h++) {
                dq[t][h] += dS * k[s][h] / sqrt(H);
                dk[s][h] += dS * q[t][h] / sqrt(H);
            }
        }
    }
    for (int j = 0; j < D; j++) {
        for (int h = 0; h < H; h++) {
            gq[h][j] = gk[h][j] = 0;
            for (int t = 0; t < T; t++) {
                gq[h][j] += dq[t][h] * x[t][j];
                gk[h][j] += dk[t][h] * x[t][j];
            }
        }
        for (int i = 0; i < V; i++) {
            gv[i][j] = 0;
            for (int t = 0; t < T; t++)
                gv[i][j] += dv[t][i] * x[t][j];
        }
    }
}

/* wiggle every weight and compare with what backward said */
static int check(double *W, const double *g, int n, const int *word)
{
    double biggest = 0;
    for (int i = 0; i < n; i++) {
        double old = W[i], e = 1e-5;
        W[i] = old + e;
        double up = loss(word);
        W[i] = old - e;
        double down = loss(word);
        W[i] = old;
        if (fabs((up - down) / (2 * e) - g[i]) > 1e-6)
            return 0;
        if (fabs(g[i]) > biggest)
            biggest = fabs(g[i]);
    }
    return biggest > 1e-4;          /* all zeros is not a pass */
}

static void random_word(int *word)
{
    for (int t = 0; t < T; t++)
        word[t] = (int)(rnd() * V);
}

static void learn(double *W, const double *g, int n)
{
    for (int i = 0; i < n; i++)
        W[i] -= 0.2 * g[i];
}

int main(void)
{
    int word[T] = {2, 0, 3, 1};         /* c a d b */

    for (int i = 0; i < H * D; i++) {
        (&Wq[0][0])[i] = rnd() - 0.5;
        (&Wk[0][0])[i] = rnd() - 0.5;
    }
    for (int i = 0; i < V * D; i++)
        (&Wv[0][0])[i] = rnd() - 0.5;

    backward(word);
    int good = check(&Wq[0][0], &gq[0][0], H * D, word)
             & check(&Wk[0][0], &gk[0][0], H * D, word)
             & check(&Wv[0][0], &gv[0][0], V * D, word);
    printf("gradient check: %s\n", good ? "ok" : "failed");

    for (int step = 0; step < 20000; step++) {
        int w[T];
        random_word(w);
        backward(w);
        learn(&Wq[0][0], &gq[0][0], H * D);
        learn(&Wk[0][0], &gk[0][0], H * D);
        learn(&Wv[0][0], &gv[0][0], V * D);
    }

    loss(word);
    printf("input:  cadb\nanswer: ");
    for (int t = 0; t < T; t++) {
        int best = 0;
        for (int i = 1; i < V; i++)
            if (out[t][i] > out[t][best])
                best = i;
        putchar('a' + best);
    }
    printf("\nwhere each seat looks:\n");
    for (int t = 0; t < T; t++) {
        for (int s = 0; s < T; s++)
            printf(" %.1f", A[t][s]);
        printf("\n");
    }
    return 0;
}
`,
      explain: "Read the table row by row: each seat puts most of its share on the seat before it. Nobody told it to. It learned where to look because that lowered the loss."
    }
  });
})();
