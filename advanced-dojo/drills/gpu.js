Dojo.drills("gpu", {
  intro: "Kernel thinking is one question: given only my number, what is my job? These drills make the index arithmetic and the file loading automatic.",
  map: [
    { concept: "Turn one number into a row and a column",
      pattern: "Index mapping",
      problems: ["566. Reshape the Matrix", "74. Search a 2D Matrix"],
      move: "Row is `idx / cols`, column is `idx % cols`." },
    { concept: "Compute each answer on its own",
      pattern: "Independent work",
      problems: ["1929. Concatenation of Array", "1920. Build Array from Permutation"],
      move: "If slot `i` needs only the input, any worker can fill it at any time." },
    { concept: "Total in pieces, then combine",
      pattern: "Divide and combine",
      problems: ["53. Maximum Subarray"],
      move: "Give each piece its own summary, then join the summaries." }
  ],
  drills: [
    { id: "gpu-d1",
      title: "Seat number",
      minutes: 2,
      prompt: "Write `int global_index(int block, int per_block, int thread)`. Check two cases and print `OK`.",
      solution: String.raw`#include <stdio.h>

int global_index(int block, int per_block, int thread)
{
    return block * per_block + thread;
}

int main(void)
{
    if (global_index(0, 4, 3) == 3 && global_index(2, 4, 1) == 9)
        puts("OK");
    return 0;
}
`,
      tip: "Reflex: whole blocks before me, plus my place in my block." },
    { id: "gpu-d2",
      title: "Flat and back",
      minutes: 3,
      prompt: "For a 3 by 5 matrix, loop over every flat index, split it into row and column, and check that `r * 5 + c` gives the index back. Print `OK`.",
      solution: String.raw`#include <stdio.h>

int main(void)
{
    const int rows = 3, cols = 5;
    int good = 0;
    for (int idx = 0; idx < rows * cols; idx++) {
        int r = idx / cols, c = idx % cols;
        good += r < rows && c < cols && r * cols + c == idx;
    }
    if (good == rows * cols)
        puts("OK");
    return 0;
}
`,
      tip: "Reflex: divide and take the remainder by the number of columns, not rows." },
    { id: "gpu-d3",
      title: "Round trip through a file",
      minutes: 4,
      prompt: "Write four floats to a file, read them into another array, check the counts returned by `fwrite` and `fread`, and print `OK` if the arrays match.",
      solution: String.raw`#include <stdio.h>
#include <string.h>

int main(void)
{
    const float a[4] = {1.5f, -2.0f, 0.0f, 8.0f};
    float b[4] = {0};

    FILE *f = fopen("drill.bin", "wb");
    if (!f)
        return 1;
    size_t wrote = fwrite(a, sizeof a[0], 4, f);
    fclose(f);

    f = fopen("drill.bin", "rb");
    if (!f)
        return 1;
    size_t got = fread(b, sizeof b[0], 4, f);
    fclose(f);

    if (wrote == 4 && got == 4 && memcmp(a, b, sizeof a) == 0)
        puts("OK");
    return 0;
}
`,
      tip: "Reflex: open in binary mode, check the count, close." }
  ]
});
