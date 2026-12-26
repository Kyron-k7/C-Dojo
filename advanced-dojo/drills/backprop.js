Dojo.drills("backprop", {
  intro: "Backpropagation is careful bookkeeping: keep what you computed going forward, then walk back.",
  map: [
    { concept: "Store forward values for the backward walk",
      pattern: "Remember and reuse",
      problems: ["70. Climbing Stairs", "509. Fibonacci Number"],
      move: "Compute once, keep it in an array, read it later." },
    { concept: "Work layer by layer from the end",
      pattern: "Reverse iteration",
      problems: ["120. Triangle"],
      move: "Each step only needs what the step after it already knows." }
  ],
  drills: [
    { id: "backprop-d1", title: "Leaky ReLU and its slope", minutes: 2,
      prompt: "Write `float leaky(float v)` and `float slope(float v)` (1 above zero, otherwise 0.1). Print `OK` when your tests pass.",
      solution: String.raw`#include <stdio.h>

float leaky(float v) { return v > 0 ? v : 0.1f * v; }
float slope(float v) { return v > 0 ? 1.0f : 0.1f; }

int main(void)
{
    if (leaky(2) == 2 && leaky(-10) > -1.01f && leaky(-10) < -0.99f && slope(2) == 1 && slope(-2) == 0.1f)
        puts("OK");
    return 0;
}
`,
      tip: "Reflex: write the function and its slope side by side." },
    { id: "backprop-d2", title: "Small random weights", minutes: 3,
      prompt: "Write `void fill(float *w, int n, unsigned seed)` that fills `w` with repeatable values from -0.5 to 0.5. Check two runs give the same values, then print `OK`.",
      solution: String.raw`#include <stdio.h>

void fill(float *w, int n, unsigned seed)
{
    for (int i = 0; i < n; i++) {
        seed = seed * 1103515245u + 12345u;
        w[i] = (float)((seed >> 16) % 1000) / 1000.0f - 0.5f;
    }
}

int main(void)
{
    float a[8], b[8];
    fill(a, 8, 1);
    fill(b, 8, 1);
    for (int i = 0; i < 8; i++)
        if (a[i] != b[i] || a[i] < -0.5f || a[i] > 0.5f)
            return 1;
    puts("OK");
    return 0;
}
`,
      tip: "Reflex: a fixed seed makes a bug happen again, so you can catch it." },
    { id: "backprop-d3", title: "Chain two slopes", minutes: 3,
      prompt: "For `y = (3w + 1)^2`, write `float grad(float w)` by multiplying the outer slope by the inner slope. Print `OK` if `grad(1)` is 24.",
      solution: String.raw`#include <stdio.h>

float grad(float w)
{
    float inner = 3 * w + 1;
    float outer_slope = 2 * inner;
    float inner_slope = 3;
    return outer_slope * inner_slope;
}

int main(void)
{
    if (grad(1) == 24)
        puts("OK");
    return 0;
}
`,
      tip: "Reflex: slopes along a chain multiply." }
  ]
});
