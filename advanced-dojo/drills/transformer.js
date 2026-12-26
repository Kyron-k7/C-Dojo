Dojo.drills("transformer", {
  intro: "A block is a few small moves in a fixed order: norm, talk, add, norm, think, add. These drills make the small moves automatic.",
  map: [
    { concept: "Cut a list into equal slices",
      pattern: "Array chunking",
      problems: ["2016. Maximum Difference Between Increasing Elements", "643. Maximum Average Subarray I"],
      move: "Slice h starts at h * size and stops before (h + 1) * size." },
    { concept: "Keep the old value and add the change",
      pattern: "In-place running update",
      problems: ["1480. Running Sum of 1d Array"],
      move: "Use +=, so nothing you had is lost." },
    { concept: "Rescale a list using its own average",
      pattern: "Two-pass statistics",
      problems: ["1491. Average Salary Excluding the Minimum and Maximum Salary"],
      move: "First pass measures, second pass changes." }
  ],
  drills: [
    { id: "transformer-d1",
      title: "Who plus where",
      minutes: 2,
      prompt: "Write `void seat(float *x, const float *word, const float *pos, int n)` that stores `word[i] + pos[i]`. Test it in `main` and print `OK`.",
      solution: String.raw`#include <stdio.h>

void seat(float *x, const float *word, const float *pos, int n)
{
    for (int i = 0; i < n; i++)
        x[i] = word[i] + pos[i];
}

int main(void)
{
    const float word[] = {1, 2}, pos[] = {10, 20};
    float x[2];
    seat(x, word, pos, 2);
    if (x[0] == 11 && x[1] == 22)
        puts("OK");
    return 0;
}
`,
      tip: "Reflex: embeddings are added, not glued on the end." },
    { id: "transformer-d2",
      title: "Residual",
      minutes: 2,
      prompt: "Write `void residual(float *x, const float *change, int n)`. Run it twice and check that both changes stayed. Print `OK`.",
      solution: String.raw`#include <stdio.h>

void residual(float *x, const float *change, int n)
{
    for (int i = 0; i < n; i++)
        x[i] += change[i];
}

int main(void)
{
    float x[] = {1, 2};
    const float c[] = {3, -2};
    residual(x, c, 2);
    residual(x, c, 2);
    if (x[0] == 7 && x[1] == -2)
        puts("OK");
    return 0;
}
`,
      tip: "Reflex: `x = x + f(x)`." },
    { id: "transformer-d3",
      title: "Count the weights",
      minutes: 3,
      prompt: "One block with `d` numbers per word has four `d` by `d` matrices for attention, one `4d` by `d` and one `d` by `4d` for thinking. Write `int weights(int d)`. Print `OK` if `weights(16)` is 3072.",
      solution: String.raw`#include <stdio.h>

int weights(int d)
{
    int talk = 4 * d * d;
    int think = 4 * d * d + d * 4 * d;
    return talk + think;
}

int main(void)
{
    if (weights(16) == 3072 && weights(1) == 12)
        puts("OK");
    return 0;
}
`,
      tip: "Reflex: a matrix from `a` numbers to `b` numbers has `a * b` weights." }
  ]
});
