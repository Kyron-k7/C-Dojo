(() => {
  Dojo.section({
    id: "nextletter", order: 7, track: "ai",
    title: "Predicting the next letter",
    blurb: "Count which letter follows which, turn scores into chances, then grow a small network that looks at the last three letters and invents new names.",
    quiz: [
      { kind: "predict",
        q: "What does this print?",
        code: String.raw`#include <stdio.h>
int main(void) {
    const char *t = "banana";
    int n = 0;
    for (int i = 0; t[i + 1] != '\0'; i++)
        if (t[i] == 'a' && t[i + 1] == 'n')
            n++;
    printf("%d\n", n);
}`,
        opts: ["`3`", "`1`", "`2`", "`0`"],
        a: 2,
        why: "The pairs are ba, an, na, an, na. The pair **an** appears twice." },
      { kind: "concept",
        q: "Three scores go into softmax. What comes out?",
        opts: ["Three positive numbers that add up to 1", "The biggest score only", "Three whole numbers", "The scores sorted"],
        a: 0,
        why: "Softmax takes `exp` of each score, so all are positive, then divides by the total, so they add up to 1." },
      { kind: "concept",
        q: "The model gave the true next letter a chance of **1**. What is the loss `-log(p)`?",
        opts: ["1", "A very big number", "-1", "0"],
        a: 3,
        why: "`log(1)` is 0. A model that was sure and right is not surprised at all." },
      { kind: "predict",
        q: "A bag of chances is walked with a dice roll `r`. What prints?",
        code: String.raw`#include <stdio.h>
int main(void) {
    float p[3] = {0.2f, 0.5f, 0.3f};
    float r = 0.6f, sum = 0;
    int k = 0;
    for (; k < 3; k++) {
        sum += p[k];
        if (r < sum) break;
    }
    printf("%d\n", k);
}`,
        opts: ["`0`", "`1`", "`2`", "`3`"],
        a: 1,
        why: "After choice 0 the sum is 0.2, which is not past 0.6. After choice 1 it is 0.7, which is. So it stops at 1." },
      { kind: "concept",
        q: "You make the temperature very **small** before sampling. What happens?",
        opts: ["Every letter becomes equally likely", "The model learns faster", "It almost always picks the top letter", "The program picks no letter"],
        a: 2,
        why: "Dividing by a small number stretches the gaps between scores, so the biggest one takes nearly all the chance." },
      { kind: "concept",
        q: "The chances are `p`. The true letter is number 4. Which way should score 4 move?",
        opts: ["Up", "Down", "It should not move", "To exactly zero"],
        a: 0,
        why: "The blame is `p - 1` for the true letter, which is negative. Subtracting a negative number pushes the score up." },
      { kind: "bug",
        q: "This seeded generator gives the same number forever. Why?",
        code: String.raw`unsigned int next(unsigned int seed)
{
    seed ^= seed << 13;
    seed ^= seed >> 17;
    seed ^= seed << 5;
    return seed;
}
/* called as: a = next(7); b = next(7); */`,
        opts: ["7 is too small", "`^=` cannot be used on `unsigned`", "The shifts cancel out", "Each call starts from 7 again; the seed must be saved between calls"],
        a: 3,
        why: "The function changes only its own copy. Keep the seed in a `static` or pass a pointer, so it moves on." }
    ],
    lesson: [
      { note: "The programs in this level use the maths library. Add `-lm` at the end: `gcc try.c -o try -lm && ./try`." },
      { h: "1. The tally chart" },
      { p: "Listen to someone say \"peanut butter and ...\". You already know what comes next. You have heard it many times. A computer can do the same thing by **counting** which letter comes after which." },
      { code: String.raw`#include <stdio.h>
int main(void) {
    const char *names = ".anna.emma.ella.";
    int count[128] = {0};
    for (int i = 0; names[i + 1] != '\0'; i++)
        if (names[i] == 'a')
            count[(unsigned char)names[i + 1]]++;
    printf("after a: dot %d, n %d\n", count['.'], count['n']);
}`,
        caption: "The dot marks where a name starts and ends. Guess both counts first." },
      { note: "**Your turn:** count what comes after `m` instead. Guess, then run." },
      { p: "Counting pairs of letters is called a **bigram** model. It only ever remembers one letter." },

      { h: "2. From scores to chances" },
      { p: "Three friends vote for dinner with points: pizza 2, rice 1, soup 0. You want to turn points into slices of a pie. First make every point positive and let big ones grow faster. Then give each its share of the total." },
      { code: String.raw`#include <stdio.h>
#include <math.h>
int main(void) {
    float score[3] = {2, 1, 0}, p[3], total = 0;
    for (int i = 0; i < 3; i++) {
        p[i] = expf(score[i]);
        total += p[i];
    }
    for (int i = 0; i < 3; i++)
        printf("%.2f ", p[i] / total);
    printf("\n");
}`,
        caption: "exp(x) is always positive. The three shares add up to 1." },
      { note: "**Your turn:** add 100 to all three scores. Guess what happens. Then subtract the biggest score first and try again." },
      { p: "This recipe is called **softmax**. The raw scores are often called **logits**." },

      { h: "3. How surprised were you?" },
      { p: "A weather friend says \"90% sun\" and it is sunny. No surprise. They say \"1% rain\" and it pours. Big surprise. We give surprise a number: `-log(p)`, where `p` is the chance you gave to what really happened." },
      { code: String.raw`#include <stdio.h>
#include <math.h>
int main(void) {
    float p[4] = {0.99f, 0.9f, 0.5f, 0.01f};
    for (int i = 0; i < 4; i++)
        printf("chance %.2f  surprise %.2f\n", p[i], -logf(p[i]));
}`,
        caption: "Which line has the largest surprise?" },
      { note: "**Your turn:** what is the surprise when you guess between 27 letters with no idea at all? Try `p = 1.0f / 27`." },
      { p: "The average surprise over all letters is the **loss**. This kind is called **cross-entropy**." },

      { h: "4. Learning the scores" },
      { p: "Now do not count. Start with all scores equal and nudge them. After each letter, every score gets blame equal to its chance. The true letter gets its chance **minus 1**. So the true one goes up and the others go down." },
      { code: String.raw`#include <stdio.h>
#include <math.h>
int main(void) {
    float s[3] = {0, 0, 0}, p[3];
    for (int turn = 0; turn < 20; turn++) {
        float total = 0;
        for (int i = 0; i < 3; i++) total += p[i] = expf(s[i]);
        for (int i = 0; i < 3; i++) p[i] /= total;
        for (int i = 0; i < 3; i++)
            s[i] -= 0.5f * (p[i] - (i == 2));   /* letter 2 is the truth */
    }
    printf("%.2f %.2f %.2f\n", p[0], p[1], p[2]);
}`,
        caption: "Guess which of the three chances ends near 1." },
      { note: "**Your turn:** make the truth letter 2 on even turns and letter 0 on odd turns. Guess where the chances settle." },
      { p: "That `p - truth` is the **gradient** of the loss with respect to the scores. It is the same downhill step you used in level 2." },

      { h: "5. Remember more than one letter" },
      { p: "After \"a\" almost anything can come. After \"emm\" you know it is \"a\". So give the model a small window of the last three letters. Each letter is looked up as a short list of numbers, as in level 6. The lists are laid side by side, sent through a row of helper neurons, and out come 27 scores." },
      { diagram: String.raw`  e   m   m          last three letters (the context)
  |   |   |
 [4] [4] [4]         each letter becomes 4 numbers
   \  |  /
   16 helpers        tanh bends the answer
      |
   27 scores  ->  softmax  ->  chances`,
        caption: "A small next-letter network." },
      { p: "The window is the **context**. The helpers are the **hidden layer**, and `tanh` is their bend: it squashes any number to between -1 and 1." },

      { h: "6. Rolling the dice" },
      { p: "To invent a name, do not always take the top letter. Cut a ruler into pieces as long as the chances, then throw a pebble at it. The piece it lands on is your letter." },
      { p: "A computer dice is a formula that turns one number into the next. Start from the same **seed** and you get the same throws every time, which makes bugs easy to repeat." },
      { code: String.raw`#include <stdio.h>
static unsigned int seed = 7;
static float rnd(void) {
    seed ^= seed << 13;
    seed ^= seed >> 17;
    seed ^= seed << 5;
    return (float)(seed >> 8) / 16777216.0f;
}
int main(void) {
    int hits[2] = {0, 0};
    for (int i = 0; i < 1000; i++)
        hits[rnd() < 0.8f ? 0 : 1]++;
    printf("%d %d\n", hits[0], hits[1]);
}`,
        caption: "A chance of 0.8 should win about 800 times out of 1000." },
      { note: "**Your turn:** change the seed. Do the counts change much?" },
      { p: "This is **sampling**. A **temperature** divides the scores first: below 1 the model plays safe, above 1 it gets adventurous." }
    ],
    task: {
      title: "Invent new names",
      goal: "You will write the softmax, the dice roll and the blame for the scores. The network then learns a short list of names and writes five names in the same style.",
      steps: [
        "Finish `softmax`, dividing the scores by `temp`.",
        "Finish `pick`: walk along the chances until the running sum passes `rnd()`.",
        "Set the blame `d[k]` to `p[k]`, minus 1 for the true letter."
      ],
      starter: String.raw`#include <stdio.h>
#include <math.h>

#define V 27        /* the dot, then a to z */
#define C 3         /* letters of context   */
#define E 4         /* numbers per letter   */
#define H 16        /* helper neurons       */

static const char *text = ".anna.emma.ella.mia.lia.nina.lena.mila.";

static float emb[V][E], w1[H][C * E], b1[H], w2[V][H], b2[V];

static unsigned int seed = 7;
static float rnd(void)                  /* 0 up to (not including) 1 */
{
    seed ^= seed << 13;
    seed ^= seed >> 17;
    seed ^= seed << 5;
    return (float)(seed >> 8) / 16777216.0f;
}

static int code(char ch) { return ch == '.' ? 0 : ch - 'a' + 1; }
static char letter(int k) { return k == 0 ? '.' : (char)('a' + k - 1); }

static void fill(float *p, int n)       /* small random start */
{
    for (int i = 0; i < n; i++)
        p[i] = rnd() - 0.5f;
}

static void softmax(const float *score, float *p, float temp)
{
    /* TODO 1: p[k] = exp(score[k] / temp), then divide each by the total */
    (void)score; (void)temp;
    for (int k = 0; k < V; k++)
        p[k] = 1.0f / V;
}

static int pick(const float *p)
{
    /* TODO 2: draw r = rnd(), walk along p adding up, stop when the sum passes r */
    (void)p; (void)rnd;
    return 0;
}

static void forward(const int *ctx, float *x, float *h, float *score)
{
    for (int c = 0; c < C; c++)
        for (int e = 0; e < E; e++)
            x[c * E + e] = emb[ctx[c]][e];
    for (int j = 0; j < H; j++) {
        float s = b1[j];
        for (int i = 0; i < C * E; i++)
            s += w1[j][i] * x[i];
        h[j] = tanhf(s);
    }
    for (int k = 0; k < V; k++) {
        float s = b2[k];
        for (int j = 0; j < H; j++)
            s += w2[k][j] * h[j];
        score[k] = s;
    }
}

/* one step on one example; returns how surprised the model was */
static float learn(const int *ctx, int target, float lr)
{
    float x[C * E], h[H], score[V], p[V], d[V];
    float dh[H] = {0}, dx[C * E] = {0};

    forward(ctx, x, h, score);
    softmax(score, p, 1.0f);
    for (int k = 0; k < V; k++)
        d[k] = 0.0f;        /* TODO 3: the blame is p[k], minus 1 for the true letter */
    (void)target;

    for (int k = 0; k < V; k++) {
        for (int j = 0; j < H; j++) {
            dh[j] += d[k] * w2[k][j];
            w2[k][j] -= lr * d[k] * h[j];
        }
        b2[k] -= lr * d[k];
    }
    for (int j = 0; j < H; j++) {
        float g = dh[j] * (1.0f - h[j] * h[j]);     /* slope of tanh */
        for (int i = 0; i < C * E; i++) {
            dx[i] += g * w1[j][i];
            w1[j][i] -= lr * g * x[i];
        }
        b1[j] -= lr * g;
    }
    for (int c = 0; c < C; c++)
        for (int e = 0; e < E; e++)
            emb[ctx[c]][e] -= lr * dx[c * E + e];

    return -logf(p[target]);
}

/* one pass over the text; lr = 0 only measures */
static float pass(float lr)
{
    int ctx[C] = {0}, n = 0;
    float total = 0.0f;
    for (int i = 1; text[i] != '\0'; i++) {
        int target = code(text[i]);
        total += learn(ctx, target, lr);
        n++;
        for (int c = 0; c + 1 < C; c++)
            ctx[c] = ctx[c + 1];
        ctx[C - 1] = target;
        if (target == 0)                    /* a new name starts clean */
            for (int c = 0; c < C; c++)
                ctx[c] = 0;
    }
    return total / n;
}

static void invent(float temp)
{
    int ctx[C] = {0};
    float x[C * E], h[H], score[V], p[V];
    for (int len = 0; len < 10; len++) {
        forward(ctx, x, h, score);
        softmax(score, p, temp);
        int k = pick(p);
        if (k == 0)
            break;
        putchar(letter(k));
        for (int c = 0; c + 1 < C; c++)
            ctx[c] = ctx[c + 1];
        ctx[C - 1] = k;
    }
    putchar('\n');
}

int main(void)
{
    fill(&emb[0][0], V * E);
    fill(&w1[0][0], H * C * E);
    fill(&w2[0][0], V * H);

    float before = pass(0.0f);
    for (int round = 0; round < 300; round++)
        pass(0.05f);
    printf("surprise fell below 0.6: %s\n", pass(0.0f) < 0.6f ? "yes" : "no");
    printf("started above 3.0: %s\n", before > 3.0f ? "yes" : "no");

    seed = 2024;
    for (int i = 0; i < 5; i++)
        invent(1.5f);
    return 0;
}
`,
      expected: String.raw`surprise fell below 0.6: yes
started above 3.0: yes
emma
lena
ellva
lena
lemla`,
      hints: [
        "In `softmax`, subtract the biggest score before `expf`. The shares stay the same and nothing overflows.",
        "`pick`: `float r = rnd(), sum = 0;` then `sum += p[k]; if (r < sum) return k;`. Return `V - 1` at the end.",
        "`d[k] = p[k] - (k == target ? 1.0f : 0.0f);`"
      ],
      solution: String.raw`#include <stdio.h>
#include <math.h>

#define V 27        /* the dot, then a to z */
#define C 3         /* letters of context   */
#define E 4         /* numbers per letter   */
#define H 16        /* helper neurons       */

static const char *text = ".anna.emma.ella.mia.lia.nina.lena.mila.";

static float emb[V][E], w1[H][C * E], b1[H], w2[V][H], b2[V];

static unsigned int seed = 7;
static float rnd(void)                  /* 0 up to (not including) 1 */
{
    seed ^= seed << 13;
    seed ^= seed >> 17;
    seed ^= seed << 5;
    return (float)(seed >> 8) / 16777216.0f;
}

static int code(char ch) { return ch == '.' ? 0 : ch - 'a' + 1; }
static char letter(int k) { return k == 0 ? '.' : (char)('a' + k - 1); }

static void fill(float *p, int n)       /* small random start */
{
    for (int i = 0; i < n; i++)
        p[i] = rnd() - 0.5f;
}

static void softmax(const float *score, float *p, float temp)
{
    float top = score[0], total = 0.0f;
    for (int k = 1; k < V; k++)
        if (score[k] > top)
            top = score[k];
    for (int k = 0; k < V; k++) {
        p[k] = expf((score[k] - top) / temp);
        total += p[k];
    }
    for (int k = 0; k < V; k++)
        p[k] /= total;
}

static int pick(const float *p)
{
    float r = rnd(), sum = 0.0f;
    for (int k = 0; k < V; k++) {
        sum += p[k];
        if (r < sum)
            return k;
    }
    return V - 1;
}

static void forward(const int *ctx, float *x, float *h, float *score)
{
    for (int c = 0; c < C; c++)
        for (int e = 0; e < E; e++)
            x[c * E + e] = emb[ctx[c]][e];
    for (int j = 0; j < H; j++) {
        float s = b1[j];
        for (int i = 0; i < C * E; i++)
            s += w1[j][i] * x[i];
        h[j] = tanhf(s);
    }
    for (int k = 0; k < V; k++) {
        float s = b2[k];
        for (int j = 0; j < H; j++)
            s += w2[k][j] * h[j];
        score[k] = s;
    }
}

/* one step on one example; returns how surprised the model was */
static float learn(const int *ctx, int target, float lr)
{
    float x[C * E], h[H], score[V], p[V], d[V];
    float dh[H] = {0}, dx[C * E] = {0};

    forward(ctx, x, h, score);
    softmax(score, p, 1.0f);
    for (int k = 0; k < V; k++)
        d[k] = p[k] - (k == target ? 1.0f : 0.0f);

    for (int k = 0; k < V; k++) {
        for (int j = 0; j < H; j++) {
            dh[j] += d[k] * w2[k][j];
            w2[k][j] -= lr * d[k] * h[j];
        }
        b2[k] -= lr * d[k];
    }
    for (int j = 0; j < H; j++) {
        float g = dh[j] * (1.0f - h[j] * h[j]);     /* slope of tanh */
        for (int i = 0; i < C * E; i++) {
            dx[i] += g * w1[j][i];
            w1[j][i] -= lr * g * x[i];
        }
        b1[j] -= lr * g;
    }
    for (int c = 0; c < C; c++)
        for (int e = 0; e < E; e++)
            emb[ctx[c]][e] -= lr * dx[c * E + e];

    return -logf(p[target]);
}

/* one pass over the text; lr = 0 only measures */
static float pass(float lr)
{
    int ctx[C] = {0}, n = 0;
    float total = 0.0f;
    for (int i = 1; text[i] != '\0'; i++) {
        int target = code(text[i]);
        total += learn(ctx, target, lr);
        n++;
        for (int c = 0; c + 1 < C; c++)
            ctx[c] = ctx[c + 1];
        ctx[C - 1] = target;
        if (target == 0)                    /* a new name starts clean */
            for (int c = 0; c < C; c++)
                ctx[c] = 0;
    }
    return total / n;
}

static void invent(float temp)
{
    int ctx[C] = {0};
    float x[C * E], h[H], score[V], p[V];
    for (int len = 0; len < 10; len++) {
        forward(ctx, x, h, score);
        softmax(score, p, temp);
        int k = pick(p);
        if (k == 0)
            break;
        putchar(letter(k));
        for (int c = 0; c + 1 < C; c++)
            ctx[c] = ctx[c + 1];
        ctx[C - 1] = k;
    }
    putchar('\n');
}

int main(void)
{
    fill(&emb[0][0], V * E);
    fill(&w1[0][0], H * C * E);
    fill(&w2[0][0], V * H);

    float before = pass(0.0f);
    for (int round = 0; round < 300; round++)
        pass(0.05f);
    printf("surprise fell below 0.6: %s\n", pass(0.0f) < 0.6f ? "yes" : "no");
    printf("started above 3.0: %s\n", before > 3.0f ? "yes" : "no");

    seed = 2024;
    for (int i = 0; i < 5; i++)
        invent(1.5f);
    return 0;
}
`,
      explain: "The model saw eight names and learned which letters tend to follow each other, so some outputs copy a name and some are new mixes. Bigger text models run the same loop: look at the context, score every next piece, sample one, repeat."
    }
  });
})();
