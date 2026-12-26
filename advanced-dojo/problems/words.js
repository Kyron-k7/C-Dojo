Dojo.problems("words", [
  { id: "words-1", title: "Build a vocabulary", difficulty: "Easy",
    statement: "Write `int build_vocab(const char *text, char *vocab)`. Put every different character of `text` into `vocab` once, in the order it **first appears**. End `vocab` with `'\\0'` and return how many there are.",
    examples: [ { input: "text = \"banana\"", output: "3, vocab = \"ban\"" } ],
    constraints: ["`vocab` has room for 128 characters", "An empty text gives 0"],
    starter: String.raw`#include <stdio.h>
#include <string.h>

int build_vocab(const char *text, char *vocab)
{
    /* TODO: add each character that is not already in vocab */
    (void)text;
    vocab[0] = '\0';
    return 0;
}

int main(void)
{
    int passed = 0;
    char v[128];

    passed += build_vocab("banana", v) == 3 && strcmp(v, "ban") == 0;
    passed += build_vocab("aaaa", v) == 1 && strcmp(v, "a") == 0;
    passed += build_vocab("", v) == 0 && strcmp(v, "") == 0;
    passed += build_vocab("to be or", v) == 6 && strcmp(v, "to ber") == 0;

    printf("Passed %d/4 tests\n", passed);
    return 0;
}`,
    tests: 4,
    hints: [ "Keep a count `n` and keep `vocab` ended with `'\\0'` all the time.", "`strchr(vocab, text[i]) == NULL` means the character is new." ],
    solution: String.raw`#include <stdio.h>
#include <string.h>

int build_vocab(const char *text, char *vocab)
{
    int n = 0;
    vocab[0] = '\0';
    for (int i = 0; text[i]; i++)
        if (!strchr(vocab, text[i])) {
            vocab[n++] = text[i];
            vocab[n] = '\0';
        }
    return n;
}

int main(void)
{
    int passed = 0;
    char v[128];

    passed += build_vocab("banana", v) == 3 && strcmp(v, "ban") == 0;
    passed += build_vocab("aaaa", v) == 1 && strcmp(v, "a") == 0;
    passed += build_vocab("", v) == 0 && strcmp(v, "") == 0;
    passed += build_vocab("to be or", v) == 6 && strcmp(v, "to ber") == 0;

    printf("Passed %d/4 tests\n", passed);
    return 0;
}`,
    complexity: "O(n * v) time for n characters and v different ones",
    explain: "The position of a character in `vocab` is its id."
  },
  { id: "words-2", title: "Encode with unknowns", difficulty: "Medium",
    statement: "Write `int encode(const char *vocab, const char *text, int *ids)`. For each character of `text` store its position in `vocab`, or -1 if it is not there. Return how many characters were **unknown**.",
    examples: [ { input: "vocab = \"abn\", text = \"nab!\"", output: "ids = 2 0 1 -1, returns 1" } ],
    constraints: ["`ids` has room for every character of `text`", "Do not change `vocab` or `text`"],
    starter: String.raw`#include <stdio.h>
#include <string.h>

int encode(const char *vocab, const char *text, int *ids)
{
    /* TODO: one id per character, count the unknown ones */
    (void)vocab; (void)text; (void)ids;
    return 0;
}

int main(void)
{
    int passed = 0;
    int ids[8] = {0};

    int u = encode("abn", "nab!", ids);
    passed += u == 1;
    passed += ids[0] == 2 && ids[1] == 0 && ids[2] == 1 && ids[3] == -1;

    u = encode("abn", "banana", ids);
    passed += u == 0 && ids[0] == 1 && ids[5] == 0;

    u = encode("abn", "xyz", ids);
    passed += u == 3 && ids[0] == -1 && ids[2] == -1;

    ids[0] = 7;
    passed += encode("abn", "", ids) == 0 && ids[0] == 7 && encode("", "a", ids) == 1;

    printf("Passed %d/5 tests\n", passed);
    return 0;
}`,
    tests: 5,
    hints: [ "`const char *p = strchr(vocab, text[i]);`", "The id is `p ? (int)(p - vocab) : -1`." ],
    solution: String.raw`#include <stdio.h>
#include <string.h>

int encode(const char *vocab, const char *text, int *ids)
{
    int unknown = 0;
    for (int i = 0; text[i]; i++) {
        const char *p = strchr(vocab, text[i]);
        ids[i] = p ? (int)(p - vocab) : -1;
        unknown += p == NULL;
    }
    return unknown;
}

int main(void)
{
    int passed = 0;
    int ids[8] = {0};

    int u = encode("abn", "nab!", ids);
    passed += u == 1;
    passed += ids[0] == 2 && ids[1] == 0 && ids[2] == 1 && ids[3] == -1;

    u = encode("abn", "banana", ids);
    passed += u == 0 && ids[0] == 1 && ids[5] == 0;

    u = encode("abn", "xyz", ids);
    passed += u == 3 && ids[0] == -1 && ids[2] == -1;

    ids[0] = 7;
    passed += encode("abn", "", ids) == 0 && ids[0] == 7 && encode("", "a", ids) == 1;

    printf("Passed %d/5 tests\n", passed);
    return 0;
}`,
    complexity: "O(n * v) time",
    explain: "Text met later can hold characters the vocabulary never saw. Marking them is safer than using a wrong row."
  },
  { id: "words-3", title: "Train two rows", difficulty: "Hard",
    statement: "Write `void train_pair(float e[][2], int a, int b, float target, float step)`. The guess is the dot product of rows `a` and `b`, and `miss = guess - target`. Row `a` moves by `-step * miss * row_b`, and row `b` by `-step * miss * row_a`, both using the **old** values. It must also work when `a == b`: that row then gets both nudges.",
    examples: [ { input: "rows [1,0] and [1,1], target 0, step 0.1", output: "rows [0.9,-0.1] and [0.9,1]" } ],
    constraints: ["Do not touch other rows", "Copy the old values before writing"],
    starter: String.raw`#include <stdio.h>

void train_pair(float e[][2], int a, int b, float target, float step)
{
    /* TODO: dot, miss, copy the old rows, then nudge both */
    (void)e; (void)a; (void)b; (void)target; (void)step;
}

static int close_to(float x, float y) { float d = x - y; return d < 1e-4f && d > -1e-4f; }

int main(void)
{
    int passed = 0;
    float e[3][2] = { {1, 0}, {1, 1}, {5, 5} };

    train_pair(e, 0, 1, 0.0f, 0.1f);
    passed += close_to(e[0][0], 0.9f) && close_to(e[0][1], -0.1f);
    passed += close_to(e[1][0], 0.9f) && close_to(e[1][1], 1.0f);
    passed += close_to(e[2][0], 5.0f) && close_to(e[2][1], 5.0f) && e[0][0] < 1.0f;

    float f[1][2] = { {2, 0} };
    train_pair(f, 0, 0, 0.0f, 0.1f);        /* dot 4, two nudges of -0.8 */
    passed += close_to(f[0][0], 0.4f) && close_to(f[0][1], 0.0f);

    float g[2][2] = { {0.5f, 0.5f}, {0.5f, -0.5f} };
    for (int i = 0; i < 200; i++)
        train_pair(g, 0, 1, 1.0f, 0.1f);
    passed += close_to(g[0][0] * g[1][0] + g[0][1] * g[1][1], 1.0f);

    printf("Passed %d/5 tests\n", passed);
    return 0;
}`,
    tests: 5,
    hints: [ "`float miss = e[a][0] * e[b][0] + e[a][1] * e[b][1] - target;`", "Save `oa = e[a][d]` and `ob = e[b][d]` before changing either.", "Two separate `-=` lines handle `a == b` by themselves." ],
    solution: String.raw`#include <stdio.h>

void train_pair(float e[][2], int a, int b, float target, float step)
{
    float miss = e[a][0] * e[b][0] + e[a][1] * e[b][1] - target;
    for (int d = 0; d < 2; d++) {
        float oa = e[a][d], ob = e[b][d];
        e[a][d] -= step * miss * ob;
        e[b][d] -= step * miss * oa;
    }
}

static int close_to(float x, float y) { float d = x - y; return d < 1e-4f && d > -1e-4f; }

int main(void)
{
    int passed = 0;
    float e[3][2] = { {1, 0}, {1, 1}, {5, 5} };

    train_pair(e, 0, 1, 0.0f, 0.1f);
    passed += close_to(e[0][0], 0.9f) && close_to(e[0][1], -0.1f);
    passed += close_to(e[1][0], 0.9f) && close_to(e[1][1], 1.0f);
    passed += close_to(e[2][0], 5.0f) && close_to(e[2][1], 5.0f) && e[0][0] < 1.0f;

    float f[1][2] = { {2, 0} };
    train_pair(f, 0, 0, 0.0f, 0.1f);        /* dot 4, two nudges of -0.8 */
    passed += close_to(f[0][0], 0.4f) && close_to(f[0][1], 0.0f);

    float g[2][2] = { {0.5f, 0.5f}, {0.5f, -0.5f} };
    for (int i = 0; i < 200; i++)
        train_pair(g, 0, 1, 1.0f, 0.1f);
    passed += close_to(g[0][0] * g[1][0] + g[0][1] * g[1][1], 1.0f);

    printf("Passed %d/5 tests\n", passed);
    return 0;
}`,
    complexity: "O(1) for a fixed row length",
    explain: "A large dot product means two rows point the same way. Training moves only the rows that took part."
  }
]);
