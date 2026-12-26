Dojo.drills("training", {
  intro: "Good training is mostly careful bookkeeping: pick the winner, mix the order, read the bytes. These drills make those moves automatic.",
  map: [
    { concept: "Find the winner",
      pattern: "Running maximum",
      problems: ["747. Largest Number At Least Twice of Others"],
      move: "Keep the index of the best so far, not only its value." },
    { concept: "Mix the order fairly",
      pattern: "Fisher-Yates shuffle",
      problems: ["384. Shuffle an Array"],
      move: "Walk from the end and swap with a random spot at or before it." },
    { concept: "Build a number from its bytes",
      pattern: "Bit shifting",
      problems: ["190. Reverse Bits"],
      move: "Shift what you have to the left, then add the next byte." }
  ],
  drills: [
    { id: "training-d1",
      title: "Pick the winner",
      minutes: 2,
      prompt: "Write `int argmax(const float *s, int n)` that returns the index of the biggest score. Test it in `main` and print `OK`.",
      solution: String.raw`#include <stdio.h>

int argmax(const float *s, int n)
{
    int best = 0;
    for (int i = 1; i < n; i++)
        if (s[i] > s[best])
            best = i;
    return best;
}

int main(void)
{
    const float a[] = {1, 5, 2}, b[] = {-3, -9};
    if (argmax(a, 3) == 1 && argmax(b, 2) == 0)
        puts("OK");
    return 0;
}
`,
      tip: "Reflex: start from index 0, not from the number 0. All scores may be negative." },
    { id: "training-d2",
      title: "Shuffle the examples",
      minutes: 3,
      prompt: "Fill an array with 0 to 9 and shuffle it with a seeded generator. Print `OK` if every number is still there exactly once.",
      solution: String.raw`#include <stdio.h>

static unsigned seed = 5;

static unsigned next_random(void)
{
    seed ^= seed << 13;
    seed ^= seed >> 17;
    seed ^= seed << 5;
    return seed;
}

int main(void)
{
    int a[10], seen[10] = {0}, ok = 1;
    for (int i = 0; i < 10; i++)
        a[i] = i;
    for (int i = 9; i > 0; i--) {
        int j = (int)(next_random() % (unsigned)(i + 1));
        int t = a[i];
        a[i] = a[j];
        a[j] = t;
    }
    for (int i = 0; i < 10; i++)
        seen[a[i]]++;
    for (int i = 0; i < 10; i++)
        if (seen[i] != 1)
            ok = 0;
    if (ok)
        puts("OK");
    return 0;
}
`,
      tip: "Reflex: shuffle the order of the examples, and keep each picture with its label." },
    { id: "training-d3",
      title: "Big end first",
      minutes: 2,
      prompt: "Write `unsigned read_be(const unsigned char *h)` that builds a number from 4 bytes, biggest first. Print `OK` when `0 0 8 1` gives 2049.",
      solution: String.raw`#include <stdio.h>

unsigned read_be(const unsigned char *h)
{
    unsigned n = 0;
    for (int i = 0; i < 4; i++)
        n = n << 8 | h[i];
    return n;
}

int main(void)
{
    const unsigned char a[4] = {0, 0, 8, 1}, b[4] = {0, 1, 0, 0};
    if (read_be(a) == 2049 && read_be(b) == 65536)
        puts("OK");
    return 0;
}
`,
      tip: "Reflex: shift by 8, then add the next byte." }
  ]
});
