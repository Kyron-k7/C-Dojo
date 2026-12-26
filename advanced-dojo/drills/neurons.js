Dojo.drills("neurons", {
  intro: "Training is a loop of four moves: guess, measure the miss, work out the blame, nudge. These drills make each move automatic.",
  map: [
    { concept: "Go forward and keep the in-between values",
      pattern: "Running computation",
      problems: ["1480. Running Sum of 1d Array"],
      move: "Save what each layer produced. The backward pass needs it." },
    { concept: "Walk backwards, reusing what came after",
      pattern: "Reverse pass",
      problems: ["238. Product of Array Except Self"],
      move: "Carry the blame from the end towards the start." },
    { concept: "Keep improving a guess until it is good enough",
      pattern: "Iterative refinement",
      problems: ["69. Sqrt(x)"],
      move: "Measure how wrong the guess is, move towards the answer, stop after enough rounds." }
  ],
  drills: [
    { id: "neurons-d1",
      title: "Loss of a batch",
      minutes: 2,
      prompt: "Write `float loss(const float *guess, const float *want, int n)`: the sum of `miss * miss / 2`. Test it in `main` and print `OK`.",
      solution: String.raw`#include <stdio.h>

float loss(const float *guess, const float *want, int n)
{
    float s = 0.0f;
    for (int i = 0; i < n; i++) {
        float miss = guess[i] - want[i];
        s += miss * miss / 2;
    }
    return s;
}

int main(void)
{
    const float a[] = {1, 2}, b[] = {3, 2};
    if (loss(a, b, 2) == 2.0f && loss(a, a, 2) == 0.0f)
        puts("OK");
    return 0;
}
`,
      tip: "Reflex: squaring makes every miss positive, so misses cannot cancel each other." },
    { id: "neurons-d2",
      title: "ReLU and its slope",
      minutes: 2,
      prompt: "Write `float relu(float v)` and `float relu_slope(float v)`. The slope is 1 when `v` is above 0, otherwise 0. Print `OK` when your tests pass.",
      solution: String.raw`#include <stdio.h>

float relu(float v) { return v > 0 ? v : 0; }
float relu_slope(float v) { return v > 0 ? 1.0f : 0.0f; }

int main(void)
{
    if (relu(-2) == 0 && relu(3) == 3 && relu_slope(-2) == 0 && relu_slope(3) == 1)
        puts("OK");
    return 0;
}
`,
      tip: "Reflex: the slope says whether blame can pass back through." },
    { id: "neurons-d3",
      title: "Learn to double",
      minutes: 3,
      prompt: "Starting from `w = 0`, train on inputs 1, 2 and 3 with targets 2, 4 and 6 (step 0.05, 100 rounds). Print `OK` if `w` ends within 0.01 of 2.",
      solution: String.raw`#include <stdio.h>

int main(void)
{
    float w = 0.0f;
    for (int round = 0; round < 100; round++)
        for (int x = 1; x <= 3; x++) {
            float miss = w * x - 2 * x;
            w -= 0.05f * miss * x;
        }
    if (w > 1.99f && w < 2.01f)
        puts("OK");
    return 0;
}
`,
      tip: "Reflex: guess, miss, nudge. Write those three lines without thinking." }
  ]
});
