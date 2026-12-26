Dojo.drills("autograd", {
  intro: "A tape is an array where each entry points back to earlier ones. LeetCode calls this a dependency order.",
  map: [
    { concept: "Entries only depend on earlier entries",
      pattern: "Topological order",
      problems: ["207. Course Schedule", "210. Course Schedule II"],
      move: "If you append as you compute, the array is already in order." },
    { concept: "Evaluate a list of operations",
      pattern: "Expression evaluation",
      problems: ["150. Evaluate Reverse Polish Notation"],
      move: "One switch on the operation." }
  ],
  drills: [
    { id: "autograd-d1", title: "Append to a tape", minutes: 2,
      prompt: "With an array `float val[16]` and a counter, write `int leaf(float v)` and `int add(int a, int b)` that return the new entry's index. Print `OK` if 2 + 3 gives 5.",
      solution: String.raw`#include <stdio.h>

static float val[16];
static int count;

static int leaf(float v) { val[count] = v; return count++; }
static int add(int a, int b) { return leaf(val[a] + val[b]); }

int main(void)
{
    int a = leaf(2), b = leaf(3);
    if (val[add(a, b)] == 5)
        puts("OK");
    return 0;
}
`,
      tip: "Reflex: return the index, not the value." },
    { id: "autograd-d2", title: "The times rule", minutes: 2,
      prompt: "Write `void mul_back(float a, float b, float g, float *ga, float *gb)` that adds each side's share. Print `OK` when tested.",
      solution: String.raw`#include <stdio.h>

void mul_back(float a, float b, float g, float *ga, float *gb)
{
    *ga += g * b;
    *gb += g * a;
}

int main(void)
{
    float ga = 0, gb = 0;
    mul_back(2, 7, 1, &ga, &gb);
    if (ga == 7 && gb == 2)
        puts("OK");
    return 0;
}
`,
      tip: "Reflex: each side gets the other side's value." },
    { id: "autograd-d3", title: "Sum of a chain backwards", minutes: 3,
      prompt: "For `y = x0 + x1 + x2 + x3` built as a chain of additions, fill `float grad[4]` with each input's slope. Print `OK` if all are 1.",
      solution: String.raw`#include <stdio.h>

int main(void)
{
    float grad[4] = {0}, running = 1;
    for (int i = 3; i >= 1; i--)
        grad[i] += running;        /* plus passes the blame unchanged */
    grad[0] += running;
    if (grad[0] == 1 && grad[1] == 1 && grad[2] == 1 && grad[3] == 1)
        puts("OK");
    return 0;
}
`,
      tip: "Reflex: addition never changes the blame." }
  ]
});
