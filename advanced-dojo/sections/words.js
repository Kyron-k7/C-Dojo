Dojo.section({
  id: "words", order: 6, track: "ai",
  title: "Words as numbers",
  blurb: "A network can only multiply and add. Give every character a number, then give every number a row of values that the network learns for itself.",
  quiz: [
    { kind: "predict",
      q: "Characters are stored as numbers. What prints?",
      code: String.raw`#include <stdio.h>
int main(void) {
    char c = 'a';
    printf("%d %c\n", c + 1, c + 1);
}`,
      opts: ["`a1 b`", "`98 b`", "`97 a`", "`98 98`"],
      a: 1,
      why: "In ASCII `'a'` is 97. Adding 1 gives 98. `%d` shows the number and `%c` shows the letter with that number." },
    { kind: "concept",
      q: "The vocabulary is `a b n`, with ids 0, 1, 2. How is `banana` written as ids?",
      opts: ["`0 1 2 1 2 1`", "`1 2 3 2 3 2`", "`98 97 110 97 110 97`", "`1 0 2 0 2 0`"],
      a: 3,
      why: "Look each letter up: `b` is 1, `a` is 0, `n` is 2." },
    { kind: "concept",
      q: "Why not feed the id itself into the network as a size?",
      opts: ["It would treat id 20 as ten times as much as id 2, which means nothing", "Ids do not fit in a `float`", "The network only reads negative numbers", "Ids change every run"],
      a: 0,
      why: "An id is a name tag, not an amount. One-hot or an embedding keeps each character separate." },
    { kind: "read",
      q: "What is in `v` after this runs?",
      code: String.raw`float v[4] = {0};
v[2] = 1.0f;`,
      opts: ["`2 2 2 2`", "`1 1 0 0`", "`0 0 1 0`", "`0 0 2 0`"],
      a: 2,
      why: "This is **one-hot**: all zeros, and a single 1 at the position of the id." },
    { kind: "concept",
      q: "A one-hot row vector for id 3 is multiplied by a table of embeddings. What comes out?",
      opts: ["The sum of all rows", "Row 3 of the table", "The number 3", "Column 0 of the table"],
      a: 1,
      why: "Every row is multiplied by 0 except row 3, which is multiplied by 1. So real code just reads `table[3]`." },
    { kind: "bug",
      q: "`V` is the vocabulary size. This sometimes reads outside the table. Why?",
      code: String.raw`int id = id_of(c);      /* -1 if c is unknown */
float x = emb[id][0];`,
      opts: ["`emb` must be an `int` table", "The column should be 1", "`id_of` should return a `float`", "An unknown character gives -1, and it is not checked"],
      a: 3,
      why: "Row -1 does not exist. Check `id >= 0` before using it as an index." },
    { kind: "concept",
      q: "Who chooses the numbers in a trained embedding table?",
      opts: ["Training, by nudging them down the gradient", "The programmer types them in", "They are the ASCII codes", "The compiler"],
      a: 0,
      why: "They start as small random numbers. They are weights like any other, so gradient steps move them." }
  ],
  lesson: [
    { h: "1. Letters are numbers already" },
    { p: "In a secret club, every letter has a number on its badge. The computer is that club. When you write `'h'`, it stores a number." },
    { code: String.raw`#include <stdio.h>
int main(void) {
    const char *s = "hi!";
    for (int i = 0; s[i] != '\0'; i++)
        printf("%c is %d\n", s[i], s[i]);
}`,
      caption: "Guess first: is h bigger or smaller than i?" },
    { note: "**Your turn:** put your own word in `s`. Try a capital letter and a space." },

    { h: "2. Give out our own badges" },
    { p: "Our story uses only a few letters. So we hand out new badges 0, 1, 2 and so on, only to the letters that appear." },
    { code: String.raw`#include <stdio.h>
#include <string.h>
int main(void) {
    const char *text = "banana";
    int id = 0;
    for (int c = 1; c < 128; c++)
        if (strchr(text, c))
            printf("%d = %c\n", id++, c);
}`,
      caption: "Six letters in the word, but only three different ones." },
    { note: "**Your turn:** change the text to `mississippi`. How many ids will there be?" },
    { p: "The list of different characters is the **vocabulary**. The thing that turns text into ids is the **tokenizer**. Big models often use pieces of words instead of single letters, but the idea is the same." },

    { h: "3. There and back again" },
    { p: "Going from text to ids is **encoding**. Going back is **decoding**. It is like writing a note in code and reading it again." },
    { code: String.raw`#include <stdio.h>
#include <string.h>
int main(void) {
    const char *vocab = "abn";
    const char *word = "banana";
    for (int i = 0; word[i]; i++) {
        int id = (int)(strchr(vocab, word[i]) - vocab);
        printf("%d->%c  ", id, vocab[id]);
    }
    printf("\n");
}`,
      caption: "`strchr` points at the letter. Subtracting the start gives its position." },
    { note: "**Your turn:** make the word `nab`. Write down the ids before you run it." },

    { h: "4. A name tag is not an amount" },
    { p: "Player number 20 is not ten times better than player number 2. So we do not feed the id in as a size. We use a row of switches with **only one** switch on. This is **one-hot**." },
    { code: String.raw`#include <stdio.h>
int main(void) {
    for (int id = 0; id < 3; id++) {
        for (int k = 0; k < 3; k++)
            printf("%d ", k == id);
        printf("\n");
    }
}`,
      caption: "Every id gets its own switch." },

    { h: "5. A table you look things up in" },
    { p: "A sticker book has one page per friend. To learn about friend 2, you open page 2. Our table has one **row** of numbers per character. That row is the **embedding**." },
    { code: String.raw`#include <stdio.h>
int main(void) {
    float emb[3][2] = { {1, 0}, {5, 5}, {0, 9} };
    float hot[3] = {0, 0, 1};                  /* one-hot for id 2 */
    for (int d = 0; d < 2; d++) {
        float sum = 0;
        for (int k = 0; k < 3; k++)
            sum += hot[k] * emb[k][d];
        printf("%.0f and %.0f\n", sum, emb[2][d]);
    }
}`,
      caption: "Multiplying by one-hot gives the same numbers as just opening the row." },
    { note: "**Your turn:** move the 1 in `hot` to the first place. Change `emb[2]` to match." },

    { h: "6. Close rows mean alike" },
    { p: "Put animals on a map: size one way, fierceness the other. Similar animals sit close. A row of 2 numbers is a place on a map." },
    { code: String.raw`#include <stdio.h>
int main(void) {
    const char *name[3] = {"cat", "tiger", "teacup"};
    float e[3][2] = { {2, 6}, {7, 9}, {1, 0} };
    for (int i = 1; i < 3; i++) {
        float dx = e[i][0] - e[0][0], dy = e[i][1] - e[0][1];
        printf("cat to %s: %.0f\n", name[i], dx * dx + dy * dy);
    }
}`,
      caption: "A smaller number means closer. These rows were made up by hand." },
    { note: "**Your turn:** change the cat row so that the teacup becomes the closer one." },

    { h: "7. Let training place them" },
    { p: "Typing rows by hand does not scale. Start them anywhere. When two should be alike, pull them together a little. Repeat." },
    { code: String.raw`#include <stdio.h>
int main(void) {
    float a = -1.0f, b = 3.0f;          /* two one-number embeddings */
    for (int step = 1; step <= 5; step++) {
        float gap = a - b;              /* we want this to be 0 */
        a -= 0.2f * gap;
        b += 0.2f * gap;
        printf("step %d: a = %.2f  b = %.2f\n", step, a, b);
    }
}`,
      caption: "The two numbers walk towards each other." },
    { note: "**Your turn:** change `0.2f` to `0.5f`. Then try `1.0f` and see them swap for ever." },
    { p: "Real training does not say which two should be alike. It only says whether the answer was right. The **gradient** flows back into the rows that were looked up, and alike things drift together on their own." }
  ],
  task: {
    title: "Tokenize a sentence and learn the vowels",
    goal: "You will build a tokenizer, then train a 2 number embedding for every character until the network knows which ones are vowels. Nothing tells it the rows. It finds them.",
    steps: [
      "Finish `build_vocab`: each different character once, in character code order.",
      "Finish `encode` and `decode`.",
      "Finish `learn`: nudge the looked up row, the output weights and the bias."
    ],
    starter: String.raw`#include <stdio.h>
#include <string.h>

#define DIM 2

static const char *text = "hello world, a quick brown fox jumps over the lazy dog";

static char vocab[128];                 /* id -> character */
static int V;                           /* how many ids */
static float emb[128][DIM];             /* one row of numbers per id */
static float out[DIM], bias;            /* turns a row into a yes/no score */

static void build_vocab(const char *s)
{
    /* TODO 1: every different character of s goes into vocab once,
       smallest character code first. Count them in V */
    (void)s;
}

/* the id of a character, or -1 if it is not in the vocabulary */
static int id_of(char c)
{
    for (int i = 0; i < V; i++)
        if (vocab[i] == c)
            return i;
    return -1;
}

static int encode(const char *s, int *ids)
{
    /* TODO 2: ids[i] = id_of(s[i]) for every character; return how many */
    (void)s; (void)ids; (void)id_of;
    return 0;
}

static void decode(const int *ids, int n, char *s)
{
    /* TODO 2: s[i] = vocab[ids[i]], then end the string with '\0' */
    (void)ids; (void)n;
    s[0] = '\0';
}

static float score(int id)
{
    float s = bias;
    for (int d = 0; d < DIM; d++)
        s += out[d] * emb[id][d];
    return s;
}

static void learn(int id, float target)
{
    /* TODO 3: miss = score(id) - target. For each d, using the OLD values:
       out[d] moves against miss * emb[id][d],
       emb[id][d] moves against miss * out[d]. Then nudge bias. Step 0.05 */
    (void)id; (void)target;
}

static int is_vowel(char c)
{
    return strchr("aeiou", c) != NULL;
}

int main(void)
{
    build_vocab(text);
    printf("vocab: %d characters\n", V);

    int ids[16];
    char back[17];
    int n = encode("hello", ids);
    printf("ids:");
    for (int i = 0; i < n; i++)
        printf(" %d", ids[i]);
    decode(ids, n, back);
    printf("\nback: %s\n", back);

    unsigned seed = 3;                  /* small, different starting rows */
    for (int i = 0; i < V; i++)
        for (int d = 0; d < DIM; d++) {
            seed = seed * 1103515245u + 12345u;
            emb[i][d] = (float)(seed >> 16 & 1023) / 1024.0f - 0.5f;
        }
    out[0] = 0.5f;
    out[1] = -0.5f;

    for (int round = 0; round < 2000; round++)
        for (int i = 0; i < V; i++)
            learn(i, is_vowel(vocab[i]) ? 1.0f : 0.0f);

    int right = 0;
    printf("called vowels: ");
    for (int i = 0; i < V; i++) {
        int guess = score(i) > 0.5f;
        if (guess)
            putchar(vocab[i]);
        right += guess == is_vowel(vocab[i]);
    }
    printf("\nright: %d/%d\n", right, V);
    return 0;
}
`,
    expected: String.raw`vocab: 28 characters
ids: 9 6 13 13 16
back: hello
called vowels: aeiou
right: 28/28`,
    hints: [
      "Loop `c` from 1 to 127. If `strchr(s, c)` is not NULL, do `vocab[V++] = (char)c;`.",
      "`encode` returns the length. `decode` must write `s[n] = '\\0';` at the end.",
      "Copy the old values first: `float o = out[d], e = emb[id][d];`. Then `out[d] -= 0.05f * miss * e;` and `emb[id][d] -= 0.05f * miss * o;`. Finally `bias -= 0.05f * miss;`."
    ],
    solution: String.raw`#include <stdio.h>
#include <string.h>

#define DIM 2

static const char *text = "hello world, a quick brown fox jumps over the lazy dog";

static char vocab[128];                 /* id -> character */
static int V;                           /* how many ids */
static float emb[128][DIM];             /* one row of numbers per id */
static float out[DIM], bias;            /* turns a row into a yes/no score */

static void build_vocab(const char *s)
{
    for (int c = 1; c < 128; c++)
        if (strchr(s, c))
            vocab[V++] = (char)c;
}

/* the id of a character, or -1 if it is not in the vocabulary */
static int id_of(char c)
{
    for (int i = 0; i < V; i++)
        if (vocab[i] == c)
            return i;
    return -1;
}

static int encode(const char *s, int *ids)
{
    int n = 0;
    for (; s[n]; n++)
        ids[n] = id_of(s[n]);
    return n;
}

static void decode(const int *ids, int n, char *s)
{
    for (int i = 0; i < n; i++)
        s[i] = vocab[ids[i]];
    s[n] = '\0';
}

static float score(int id)
{
    float s = bias;
    for (int d = 0; d < DIM; d++)
        s += out[d] * emb[id][d];
    return s;
}

static void learn(int id, float target)
{
    float miss = score(id) - target;
    for (int d = 0; d < DIM; d++) {
        float o = out[d], e = emb[id][d];
        out[d] -= 0.05f * miss * e;
        emb[id][d] -= 0.05f * miss * o;
    }
    bias -= 0.05f * miss;
}

static int is_vowel(char c)
{
    return strchr("aeiou", c) != NULL;
}

int main(void)
{
    build_vocab(text);
    printf("vocab: %d characters\n", V);

    int ids[16];
    char back[17];
    int n = encode("hello", ids);
    printf("ids:");
    for (int i = 0; i < n; i++)
        printf(" %d", ids[i]);
    decode(ids, n, back);
    printf("\nback: %s\n", back);

    unsigned seed = 3;                  /* small, different starting rows */
    for (int i = 0; i < V; i++)
        for (int d = 0; d < DIM; d++) {
            seed = seed * 1103515245u + 12345u;
            emb[i][d] = (float)(seed >> 16 & 1023) / 1024.0f - 0.5f;
        }
    out[0] = 0.5f;
    out[1] = -0.5f;

    for (int round = 0; round < 2000; round++)
        for (int i = 0; i < V; i++)
            learn(i, is_vowel(vocab[i]) ? 1.0f : 0.0f);

    int right = 0;
    printf("called vowels: ");
    for (int i = 0; i < V; i++) {
        int guess = score(i) > 0.5f;
        if (guess)
            putchar(vocab[i]);
        right += guess == is_vowel(vocab[i]);
    }
    printf("\nright: %d/%d\n", right, V);
    return 0;
}
`,
    explain: "Only the row that was looked up gets a nudge. After many rounds the five vowel rows sit on one side of the map and all the others on the other side."
  }
});
