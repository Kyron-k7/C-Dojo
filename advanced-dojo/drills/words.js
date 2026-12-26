Dojo.drills("words", {
  intro: "Turning text into numbers is three small moves: find the id, open the row, compare rows. Make them automatic.",
  map: [
    { concept: "Give each thing an id",
      pattern: "Lookup table",
      problems: ["387. First Unique Character in a String"],
      move: "Use the character code as an index into an array." },
    { concept: "Translate and translate back",
      pattern: "Two-way mapping",
      problems: ["205. Isomorphic Strings"],
      move: "Keep a table for each direction." },
    { concept: "Find the closest one",
      pattern: "Running minimum",
      problems: ["1779. Find Nearest Point That Has the Same X or Y Coordinate"],
      move: "Keep the best distance and where it was found." }
  ],
  drills: [
    { id: "words-d1",
      title: "One-hot",
      minutes: 2,
      prompt: "Write `void one_hot(float *v, int n, int id)` that fills `v` with zeros and one 1 at `id`. Test it and print `OK`.",
      solution: String.raw`#include <stdio.h>

void one_hot(float *v, int n, int id)
{
    for (int i = 0; i < n; i++)
        v[i] = i == id ? 1.0f : 0.0f;
}

int main(void)
{
    float v[4] = {9, 9, 9, 9};
    one_hot(v, 4, 2);
    if (v[0] == 0 && v[1] == 0 && v[2] == 1 && v[3] == 0)
        puts("OK");
    return 0;
}
`,
      tip: "Reflex: write every place, not only the 1. Old values must go." },
    { id: "words-d2",
      title: "Character to id table",
      minutes: 3,
      prompt: "For the vocabulary `\"abn\"`, fill an `int to_id[256]` so that `to_id` of a character gives its id, or -1. Print `OK` when your checks pass.",
      solution: String.raw`#include <stdio.h>

int main(void)
{
    const char *vocab = "abn";
    int to_id[256];
    for (int c = 0; c < 256; c++)
        to_id[c] = -1;
    for (int i = 0; vocab[i]; i++)
        to_id[(unsigned char)vocab[i]] = i;
    if (to_id['a'] == 0 && to_id['b'] == 1 && to_id['n'] == 2 && to_id['z'] == -1)
        puts("OK");
    return 0;
}
`,
      tip: "Reflex: cast to `unsigned char` before using a character as an index." },
    { id: "words-d3",
      title: "Nearest row",
      minutes: 3,
      prompt: "Write `int nearest(float e[][2], int n, int id)` that returns the other row closest to row `id`. Print `OK` when your tests pass.",
      solution: String.raw`#include <stdio.h>

int nearest(float e[][2], int n, int id)
{
    int best = -1;
    float best_d = 0.0f;
    for (int i = 0; i < n; i++) {
        float dx = e[i][0] - e[id][0], dy = e[i][1] - e[id][1];
        float d = dx * dx + dy * dy;
        if (i != id && (best < 0 || d < best_d)) {
            best = i;
            best_d = d;
        }
    }
    return best;
}

int main(void)
{
    float e[3][2] = { {2, 6}, {7, 9}, {1, 0} };
    if (nearest(e, 3, 1) == 0 && nearest(e, 3, 2) == 0)
        puts("OK");
    return 0;
}
`,
      tip: "Reflex: skip the row itself, or it always wins." }
  ]
});
