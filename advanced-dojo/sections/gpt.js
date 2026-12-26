(() => {
  const head = String.raw`#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>

#define SHOW 0          /* set to 1 to see the letters it writes */
#define BLOCK 8         /* how many letters it can look back */
#define DIM 16          /* numbers per letter */
#define HEADS 2
#define HS (DIM / HEADS)
#define STEPS 1500
#define MAXTEXT 100000
#define MAXTAPE 1000000

/* ---- part 1: the text and its alphabet ---- */
static char text[MAXTEXT] =
    "the cat sat on the mat. the dog sat on the log. "
    "the cat ran to the dog. the dog ran to the cat. ";
static int len, V;
static char itos[256];
static int stoi[256];

static void load(const char *path)
{
    if (path) {
        FILE *f = fopen(path, "rb");
        if (!f) { perror(path); exit(1); }
        size_t n = fread(text, 1, MAXTEXT - 1, f);
        text[n] = '\0';
        fclose(f);
    }
    len = (int)strlen(text);
    if (len <= BLOCK) { puts("the text is too short"); exit(1); }
    int seen[256] = {0};
    for (int i = 0; i < len; i++)
        seen[(unsigned char)text[i]] = 1;
    for (int c = 0; c < 256; c++)
        if (seen[c]) { stoi[c] = V; itos[V++] = (char)c; }
}

/* ---- part 2: dice with a fixed seed ---- */
static unsigned long long seed = 42;

static float uniform(void)          /* 0 up to, not including, 1 */
{
    seed = seed * 6364136223846793005ULL + 1442695040888963407ULL;
    return (float)(seed >> 40) / 16777216.0f;
}

/* ---- part 3: the tape ---- */
struct node { float val, grad; int a, b; char op; };
static struct node tape[MAXTAPE];
static int count, nparams;

static int push(float val, int a, int b, char op)
{
    if (count >= MAXTAPE) { puts("tape is full"); exit(1); }
    tape[count] = (struct node){ val, 0.0f, a, b, op };
    return count++;
}

static int leaf(float v)     { return push(v, -1, -1, 'v'); }
static int add(int a, int b) { return push(tape[a].val + tape[b].val, a, b, '+'); }
static int mul(int a, int b) { return push(tape[a].val * tape[b].val, a, b, '*'); }
static int expo(int a)       { return push(expf(tape[a].val), a, -1, 'e'); }
static int logn(int a)       { return push(logf(tape[a].val), a, -1, 'l'); }
static int relu(int a)       { return push(tape[a].val > 0 ? tape[a].val : 0, a, -1, 'r'); }

static void backward(int out)
{
    tape[out].grad = 1.0f;
    for (int i = out; i >= nparams; i--) {
        struct node n = tape[i];
        if (n.op == '+') {
            tape[n.a].grad += n.grad;
            tape[n.b].grad += n.grad;
        } else if (n.op == '*') {
            tape[n.a].grad += n.grad * tape[n.b].val;
            tape[n.b].grad += n.grad * tape[n.a].val;
        } else if (n.op == 'e') {
            tape[n.a].grad += n.grad * n.val;
        } else if (n.op == 'l') {
            tape[n.a].grad += n.grad / tape[n.a].val;
        } else if (n.op == 'r') {
            tape[n.a].grad += n.val > 0 ? n.grad : 0;
        }
    }
}

/* ---- part 4: the numbers it learns ---- */
/* They sit at the bottom of the tape and stay there. */
struct mat { int start, cols; };
static struct mat wte, wpe, wq, wk, wv, wo, up, down, head_out;

static struct mat matrix(int rows, int cols)
{
    struct mat m = { count, cols };
    for (int i = 0; i < rows * cols; i++)
        leaf((uniform() - 0.5f) * 0.2f);
    return m;
}

static void build(void)
{
    wte = matrix(V, DIM);           /* one row per letter */
    wpe = matrix(BLOCK, DIM);       /* one row per seat */
    wq = matrix(DIM, DIM);
    wk = matrix(DIM, DIM);
    wv = matrix(DIM, DIM);
    wo = matrix(DIM, DIM);
    up = matrix(4 * DIM, DIM);
    down = matrix(DIM, 4 * DIM);
    head_out = matrix(V, DIM);      /* one score per letter */
    nparams = count;
}

/* ---- part 5: small tools ---- */
static int dot(const int *a, const int *b, int n)
{
    int s = mul(a[0], b[0]);
    for (int i = 1; i < n; i++)
        s = add(s, mul(a[i], b[i]));
    return s;
}

static void linear(struct mat m, const int *x, int *y, int rows)
{
    for (int r = 0; r < rows; r++) {
        int s = mul(m.start + r * m.cols, x[0]);
        for (int c = 1; c < m.cols; c++)
            s = add(s, mul(m.start + r * m.cols + c, x[c]));
        y[r] = s;
    }
}

static void norm(const int *x, int *y)     /* same loudness for everyone */
{
    int mean = mul(dot(x, x, DIM), leaf(1.0f / DIM));
    int scale = expo(mul(leaf(-0.5f), logn(add(mean, leaf(1e-5f)))));
    for (int i = 0; i < DIM; i++)
        y[i] = mul(x[i], scale);
}

static void softmax(const int *x, int *p, int n)
{
    float top = tape[x[0]].val;
    for (int i = 1; i < n; i++)
        if (tape[x[i]].val > top)
            top = tape[x[i]].val;
    int shift = leaf(-top);
    int total = -1;
    for (int i = 0; i < n; i++) {
        p[i] = expo(add(x[i], shift));
        total = i == 0 ? p[0] : add(total, p[i]);
    }
    int inv = expo(mul(leaf(-1.0f), logn(total)));
    for (int i = 0; i < n; i++)
        p[i] = mul(p[i], inv);
}

/* ---- part 6: one letter goes through the model ---- */
static int keys[BLOCK][DIM], vals[BLOCK][DIM];

static void gpt(int token, int pos, int *scores)
{
    int x[DIM], h[DIM], q[DIM], mix[DIM], o[DIM], big[4 * DIM];

    for (int i = 0; i < DIM; i++)                       /* who + where */
        x[i] = add(wte.start + token * DIM + i, wpe.start + pos * DIM + i);

    norm(x, h);                                         /* talk */
    linear(wq, h, q, DIM);
    linear(wk, h, keys[pos], DIM);
    linear(wv, h, vals[pos], DIM);
    for (int n = 0; n < HEADS; n++) {
        int first = n * HS;
        int match[BLOCK], share[BLOCK];
        for (int j = 0; j <= pos; j++)                  /* only the past */
            match[j] = mul(dot(q + first, keys[j] + first, HS),
                           leaf(1.0f / sqrtf((float)HS)));
        softmax(match, share, pos + 1);
`;
  const mixTodo = String.raw`        /* TODO 1: mix[i] = sum over j (0 to pos) of share[j] times vals[j][i],
           built with add and mul, for i from first to first + HS - 1 */
        for (int i = first; i < first + HS; i++)
            mix[i] = vals[pos][i];
        (void)share;
`;
  const mixDone = String.raw`        for (int i = first; i < first + HS; i++) {
            int s = mul(share[0], vals[0][i]);
            for (int j = 1; j <= pos; j++)
                s = add(s, mul(share[j], vals[j][i]));
            mix[i] = s;
        }
`;
  const mid1 = String.raw`    }
    linear(wo, mix, o, DIM);
    for (int i = 0; i < DIM; i++)
        x[i] = add(x[i], o[i]);                         /* keep + add */

    norm(x, h);                                         /* think */
    linear(up, h, big, 4 * DIM);
    for (int i = 0; i < 4 * DIM; i++)
        big[i] = relu(big[i]);
    linear(down, big, o, DIM);
    for (int i = 0; i < DIM; i++)
        x[i] = add(x[i], o[i]);                         /* keep + add */

    norm(x, h);
    linear(head_out, h, scores, V);
}

/* ---- part 7: how surprised was it? ---- */
static int surprise(const int *scores, int truth)
{
`;
  const lossTodo = String.raw`    /* TODO 2: softmax the V scores into p, then return minus the log
       of p[truth] */
    (void)scores; (void)truth;
    return leaf(0.0f);
`;
  const lossDone = String.raw`    int p[256];
    softmax(scores, p, V);
    return mul(leaf(-1.0f), logn(p[truth]));
`;
  const mid2 = String.raw`}

/* ---- part 8: the nudge (Adam) ---- */
static float *m1, *m2;

static void adam(int step, float rate)
{
    float fix1 = 1.0f - powf(0.9f, (float)step);
    float fix2 = 1.0f - powf(0.99f, (float)step);
    for (int i = 0; i < nparams; i++) {
        float g = tape[i].grad;
        m1[i] = 0.9f * m1[i] + 0.1f * g;
        m2[i] = 0.99f * m2[i] + 0.01f * g * g;
`;
  const adamTodo = String.raw`        /* TODO 3: move tape[i].val downhill by
           rate * (m1[i] / fix1) / (sqrtf(m2[i] / fix2) + 1e-8f) */
        (void)rate; (void)fix1; (void)fix2;
`;
  const adamDone = String.raw`        tape[i].val -= rate * (m1[i] / fix1) / (sqrtf(m2[i] / fix2) + 1e-8f);
`;
  const tail = String.raw`    }
}

/* ---- part 9: training ---- */
static float train_step(int step)
{
    int start = (int)(uniform() * (float)(len - BLOCK));
    count = nparams;                        /* fresh tape */
    for (int i = 0; i < nparams; i++)
        tape[i].grad = 0.0f;

    int total = -1;
    for (int pos = 0; pos < BLOCK; pos++) {
        int scores[256];
        gpt(stoi[(unsigned char)text[start + pos]], pos, scores);
        int one = surprise(scores, stoi[(unsigned char)text[start + pos + 1]]);
        total = pos == 0 ? one : add(total, one);
    }
    int loss = mul(total, leaf(1.0f / BLOCK));
    backward(loss);
    adam(step, 0.01f * (1.0f - (float)(step - 1) / STEPS));
    return tape[loss].val;
}

/* ---- part 10: writing ---- */
static void write_text(char *out, int n)
{
    int ctx[BLOCK], used = 1;
    ctx[0] = stoi[(unsigned char)text[0]];
    out[0] = text[0];
    for (int made = 1; made < n; made++) {
        int scores[256], p[256];
        count = nparams;
        for (int pos = 0; pos < used; pos++)
            gpt(ctx[pos], pos, scores);
        for (int i = 0; i < V; i++)         /* cooler = fewer wild picks */
            scores[i] = mul(scores[i], leaf(2.0f));
        softmax(scores, p, V);
        float dart = uniform();
        int next = 0;
        while (next < V - 1 && dart >= tape[p[next]].val)
            dart -= tape[p[next++]].val;
        out[made] = itos[next];
        if (used == BLOCK) {
            memmove(ctx, ctx + 1, (BLOCK - 1) * sizeof ctx[0]);
            used--;
        }
        ctx[used++] = next;
    }
    out[n] = '\0';
}

static int count_word(const char *s, const char *word)
{
    int n = 0;
    for (const char *at = strstr(s, word); at; at = strstr(at + 1, word))
        n++;
    return n;
}

int main(int argc, char **argv)
{
    load(argc > 1 ? argv[1] : NULL);
    build();
    m1 = calloc((size_t)nparams, sizeof *m1);
    m2 = calloc((size_t)nparams, sizeof *m2);
    if (!m1 || !m2) return 1;

    char out[201];
    write_text(out, 200);
    int before = count_word(out, "the ");
    if (SHOW || argc > 1) printf("before: %s\n", out);

    float first = 0, last = 0;
    for (int step = 1; step <= STEPS; step++) {
        float loss = train_step(step);
        if (step <= 20) first += loss / 20;
        if (step > STEPS - 100) last += loss / 100;
        if ((SHOW || argc > 1) && step % 300 == 0)
            printf("step %d  loss %.3f\n", step, loss);
    }
    write_text(out, 200);
    if (SHOW || argc > 1) printf("after: %s\n", out);

    printf("letters in the alphabet: %d\n", V);
    printf("numbers to learn: %d\n", nparams);
    printf("loss started above 2: %s\n", first > 2.0f ? "yes" : "no");
    printf("loss ended below 0.5: %s\n", last > 0 && last < 0.5f ? "yes" : "no");
    if (argc == 1) {
        int after = count_word(out, "the ");
        printf("writes \"the \" more often than before: %s\n", after > before + 3 ? "yes" : "no");
    }
    if (SHOW || argc > 1)
        printf("average loss: %.2f at the start, %.2f at the end\n", first, last);
    free(m1);
    free(m2);
    return 0;
}
`;

  const starter = head + mixTodo + mid1 + lossTodo + mid2 + adamTodo + tail;
  const solution = head + mixDone + mid1 + lossDone + mid2 + adamDone + tail;

  Dojo.section({
    id: "gpt", order: 10, track: "ai",
    title: "Your own GPT",
    blurb: "Put every level together: a tiny GPT in plain C. It reads a short text, learns which letter tends to come next, then writes letters of its own. Then you feed it your own file.",
    quiz: [
      { kind: "concept",
        q: "This GPT works with characters. What is it trained to do?",
        opts: ["Look words up in a dictionary", "Sort the letters of the text", "Guess the next letter from the letters before it", "Count how long the text is"],
        a: 2,
        why: "Every place in the text is a small exam: here are the letters so far, what comes next?" },
      { kind: "predict",
        q: "What does this print?",
        code: String.raw`#include <stdio.h>
int main(void) {
    const char *text = "banana";
    int seen[256] = {0}, V = 0;
    for (int i = 0; text[i]; i++)
        if (!seen[(unsigned char)text[i]]++)
            V++;
    printf("%d\n", V);
}`,
        opts: ["`3`", "`6`", "`2`", "`256`"],
        a: 0,
        why: "The alphabet of `banana` is `b`, `a`, `n`. Each is counted once, the first time it is seen." },
      { kind: "concept",
        q: "The model gives the true next letter a chance of 1.0. What is the loss `-log(chance)` for that letter?",
        opts: ["1", "A very big number", "-1", "0"],
        a: 3,
        why: "`log(1)` is 0. No surprise at all. The smaller the chance it gave the truth, the bigger the loss." },
      { kind: "read",
        q: "While the model reads position `pos`, which keys can it look at?",
        code: String.raw`for (int j = 0; j <= pos; j++)
    match[j] = mul(dot(q, keys[j], HS), shrink);`,
        opts: ["Every position in the text", "Only itself and earlier positions", "Only later positions", "Only position 0"],
        a: 1,
        why: "`j` stops at `pos`. A model that could peek at the next letter would cheat in training and be lost when writing." },
      { kind: "bug",
        q: "Training gets stranger with every step. What is missing?",
        code: String.raw`count = nparams;          /* fresh tape */
int loss = forward();
backward(loss);
adam(step, 0.01f);`,
        opts: ["`count` must start at 0", "`backward` must run before `forward`", "The `grad` of each learned number must be set to 0 first", "Adam needs the step to be 1"],
        a: 2,
        why: "Learned numbers stay on the tape between steps, and `backward` adds with `+=`. Without clearing, old blame piles up." },
      { kind: "concept",
        q: "When writing, why pick the next letter with a random dart and not always the most likely one?",
        opts: ["Always taking the top letter tends to repeat the same loop", "A random pick is how the model learns", "It saves memory", "The top letter is always wrong"],
        a: 0,
        why: "Throwing a dart at the chances gives likely letters often and unlikely ones sometimes, so the text can vary. No learning happens while writing." },
      { kind: "concept",
        q: "You train on your own tiny file and the loss gets close to 0. What has most likely happened?",
        opts: ["The model now understands the language", "The program has a memory leak", "The file was not read", "It has learned the small text nearly by heart"],
        a: 3,
        why: "A few thousand numbers can memorise a few lines. It will write your text back to you, and it knows nothing outside it." }
    ],
    lesson: [
      { p: "This is the summit. You will build a **GPT**: a program that reads text and learns to write more of it, one letter at a time. Everything comes from levels you have done. We build it in ten small parts. Guess each little program before you run it." },

      { h: "Part 1. The alphabet" },
      { p: "Computers like numbers. So give every different letter in your text a number. Like seats in a class list." },
      { code: String.raw`#include <stdio.h>
int main(void) {
    const char *text = "the cat";
    int seen[256] = {0}, id[256] = {0}, V = 0;
    for (int i = 0; text[i]; i++)
        seen[(unsigned char)text[i]] = 1;
    for (int c = 0; c < 256; c++)
        if (seen[c]) id[c] = V++;
    printf("V = %d\n", V);
    for (int i = 0; text[i]; i++)
        printf("%d ", id[(unsigned char)text[i]]);
    printf("\n");
}`,
        caption: "Guess V first. The letter t appears twice." },
      { note: "**Your turn:** change the text to your name. How big is your alphabet?" },
      { p: "The list of different letters is the **vocabulary**, and each number is a **token**. Big models use pieces of words as tokens." },

      { h: "Part 2. The game: what comes next?" },
      { p: "Cover a line of a book with your hand. Slide it right, one letter at a time, and guess each hidden letter. One line gives you many guesses." },
      { code: String.raw`#include <stdio.h>
int main(void) {
    const char *text = "hello";
    for (int pos = 0; pos < 4; pos++)
        printf("seen \"%.*s\" -> next '%c'\n", pos + 1, text, text[pos + 1]);
}`,
        caption: "Five letters make four exams." },
      { note: "**Your turn:** use a longer word. How many exams does a word of 10 letters give?" },
      { p: "The most letters the model may look back on is the **context**, or **block size**. Here it is called `BLOCK`." },

      { h: "Part 3. Numbers it learns" },
      { p: "Each letter gets a row of 16 numbers, and each seat gets a row too. You add them: who plus where. At first they are random dice rolls. Training turns them into something useful." },
      { p: "We make the dice ourselves with a fixed starting number, so every run is the same. In the code this is `uniform`, and `matrix` puts the rolls on the tape." },
      { note: "The rows for letters are **token embeddings**. The rows for seats are **position embeddings**." },

      { h: "Part 4. The receipt grows three new lines" },
      { p: "Your tape from level 4 knew plus and times. A GPT needs three more: `exp`, `log` and `relu`. Each needs one new rule for passing blame back." },
      { table: [
        ["Line", "Blame handed to the parent"],
        ["`c = a + b`", "the blame, to both"],
        ["`c = a * b`", "blame times the other one"],
        ["`c = exp(a)`", "blame times `c`"],
        ["`c = log(a)`", "blame divided by `a`"],
        ["`c = relu(a)`", "the blame if `c` is above 0, else none"]
      ] },
      { code: String.raw`#include <stdio.h>
#include <math.h>
int main(void) {
    float a = 2.0f, step = 0.001f;
    printf("exp: nudge %.2f  rule %.2f\n",
           (expf(a + step) - expf(a)) / step, expf(a));
    printf("log: nudge %.2f  rule %.2f\n",
           (logf(a + step) - logf(a)) / step, 1 / a);
}`,
        caption: "Never trust a rule you have not checked. Nudge the input and watch the output." },
      { note: "**Your turn:** change `a` to 5. Do nudge and rule still agree?" },
      { p: "With these five you can build everything else. Dividing by `s` is `exp(-log(s))`. One over a square root is `exp(-0.5 * log(s))`." },
      { p: "One more trick. The learned numbers are written **at the bottom of the tape and stay there**. A fresh step just cuts the tape back to them: `count = nparams;`." },

      { h: "Part 5. Small tools" },
      { p: "Three helpers do the heavy work. `dot` multiplies two lists and adds. `linear` does one dot product for each row of a matrix. `norm` turns a word to the same loudness as every other word. It is the **RMS norm** from level 9." },

      { h: "Part 6. One letter goes through the block" },
      { p: "This is level 9 in code: norm, talk, add, norm, think, add. The letters come in **one at a time**. Each leaves a **key** and a **value** on the shelf. A new letter can only look at the shelf, so it cannot peek at the future." },
      { code: String.raw`#include <stdio.h>
int main(void) {
    const char *word = "cat";
    char shelf[4] = "";
    for (int pos = 0; pos < 3; pos++) {
        shelf[pos] = word[pos];          /* put my card on the shelf */
        printf("'%c' can look at: %s\n", word[pos], shelf);
    }
}`,
        caption: "The first letter sees only itself. The last one sees everybody." },
      { note: "**Your turn:** change the word to `cart` and fix the two sizes." },
      { p: "Hiding the future like this is called **causal attention**." },
      { p: "At the end, one more `linear` makes **one score for every letter** in the alphabet. The scores are called **logits**." },

      { h: "Part 7. How surprised were you?" },
      { p: "You say: 90 percent it will rain. It rains. You are not surprised. You say 1 percent, and it rains. Very surprised. The model should be surprised as little as possible by the real next letter." },
      { code: String.raw`#include <stdio.h>
#include <math.h>
int main(void) {
    float score[3] = { 2.0f, 1.0f, 0.0f };
    float total = 0;
    for (int i = 0; i < 3; i++)
        total += expf(score[i]);
    for (int i = 0; i < 3; i++) {
        float p = expf(score[i]) / total;
        printf("chance %.2f  surprise %.2f\n", p, -logf(p));
    }
}`,
        caption: "Scores become chances that add to 1. Small chance, big surprise." },
      { note: "**Your turn:** make all three scores equal. What is the surprise now?" },
      { p: "Turning scores into chances is **softmax**. The average surprise is the **loss**. With 15 letters and no idea at all, it is about `log(15)`, which is 2.7." },

      { h: "Part 8. A smarter nudge" },
      { p: "Rolling a ball downhill, you do not stop and turn at every pebble. You keep some speed, and you take careful steps where the ground is wild." },
      { code: String.raw`#include <stdio.h>
#include <math.h>
int main(void) {
    float w = 0, m1 = 0, m2 = 0;
    for (int step = 1; step <= 200; step++) {
        float g = 2 * (w - 3);                     /* slope */
        m1 = 0.9f * m1 + 0.1f * g;                 /* usual direction */
        m2 = 0.99f * m2 + 0.01f * g * g;           /* usual size */
        float a = m1 / (1 - powf(0.9f, (float)step));
        float b = m2 / (1 - powf(0.99f, (float)step));
        w -= 0.1f * a / (sqrtf(b) + 1e-8f);
        if (step % 50 == 0)
            printf("step %d  w = %.2f\n", step, w);
    }
}`,
        caption: "The goal is w = 3." },
      { note: "**Your turn:** change the goal to -5. Then make the step 1.0 and watch what happens." },
      { p: "This nudge is called **Adam**. `m1` remembers direction, `m2` remembers size. The two divisions fix the slow start." },

      { h: "Part 9. Training" },
      { p: "One step is: cut the tape back, clear the old blame, pick a random spot in the text, guess `BLOCK` letters, average the surprise, go backward, nudge. Then again, 1500 times." },
      { diagram: String.raw`  text:  t h e _ c a t _ s a t
                 [-------------]      a random window of BLOCK letters
  in   :          e _ c a t _ s a
  want :          _ c a t _ s a t     the same, moved one to the right` },

      { h: "Part 10. Writing" },
      { p: "Now spin a wheel. Each letter gets a slice as big as its chance. Where the arrow stops, that letter is written. Then it becomes part of what the model has seen, and you spin again." },
      { code: String.raw`#include <stdio.h>
int main(void) {
    const char letter[3] = { 'a', 'b', 'c' };
    const float p[3] = { 0.6f, 0.3f, 0.1f };
    float darts[4] = { 0.10f, 0.70f, 0.95f, 0.50f };
    for (int t = 0; t < 4; t++) {
        float dart = darts[t];
        int i = 0;
        while (i < 2 && dart >= p[i])
            dart -= p[i++];
        printf("dart %.2f -> %c\n", darts[t], letter[i]);
    }
}`,
        caption: "Guess the four letters first." },
      { note: "**Your turn:** change the chances to 0.1, 0.1, 0.8. Which letter wins now?" },
      { p: "This is **sampling**. The program doubles the scores before softmax, which makes likely letters even likelier. People call that a low **temperature**." },

      { h: "See it write" },
      { p: "In the task, change `#define SHOW 0` to `1`. You will see the letters before and after training. Before, it is alphabet soup. After training on the built-in cat and dog sentences, one run here began: `the dog ran to the dog sat on the mat.`" },

      { h: "Train it on your own text" },
      { list: [
        "Save your finished program as `gpt.c`.",
        "Put plain English text in a file beside it, for example `mine.txt`. A few lines are enough to start. Only the first 99999 bytes are read.",
        "Build it: `gcc -std=c11 -O2 gpt.c -o gpt -lm`",
        "Run it: `./gpt mine.txt`. It prints samples and the loss as it goes."
      ] },
      { p: "Then turn the knobs at the top of the file. These results are from real runs on a five-line test text:" },
      { table: [
        ["Setting", "Average loss at the end", "What it wrote"],
        ["`STEPS 1500` (as given)", "1.1", "word-like scraps"],
        ["`STEPS 4000`", "0.5", "whole phrases from the text"],
        ["`BLOCK 16`, `DIM 32`, `STEPS 3000`", "0.2", "the lines nearly by heart"]
      ] },
      { p: "The last row took a few seconds. More text needs more steps and a bigger model, and that gets slow. Making it fast is the next level." },
      { note: "**Your turn:** set `BLOCK` to 1. Now the model sees only one letter back. On the built-in text it gets stuck writing `the the the`." },
      { note: "What you built has the same main parts as large language models: tokens, embeddings, attention, feed-forward layers, a loss and gradient steps. They are far bigger, work on whole tables of numbers at once, and are trained on far more text.", kind: "eye" }
    ],
    task: {
      title: "Bring your GPT to life",
      goal: "The whole GPT is written except three small pieces: the attention mix, the surprise and the nudge. Fill them in and watch it learn.",
      steps: [
        "TODO 1: mix the values of the past, using the shares.",
        "TODO 2: turn scores into chances and return `-log` of the true one.",
        "TODO 3: the Adam nudge. Then set `SHOW` to 1 to read what it writes, and back to 0 to check."
      ],
      starter: starter,
      expected: String.raw`letters in the alphabet: 15
numbers to learn: 3680
loss started above 2: yes
loss ended below 0.5: yes
writes "the " more often than before: yes`,
      hints: [
        "TODO 1 is a dot product on the tape: start with `int s = mul(share[0], vals[0][i]);` then loop `j` from 1 to `pos` with `s = add(s, mul(share[j], vals[j][i]));` and store `mix[i] = s;`.",
        "TODO 2: `int p[256]; softmax(scores, p, V);` then return `mul(leaf(-1.0f), logn(p[truth]))`.",
        "TODO 3: `tape[i].val -= rate * (m1[i] / fix1) / (sqrtf(m2[i] / fix2) + 1e-8f);`"
      ],
      solution: solution,
      explain: "You have a working GPT in one C file, with no libraries beyond the maths one. Nobody told it what a word is. It only tried to be less surprised by the next letter."
    }
  });
})();
