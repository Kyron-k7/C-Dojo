Dojo.drills("nextletter", {
  intro: "A next-letter model does four things over and over: read the context, score every letter, turn scores into chances, pick one. Drill the small moves.",
  map: [
    { concept: "Tally how often each thing appears",
      pattern: "Frequency table",
      problems: ["451. Sort Characters By Frequency"],
      move: "One array slot per possible letter, add one each time you see it." },
    { concept: "Look at a fixed number of recent items",
      pattern: "Sliding window",
      problems: ["187. Repeated DNA Sequences"],
      move: "Drop the oldest, append the newest." },
    { concept: "Choose with chances given by weights",
      pattern: "Prefix sums",
      problems: ["528. Random Pick with Weight"],
      move: "Add up as you go and stop when you pass the random point." }
  ],
  drills: [
    { id: "nextletter-d1",
      title: "Safe softmax with temperature",
      minutes: 3,
      prompt: "Write `void softmax(const float *score, float *p, int n, float temp)`. Subtract the biggest score first. Test it in `main` and print `OK`.",
      solution: String.raw`#include <stdio.h>
#include <math.h>

void softmax(const float *score, float *p, int n, float temp)
{
    float top = score[0], total = 0;
    for (int i = 1; i < n; i++)
        if (score[i] > top)
            top = score[i];
    for (int i = 0; i < n; i++)
        total += p[i] = expf((score[i] - top) / temp);
    for (int i = 0; i < n; i++)
        p[i] /= total;
}

int main(void)
{
    const float s[] = {500, 501};
    float warm[2], cold[2];
    softmax(s, warm, 2, 1.0f);
    softmax(s, cold, 2, 0.1f);
    if (fabsf(warm[0] + warm[1] - 1) < 1e-5f && cold[1] > warm[1] && warm[1] > 0.5f)
        puts("OK");
    return 0;
}
`,
      tip: "Reflex: biggest first, exp, total, divide." },
    { id: "nextletter-d2",
      title: "Slide the window",
      minutes: 2,
      prompt: "Write `void slide(int *ctx, int n, int next)` that drops the oldest letter and puts `next` at the end. Print `OK`.",
      solution: String.raw`#include <stdio.h>

void slide(int *ctx, int n, int next)
{
    for (int i = 0; i + 1 < n; i++)
        ctx[i] = ctx[i + 1];
    ctx[n - 1] = next;
}

int main(void)
{
    int c[3] = {1, 2, 3};
    slide(c, 3, 9);
    if (c[0] == 2 && c[1] == 3 && c[2] == 9)
        puts("OK");
    return 0;
}
`,
      tip: "Reflex: copy from the front, so nothing is overwritten before it moves." },
    { id: "nextletter-d3",
      title: "Average surprise",
      minutes: 2,
      prompt: "Write `float loss(const float *p_true, int n)`: the average of `-log(p)` over the chances given to the true letters. Print `OK`.",
      solution: String.raw`#include <stdio.h>
#include <math.h>

float loss(const float *p_true, int n)
{
    float s = 0;
    for (int i = 0; i < n; i++)
        s -= logf(p_true[i]);
    return s / n;
}

int main(void)
{
    const float sure[] = {1, 1}, coin[] = {0.5f, 0.5f};
    if (loss(sure, 2) == 0 && fabsf(loss(coin, 2) - 0.6931f) < 1e-3f)
        puts("OK");
    return 0;
}
`,
      tip: "Reflex: a perfect model scores 0; pure guessing between two scores about 0.69." }
  ]
});
