Dojo.drills("gpt", {
  intro: "A GPT is a loop: window of letters, guesses, surprise, blame, nudge. These drills make three of the small pieces come out of your fingers without thought.",
  map: [
    { concept: "Keep only the last few letters",
      pattern: "Sliding window",
      problems: ["3. Longest Substring Without Repeating Characters", "1876. Substrings of Size Three with Distinct Characters"],
      move: "When the window is full, move everything one step left and put the new one at the end." },
    { concept: "Give each different character a number",
      pattern: "Counting table",
      problems: ["387. First Unique Character in a String"],
      move: "An array of 256 slots, indexed by the byte." },
    { concept: "Pick in proportion to weights",
      pattern: "Prefix sums",
      problems: ["528. Random Pick with Weight"],
      move: "Walk the slices until the dart is used up." }
  ],
  drills: [
    { id: "gpt-d1",
      title: "Slide the window",
      minutes: 3,
      prompt: "Write `void slide(int *ctx, int *used, int size, int next)`. Append `next`; if the window is already full, drop the oldest first. Print `OK` when your tests pass.",
      solution: String.raw`#include <stdio.h>
#include <string.h>

void slide(int *ctx, int *used, int size, int next)
{
    if (*used == size) {
        memmove(ctx, ctx + 1, (size_t)(size - 1) * sizeof *ctx);
        (*used)--;
    }
    ctx[(*used)++] = next;
}

int main(void)
{
    int ctx[3] = {0}, used = 0;
    for (int i = 1; i <= 5; i++)
        slide(ctx, &used, 3, i);
    if (used == 3 && ctx[0] == 3 && ctx[1] == 4 && ctx[2] == 5)
        puts("OK");
    return 0;
}
`,
      tip: "Reflex: overlapping copy means `memmove`, not `memcpy`." },
    { id: "gpt-d2",
      title: "Surprise",
      minutes: 2,
      prompt: "Write `float surprise(const float *score, int n, int truth)`: softmax, then `-logf` of the true chance. Print `OK` if two equal scores give about 0.693.",
      solution: String.raw`#include <stdio.h>
#include <math.h>

float surprise(const float *score, int n, int truth)
{
    float total = 0;
    for (int i = 0; i < n; i++)
        total += expf(score[i]);
    return -logf(expf(score[truth]) / total);
}

int main(void)
{
    const float s[] = {1, 1};
    float got = surprise(s, 2, 0);
    if (got > 0.69f && got < 0.70f)
        puts("OK");
    return 0;
}
`,
      tip: "Reflex: exp, add up, divide, minus log." },
    { id: "gpt-d3",
      title: "Clear the blame",
      minutes: 2,
      prompt: "Each learned number has a `val` and a `grad`. Write `void sgd(struct p *w, int n, float rate)` that steps every value downhill and sets every `grad` back to 0. Print `OK`.",
      solution: String.raw`#include <stdio.h>

struct p { float val, grad; };

void sgd(struct p *w, int n, float rate)
{
    for (int i = 0; i < n; i++) {
        w[i].val -= rate * w[i].grad;
        w[i].grad = 0.0f;
    }
}

int main(void)
{
    struct p w[2] = { {1, 2}, {0, -4} };
    sgd(w, 2, 0.5f);
    if (w[0].val == 0 && w[1].val == 2 && w[0].grad == 0 && w[1].grad == 0)
        puts("OK");
    return 0;
}
`,
      tip: "Reflex: after using a slope, wipe it. The next step starts clean." }
  ]
});
