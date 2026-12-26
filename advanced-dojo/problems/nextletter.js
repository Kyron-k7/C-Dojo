Dojo.problems("nextletter", [
  { id: "nextletter-1", title: "The most common follower", difficulty: "Easy",
    statement: "Write `char follower(const char *text, char after)` that returns the letter found most often right after `after`. If two letters tie, return the one with the smaller character code. If nothing ever follows `after`, return `'?'`.",
    examples: [ { input: "text = \"banana\", after = 'a'", output: "'n'" } ],
    constraints: ["The text is plain ASCII", "Do not read past the end of the text"],
    starter: String.raw`#include <stdio.h>

char follower(const char *text, char after)
{
    /* TODO: tally what comes after 'after', then find the biggest tally */
    (void)text; (void)after;
    return '?';
}

int main(void)
{
    int passed = 0;
    passed += follower("banana", 'a') == 'n';
    passed += follower("banana", 'n') == 'a';
    passed += follower(".emma.ella.", '.') == 'e';
    passed += follower("abacab", 'a') == 'b';
    passed += follower("acab", 'a') == 'b';
    passed += follower("abc", 'c') == '?';
    printf("Passed %d/6 tests\n", passed);
    return 0;
}`,
    tests: 6,
    hints: [ "Keep `int count[128] = {0};`.", "Loop while `text[i] != '\\0'` and `text[i + 1] != '\\0'`.", "Scan the tallies from 0 upwards and move only on a strictly bigger one." ],
    solution: String.raw`#include <stdio.h>

char follower(const char *text, char after)
{
    int count[128] = {0};
    for (int i = 0; text[i] != '\0' && text[i + 1] != '\0'; i++)
        if (text[i] == after)
            count[(unsigned char)text[i + 1]]++;
    int best = '?', top = 0;
    for (int c = 0; c < 128; c++)
        if (count[c] > top) {
            top = count[c];
            best = c;
        }
    return (char)best;
}

int main(void)
{
    int passed = 0;
    passed += follower("banana", 'a') == 'n';
    passed += follower("banana", 'n') == 'a';
    passed += follower(".emma.ella.", '.') == 'e';
    passed += follower("abacab", 'a') == 'b';
    passed += follower("acab", 'a') == 'b';
    passed += follower("abc", 'c') == '?';
    printf("Passed %d/6 tests\n", passed);
    return 0;
}`,
    complexity: "O(n) time, O(1) space",
    explain: "This is a whole language model in a few lines: it looks at one letter and names the likeliest next one."
  },
  { id: "nextletter-2", title: "Throw the pebble", difficulty: "Medium",
    statement: "Write `int pick(const float *weight, int n, float r)`. The weights are not negative but do **not** have to add up to 1 (they may be raw counts). `r` is at least 0 and below 1. Return the index of the piece that the point `r * total` lands in.",
    examples: [ { input: "weight = [1, 1, 2], r = 0.5", output: "2" } ],
    constraints: ["A piece of weight 0 must never be chosen", "`n` is at least 1 and the total is above 0"],
    starter: String.raw`#include <stdio.h>

int pick(const float *weight, int n, float r)
{
    /* TODO: find the total, then walk until the running sum passes r * total */
    (void)weight; (void)n; (void)r;
    return 0;
}

int main(void)
{
    int passed = 0;
    const float a[] = {1, 1, 2}, b[] = {0, 5, 0}, c[] = {3, 0, 1};
    passed += pick(a, 3, 0.0f) == 0;
    passed += pick(a, 3, 0.3f) == 1;
    passed += pick(a, 3, 0.5f) == 2;
    passed += pick(b, 3, 0.0f) == 1;
    passed += pick(b, 3, 0.99f) == 1;
    passed += pick(c, 3, 0.8f) == 2;
    printf("Passed %d/6 tests\n", passed);
    return 0;
}`,
    tests: 6,
    hints: [ "Add all the weights first.", "Return at the first index where `point < sum` (strictly less)." ],
    solution: String.raw`#include <stdio.h>

int pick(const float *weight, int n, float r)
{
    float total = 0;
    for (int i = 0; i < n; i++)
        total += weight[i];
    float point = r * total, sum = 0;
    for (int i = 0; i < n; i++) {
        sum += weight[i];
        if (point < sum)
            return i;
    }
    return n - 1;
}

int main(void)
{
    int passed = 0;
    const float a[] = {1, 1, 2}, b[] = {0, 5, 0}, c[] = {3, 0, 1};
    passed += pick(a, 3, 0.0f) == 0;
    passed += pick(a, 3, 0.3f) == 1;
    passed += pick(a, 3, 0.5f) == 2;
    passed += pick(b, 3, 0.0f) == 1;
    passed += pick(b, 3, 0.99f) == 1;
    passed += pick(c, 3, 0.8f) == 2;
    printf("Passed %d/6 tests\n", passed);
    return 0;
}`,
    complexity: "O(n) time, O(1) space",
    explain: "Using `<` and not `<=` means a piece of zero length can never catch the pebble."
  },
  { id: "nextletter-3", title: "One learning step on scores", difficulty: "Hard",
    statement: "Write `float step(float *score, int n, int truth, float lr)`. Turn the scores into chances with softmax. Then move every score by `-lr * (p - 1 if it is the truth, else p)`. Return the loss `-log(p[truth])` measured **before** the update.",
    examples: [ { input: "score = [0, 0], truth = 1, lr = 1", output: "score = [-0.5, 0.5], returns 0.693" } ],
    constraints: ["`n` is at most 64", "Work out all chances before changing any score", "Must survive scores around 1000"],
    starter: String.raw`#include <stdio.h>
#include <math.h>

float step(float *score, int n, int truth, float lr)
{
    /* TODO: softmax, remember the loss, then nudge every score */
    (void)score; (void)n; (void)truth; (void)lr;
    return 0.0f;
}

static int close_to(float a, float b) { return fabsf(a - b) < 1e-3f; }

int main(void)
{
    int passed = 0;
    float a[2] = {0, 0};
    passed += close_to(step(a, 2, 1, 1.0f), 0.6931f);
    passed += close_to(a[0], -0.5f);
    passed += close_to(a[1], 0.5f);
    passed += close_to(step(a, 2, 1, 1.0f), 0.3133f);

    float b[3] = {1000, 1000, 1000};
    passed += close_to(step(b, 3, 0, 3.0f), 1.0986f);
    passed += close_to(b[0], 1002.0f);
    passed += close_to(b[2], 999.0f);
    printf("Passed %d/7 tests\n", passed);
    return 0;
}`,
    tests: 7,
    hints: [ "Find the biggest score and use `expf(score[i] - top)`.", "Keep the chances in a local array `float p[64];`.", "The blame is `p[i] - (i == truth)`." ],
    solution: String.raw`#include <stdio.h>
#include <math.h>

float step(float *score, int n, int truth, float lr)
{
    float p[64], top = score[0], total = 0;
    for (int i = 1; i < n; i++)
        if (score[i] > top)
            top = score[i];
    for (int i = 0; i < n; i++)
        total += p[i] = expf(score[i] - top);
    for (int i = 0; i < n; i++)
        p[i] /= total;
    for (int i = 0; i < n; i++)
        score[i] -= lr * (p[i] - (i == truth ? 1.0f : 0.0f));
    return -logf(p[truth]);
}

static int close_to(float a, float b) { return fabsf(a - b) < 1e-3f; }

int main(void)
{
    int passed = 0;
    float a[2] = {0, 0};
    passed += close_to(step(a, 2, 1, 1.0f), 0.6931f);
    passed += close_to(a[0], -0.5f);
    passed += close_to(a[1], 0.5f);
    passed += close_to(step(a, 2, 1, 1.0f), 0.3133f);

    float b[3] = {1000, 1000, 1000};
    passed += close_to(step(b, 3, 0, 3.0f), 1.0986f);
    passed += close_to(b[0], 1002.0f);
    passed += close_to(b[2], 999.0f);
    printf("Passed %d/7 tests\n", passed);
    return 0;
}`,
    complexity: "O(n) time, O(n) space",
    explain: "Subtracting the biggest score changes no chance, but stops `exp` from overflowing."
  }
]);
