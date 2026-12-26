(() => {
  const head = String.raw`#include <stdio.h>
#include <math.h>

#define T 3          /* words */
#define D 4          /* numbers per word */
#define H 2          /* heads */
#define HS (D / H)   /* numbers per head */

static float relu(float v) { return v > 0 ? v : 0; }

/* shift to average 0, then squeeze to spread 1 */
static void layer_norm(const float *x, float *y)
{
`;
  const mid1 = String.raw`
}

/* word t looks at words 0..t, one head at a time */
static void attention(float h[T][D], int t, float *out)
{
    for (int n = 0; n < H; n++) {
        int first = n * HS;
        float share[T] = {0}, total = 0;
        for (int j = 0; j <= t; j++) {
            float match = 0;
            for (int i = first; i < first + HS; i++)
                match += h[t][i] * h[j][i];
            share[j] = expf(match);
            total += share[j];
        }
`;
  const mid2 = String.raw`
    }
}

/* each word thinks on its own: D numbers, up to 2*D, back to D */
static void feed_forward(const float *x, float *out)
{
    float big[2 * D];
    for (int i = 0; i < D; i++) {
        big[2 * i] = relu(x[i]);
        big[2 * i + 1] = relu(-x[i]);
    }
    for (int i = 0; i < D; i++)
        out[i] = 0.5f * big[2 * i] - 0.25f * big[2 * i + 1];
}

static void block(float x[T][D])
{
    float h[T][D], add[D];

    for (int t = 0; t < T; t++)
        layer_norm(x[t], h[t]);
    for (int t = 0; t < T; t++) {
        attention(h, t, add);
`;
  const tail = String.raw`
    }
    for (int t = 0; t < T; t++) {
        float n[D];
        layer_norm(x[t], n);
        feed_forward(n, add);
        for (int i = 0; i < D; i++)
            x[t][i] += add[i];
    }
}

int main(void)
{
    const float word[T][D] = { {2, 0, 1, 1}, {0, 2, 1, 3}, {1, 1, 4, 0} };
    const float seat[T][D] = { {0, 0, 0, 0}, {1, 0, 0, 0}, {0, 1, 0, 0} };
    float x[T][D];

    for (int t = 0; t < T; t++)
        for (int i = 0; i < D; i++)
            x[t][i] = word[t][i] + seat[t][i];      /* who + where */

    for (int layer = 1; layer <= 2; layer++) {
        block(x);
        printf("after block %d\n", layer);
        for (int t = 0; t < T; t++)
            printf("  word %d: %6.2f %6.2f %6.2f %6.2f\n",
                   t, x[t][0], x[t][1], x[t][2], x[t][3]);
    }
    return 0;
}
`;

  const normTodo = String.raw`    /* TODO 1: mean, then spread, then (x - mean) / spread */
    for (int i = 0; i < D; i++)
        y[i] = x[i];`;
  const normDone = String.raw`    float mean = 0, var = 0;
    for (int i = 0; i < D; i++)
        mean += x[i] / D;
    for (int i = 0; i < D; i++)
        var += (x[i] - mean) * (x[i] - mean) / D;
    float scale = 1.0f / sqrtf(var + 1e-5f);
    for (int i = 0; i < D; i++)
        y[i] = (x[i] - mean) * scale;`;
  const mixTodo = String.raw`        /* TODO 2: out[i] = sum over j of (share[j] / total) * h[j][i],
           only for this head's numbers: first .. first + HS - 1 */
        for (int i = first; i < first + HS; i++)
            out[i] = 0;
        (void)total;`;
  const mixDone = String.raw`        for (int i = first; i < first + HS; i++) {
            out[i] = 0;
            for (int j = 0; j <= t; j++)
                out[i] += share[j] / total * h[j][i];
        }`;
  const addTodo = String.raw`        /* TODO 3: residual. Add to x[t], do not replace it */
        (void)add;`;
  const addDone = String.raw`        for (int i = 0; i < D; i++)
            x[t][i] += add[i];                      /* keep + add */`;

  const starter = head + normTodo + mid1 + mixTodo + mid2 + addTodo + tail;
  const solution = head + normDone + mid1 + mixDone + mid2 + addDone + tail;

  Dojo.section({
    id: "transformer", order: 9, track: "ai",
    title: "The transformer block",
    blurb: "Take attention, add more heads, a thinking step, two safety habits and seat numbers. That is one block. Stack blocks and you have the body of a language model.",
    quiz: [
      { kind: "concept",
        q: "Why use **two** attention heads and not one?",
        opts: ["So the program runs twice as fast", "Each head can look for a different thing", "One head cannot use `softmax`", "The second head checks the first for bugs"],
        a: 1,
        why: "One head gives one set of shares. Two heads can give two different sets, so a word can watch its neighbour with one and the subject with the other." },
      { kind: "predict",
        q: "What does this print?",
        code: String.raw`#include <stdio.h>
int main(void) {
    float x = 8;
    for (int i = 0; i < 3; i++)
        x = x + 0.5f * x;
    printf("%.0f\n", x);
}`,
        opts: ["`1`", "`8`", "`20`", "`27`"],
        a: 3,
        why: "Each round **adds** half of `x` to `x`: 8, 12, 18, 27. Adding keeps the old value and changes it a bit." },
      { kind: "concept",
        q: "What is the feed-forward layer for?",
        opts: ["Each word thinks on its own about what it gathered", "Words swap seats", "It hides future words", "It turns letters into numbers"],
        a: 0,
        why: "Attention is the talking step. Feed-forward is the thinking step, and it treats every word separately with the same weights." },
      { kind: "concept",
        q: "Without position numbers, what can plain attention **not** tell apart?",
        opts: ["A big number from a small one", "Two different words", "`dog bites man` from `man bites dog`, for the word `bites`", "Training from testing"],
        a: 2,
        why: "`bites` sees the same set of words both times. Adding a seat number to each word makes the two sentences look different." },
      { kind: "predict",
        q: "What does this print?",
        code: String.raw`#include <stdio.h>
int main(void) {
    float a = 10, b = 30;
    float mean = (a + b) / 2;
    a -= mean;
    b -= mean;
    printf("%.0f %.0f\n", a, b);
}`,
        opts: ["`10 30`", "`-10 10`", "`0 20`", "`5 15`"],
        a: 1,
        why: "The mean is 20. Taking it away centres the list on 0. Layer norm does this, then divides by the spread." },
      { kind: "bug",
        q: "This block trains badly when you stack 20 of them. Why?",
        code: String.raw`for (int i = 0; i < D; i++)
    x[i] = attention_out[i];
for (int i = 0; i < D; i++)
    x[i] = thinking_out[i];`,
        opts: ["It needs `double`", "The loops must run backwards", "It replaces `x` each time; it should add with `+=`", "`D` must be 1"],
        a: 2,
        why: "A residual connection keeps the old value and adds the change. Then the signal, and the blame, can travel straight through many layers." },
      { kind: "read",
        q: "A word has 16 numbers and the block has 4 heads. How many numbers does each head work on?",
        opts: ["4", "16", "64", "12"],
        a: 0,
        why: "The word is cut into equal pieces: `16 / 4 = 4`. The four answers are glued back into 16." }
    ],
    lesson: [
      { note: "The programs in this level use the maths library. Add `-lm` at the end: `gcc try.c -o try -lm && ./try`." },
      { p: "In the last level one word looked back at the others and mixed in what it found. That was **one attention head**. A real model wraps that head in a few more ideas. Each idea is small. Guess every program before you run it." },

      { h: "1. Two pairs of eyes" },
      { p: "You lose your dog. One friend looks for **brown** things. Another looks for things that **move**. Together they find the dog faster than one friend looking for everything at once." },
      { code: String.raw`#include <stdio.h>
int main(void) {
    const char *word[3] = { "ball", "red", "it" };
    float colour[3] = { 0, 9, 1 };      /* how much a colour word */
    float thing[3]  = { 9, 0, 1 };      /* how much a thing word  */
    int a = 0, b = 0;
    for (int j = 1; j < 3; j++) {
        if (colour[j] > colour[a]) a = j;
        if (thing[j]  > thing[b])  b = j;
    }
    printf("head A picks %s, head B picks %s\n", word[a], word[b]);
}`,
        caption: "Two heads, same words, different questions." },
      { note: "**Your turn:** give `it` a colour score of 20. Which head changes its mind?" },
      { p: "In a real block each head gets its own slice of the word's numbers. With 16 numbers and 4 heads, each head works on 4. Their answers are glued side by side. This is **multi-head attention**." },

      { h: "2. Quiet thinking time" },
      { p: "In class you first **talk** in a group, then you sit **alone** and think about what you heard. Attention is the talking. Now each word needs to think." },
      { code: String.raw`#include <stdio.h>
static float relu(float v) { return v > 0 ? v : 0; }
int main(void) {
    float word[3] = { -4, 0, 5 };
    for (int t = 0; t < 3; t++) {
        float up = relu(word[t]);       /* is it positive?      */
        float down = relu(-word[t]);    /* is it negative?      */
        float out = up + down;          /* put the two together */
        printf("%.0f -> %.0f\n", word[t], out);
    }
}`,
        caption: "Stretch into more numbers, bend with ReLU, shrink back. Each word alone." },
      { note: "**Your turn:** make `out` be `up - down`. What does the little machine do now?" },
      { p: "This is the **feed-forward layer**: a small network from level 2, run on each word separately with the same weights. It usually goes up to four times as many numbers in the middle, then back down." },

      { h: "3. Keep your notes, add to them" },
      { p: "When you improve a drawing you do not throw it away and start again. You keep it and add a few lines." },
      { code: String.raw`#include <stdio.h>
int main(void) {
    float replaced = 1.0f, added = 1.0f;
    for (int layer = 0; layer < 10; layer++) {
        replaced = 0.1f * replaced;             /* throw old away */
        added = added + 0.1f * added;           /* keep and add   */
    }
    printf("replaced %.8f  added %.2f\n", replaced, added);
}`,
        caption: "After ten layers, one signal has vanished and the other is still there." },
      { note: "**Your turn:** use 20 layers instead of 10. Which number would you rather learn from?" },
      { p: "Writing `x = x + f(x)` is a **residual connection**. On the way back, plus passes blame on unchanged, so even the first layer hears it clearly." },

      { h: "4. Same loudness for everyone" },
      { p: "One friend whispers and one shouts. Before you compare what they say, you turn both to the same volume." },
      { code: String.raw`#include <stdio.h>
#include <math.h>
static void show(float a, float b, float c) {
    float mean = (a + b + c) / 3;
    float var = ((a - mean) * (a - mean) + (b - mean) * (b - mean)
               + (c - mean) * (c - mean)) / 3;
    float s = sqrtf(var + 1e-5f);
    printf("%.2f %.2f %.2f\n", (a - mean) / s, (b - mean) / s, (c - mean) / s);
}
int main(void) {
    show(1, 2, 3);
    show(1000, 2000, 3000);
}`,
        caption: "Very different sizes, the same shape. So they print the same line." },
      { note: "**Your turn:** try `show(7, 7, 7);`. What happens, and why is the tiny `1e-5f` there?" },
      { p: "This is **layer normalisation**: take away the average, then divide by the spread, for one word at a time. Some models skip the average and only fix the size. That shorter form is called **RMS norm**, and you will use it in the next level." },

      { h: "5. Seat numbers" },
      { p: "Put the words of a sentence in a bag and shake it. `dog bites man` and `man bites dog` become the same bag. Attention sees a bag, unless every word wears its seat number." },
      { code: String.raw`#include <stdio.h>
int main(void) {
    int dog = 10, bites = 20, man = 30;
    int seat[3] = { 100, 200, 300 };
    printf("no seats:   %d %d\n", dog, man);
    printf("first word: %d or %d\n", dog + seat[0], man + seat[0]);
    printf("dog first:  %d %d %d\n", dog + seat[0], bites + seat[1], man + seat[2]);
    printf("man first:  %d %d %d\n", man + seat[0], bites + seat[1], dog + seat[2]);
}`,
        caption: "With seats added, the two sentences are different lists of numbers." },
      { note: "**Your turn:** set every seat to 0. Do the sentences still look different as bags?" },
      { p: "Each seat has its own list of numbers, added to the word's numbers. These are **position embeddings**. The model learns them like any other weights." },

      { h: "6. Build the tower" },
      { p: "Put the pieces in order. Norm, talk, add. Norm, think, add. That is one **block**. The output has the same shape as the input, so you can feed it straight into another block." },
      { diagram: String.raw`  word numbers + seat numbers
            |
            |---------------.
         norm -> attention  |
            + <-------------'    keep + add
            |---------------.
         norm -> thinking   |
            + <-------------'    keep + add
            |
      next block, same shape` },
      { code: String.raw`#include <stdio.h>
static float block(float x) {
    x = x + 0.5f * x;          /* stands in for talking  */
    x = x + 1.0f;              /* stands in for thinking */
    return x;
}
int main(void) {
    float x = 2.0f;
    for (int layer = 1; layer <= 3; layer++) {
        x = block(x);
        printf("after block %d: %.2f\n", layer, x);
    }
}`,
        caption: "Stacking is just a for loop." },
      { note: "**Your turn:** stack 6 blocks. In a real model every block has its **own** weights." },
      { table: [
        ["Everyday picture", "Grown-up name"],
        ["Several friends looking for different things", "multi-head attention"],
        ["Quiet thinking time", "feed-forward layer"],
        ["Keep your notes and add to them", "residual connection"],
        ["Same loudness for everyone", "layer normalisation"],
        ["Seat numbers", "position embeddings"],
        ["Doing it again on top", "stacking blocks"]
      ] },
      { note: "A model made of these blocks is called a **transformer**. In the next level you train one.", kind: "eye" }
    ],
    task: {
      title: "Build a whole block",
      goal: "You will write layer norm, finish two-head attention and join everything with residual connections. Then you run two blocks on three words.",
      steps: [
        "Finish `layer_norm`: take away the mean, divide by the spread.",
        "Finish `attention`: each head mixes the past words using its shares.",
        "In `block`, add the attention result to `x[t]`."
      ],
      starter: starter,
      expected: String.raw`after block 1
  word 0:   4.12  -1.77   1.00   1.00
  word 1:   0.04   2.31  -0.10   5.21
  word 2:   0.39   2.12   6.25  -1.45
after block 2
  word 0:   6.30  -3.48   0.95   0.95
  word 1:  -0.79   2.45  -1.21   7.49
  word 2:  -0.15   2.12   8.54  -2.86`,
      hints: [
        "`var` is the average of `(x[i] - mean) * (x[i] - mean)`. Divide by `sqrtf(var + 1e-5f)`.",
        "Inside the head: `out[i] = 0;` then for `j` from 0 to `t`: `out[i] += share[j] / total * h[j][i];`.",
        "The residual line is `x[t][i] += add[i];` for every `i`."
      ],
      solution: solution,
      explain: "Look at `block`: norm, talk, add, then norm, think, add. The shape never changes, so `main` can call it as many times as it likes. Real models learn the weights inside; here they are fixed so you can watch the wiring."
    }
  });
})();
