Dojo.section({
  id: "gpu", order: 12, track: "ai",
  title: "GPU kernels and GPT-2",
  blurb: "Write one small function and let thousands of workers run it, each with its own number. Practise the idea in plain C, then see how real GPT-2 weights come out of a file.",
  quiz: [
    { kind: "concept",
      q: "What is a GPU **kernel**?",
      opts: ["The chip's cooling system", "One function that many threads run, each with its own index", "A file that holds the weights", "The first line of a C program"],
      a: 1,
      why: "You write the work for one worker. The GPU starts many workers running that same function." },
    { kind: "predict",
      q: "Blocks hold 4 threads. What number does thread 1 of block 2 get?",
      code: String.raw`#include <stdio.h>
int main(void) {
    int block = 2, per_block = 4, thread = 1;
    printf("%d\n", block * per_block + thread);
}`,
      opts: ["`7`", "`3`", "`6`", "`9`"],
      a: 3,
      why: "Two whole blocks of 4 come first (8 workers), then one more step: `2 * 4 + 1 = 9`." },
    { kind: "bug",
      q: "`y` has `n` elements and `n` is 10. The grid runs 3 blocks of 4 threads. What is wrong?",
      code: String.raw`void kernel(int i, int n, float *y) {
    (void)n;
    y[i] = 1.0f;
}`,
      opts: ["Workers 10 and 11 write past the end; it needs `if (i < n)`", "A kernel cannot take a pointer", "`1.0f` should be `1`", "Three blocks are too few"],
      a: 0,
      why: "3 x 4 = 12 workers but only 10 slots. The extra workers must do nothing." },
    { kind: "concept",
      q: "A thousand workers each do `total += x[i]` on the same `total`. What happens?",
      opts: ["The GPU queues them and the answer is right", "Only the first worker is allowed", "They race, so additions can be lost", "It runs out of memory"],
      a: 2,
      why: "It is the same data race as with threads. Sum in pieces into separate slots, or use atomic operations made for this." },
    { kind: "read",
      q: "A flat index in a matrix with `cols` columns. What are `r` and `c`?",
      code: String.raw`int r = idx / cols;
int c = idx % cols;`,
      opts: ["The size of the matrix", "The row and column of cell `idx`", "The number of blocks and threads", "The previous and next cells"],
      a: 1,
      why: "Division counts the whole rows before it. The remainder is how far along the row it is." },
    { kind: "eye",
      q: "A program loads weights with this. What would a careful programmer add?",
      code: String.raw`float *w = malloc(n * sizeof *w);
fread(w, sizeof *w, n, f);`,
      opts: ["A `printf` of every weight", "A cast on `malloc`", "A second `fread`", "Checks that `malloc` worked and `fread` returned `n`"],
      a: 3,
      why: "A short or wrong file would leave garbage in the weights, and the model would fail silently." },
    { kind: "concept",
      q: "About how many parameters does GPT-2 small have?",
      opts: ["About 124 million", "About 124 thousand", "About 12 million", "About 124 billion"],
      a: 0,
      why: "Around 124 million. At 4 bytes each that is close to half a gigabyte of floats." }
  ],
  lesson: [
    { h: "1. A thousand workers, one instruction sheet" },
    { p: "A teacher hands the same worksheet to a whole stadium. It says: **take your seat number and solve that question**. Nobody needs a personal instruction. A GPU works like this: thousands of small workers, one function, one number each." },
    { code: String.raw`#include <stdio.h>

static void kernel(int i, const int *in, int *out) {   /* one worker's job */
    out[i] = in[i] * 10;
}

int main(void) {
    int in[6] = {1, 2, 3, 4, 5, 6}, out[6];
    for (int i = 0; i < 6; i++)      /* pretend GPU: one call per worker */
        kernel(i, in, out);
    for (int i = 0; i < 6; i++) printf("%d ", out[i]);
    printf("\n");
}`,
      caption: "Guess the output. The loop stands in for the GPU, which runs many workers at the same time." },
    { note: "**Your turn:** make worker `i` store `in[5 - i]`. What does `out` look like?" },
    { p: "The function is called a **kernel**, and each worker is a **thread**." },

    { h: "2. Rows of seats" },
    { p: "The stadium is split into sections of equal size. Your number in the whole stadium is: the sections before yours, times the section size, plus your seat. The last section may have empty seats, and those people must do nothing." },
    { code: String.raw`#include <stdio.h>
int main(void) {
    int n = 10, per_block = 4;
    int blocks = (n + per_block - 1) / per_block;      /* round up */
    for (int b = 0; b < blocks; b++) {
        printf("block %d:", b);
        for (int t = 0; t < per_block; t++) {
            int i = b * per_block + t;
            if (i < n) printf(" %d", i);
            else       printf(" idle");
        }
        printf("\n");
    }
}`,
      caption: "Guess how many blocks and how many idle workers there are." },
    { note: "**Your turn:** set `n` to 17. Guess the blocks and idle workers again." },
    { p: "All the blocks together are the **grid**. Inside a CUDA kernel these numbers are called `blockIdx.x`, `blockDim.x` and `threadIdx.x`." },

    { h: "3. Nobody waits for a turn" },
    { p: "The workers may finish in any order. So a worker must never need the answer of the worker before it. A good test: run your pretend GPU **backwards**. The answer must not change." },
    { code: String.raw`#include <stdio.h>
int main(void) {
    int a[5] = {1, 1, 1, 1, 1};
    int good[5], bad[5] = {1, 0, 0, 0, 0};
    for (int i = 4; i >= 0; i--) good[i] = a[i] * 2;
    for (int i = 4; i >= 1; i--) bad[i] = bad[i - 1] + a[i];
    printf("good:");
    for (int i = 0; i < 5; i++) printf(" %d", good[i]);
    printf("\nbad: ");
    for (int i = 0; i < 5; i++) printf(" %d", bad[i]);
    printf("\n");
}`,
      caption: "bad wants a running total. Run forwards it works; backwards it falls apart." },
    { note: "**Your turn:** flip the `bad` loop to run forwards and compare." },
    { p: "To add up a list, give each block its own slot, let it total its own piece, then add the slots. This is called a **reduction**." },

    { h: "4. One worker per cell" },
    { p: "For a matrix multiply, give every cell of the answer its own worker. The worker finds its row and column, then does one dot product. It writes one cell and nothing else." },
    { code: String.raw`#include <stdio.h>
int main(void) {
    float A[2][2] = {{1, 2}, {3, 4}}, B[2][2] = {{5, 6}, {7, 8}}, C[2][2];
    for (int idx = 0; idx < 4; idx++) {      /* four workers */
        int r = idx / 2, c = idx % 2;
        float s = 0;
        for (int k = 0; k < 2; k++) s += A[r][k] * B[k][c];
        C[r][c] = s;
    }
    printf("%.0f %.0f\n%.0f %.0f\n", C[0][0], C[0][1], C[1][0], C[1][1]);
}`,
      caption: "Work out the top left cell by hand before running." },
    { note: "**Your turn:** make `B` the identity matrix {{1, 0}, {0, 1}}. What should `C` become?" },

    { h: "5. The same ideas in CUDA (read only)" },
    { p: "These two blocks are **not** plain C. They need an **NVIDIA GPU** and NVIDIA's compiler, **nvcc**. Read them and spot what you already know. You do not need to run them for this level." },
    { code: String.raw`/* CUDA: needs an NVIDIA GPU and nvcc. gcc cannot build this. */
__global__ void saxpy(int n, float a, const float *x, float *y)
{
    int i = blockIdx.x * blockDim.x + threadIdx.x;
    if (i < n)
        y[i] = a * x[i] + y[i];
}

void run(int n, const float *x_gpu, float *y_gpu)
{
    int per_block = 256;
    int blocks = (n + per_block - 1) / per_block;
    saxpy<<<blocks, per_block>>>(n, 2.0f, x_gpu, y_gpu);
}`,
      caption: "CUDA, needs an NVIDIA GPU and nvcc. __global__ marks a kernel. The <<<blocks, threads>>> part is the launch: your two loops." },
    { code: String.raw`/* CUDA: needs an NVIDIA GPU and nvcc. gcc cannot build this. */
__global__ void matmul(int n, const float *A, const float *B, float *C)
{
    int r = blockIdx.y * blockDim.y + threadIdx.y;
    int c = blockIdx.x * blockDim.x + threadIdx.x;
    if (r < n && c < n) {
        float s = 0.0f;
        for (int k = 0; k < n; k++)
            s += A[r * n + k] * B[k * n + c];
        C[r * n + c] = s;
    }
}`,
      caption: "CUDA, needs an NVIDIA GPU and nvcc. A two-dimensional grid gives each worker a row and a column. Real libraries are far more tuned than this." },
    { note: "A GPU has its **own memory**. Data is copied in (with `cudaMemcpy`), worked on, and copied back. The pointers above must point into GPU memory." },

    { h: "6. Weights live in a file" },
    { p: "A recipe book on a shelf is just pages until you know which page holds what. A weight file is a long row of bytes. A small **header** at the front says what follows: a magic number to prove it is your kind of file, then the sizes. Then the floats." },
    { code: String.raw`#include <stdint.h>
#include <stdio.h>

int main(void) {
    uint32_t head[2] = {2, 3};                 /* rows, columns */
    float w[6] = {1, 2, 3, 4, 5, 6};
    FILE *f = fopen("small.bin", "wb");
    if (!f) return 1;
    size_t wrote = fwrite(head, sizeof head[0], 2, f) + fwrite(w, sizeof w[0], 6, f);
    fclose(f);

    uint32_t h2[2];
    float r[6] = {0};
    f = fopen("small.bin", "rb");
    if (!f) return 1;
    size_t got = fread(h2, sizeof h2[0], 2, f) + fread(r, sizeof r[0], 6, f);
    fclose(f);

    printf("wrote %zu, read %zu\n", wrote, got);
    printf("%u x %u, last = %.0f, bytes = %zu\n", (unsigned)h2[0], (unsigned)h2[1], r[5], sizeof head + sizeof w);
}`,
      caption: "Guess the number of bytes first: two 4-byte integers and six 4-byte floats." },
    { note: "**Your turn:** print `h2[1]` first and `h2[0]` second. The floats did not change, only what you think they mean." },

    { h: "7. How big is GPT-2?" },
    { p: "Count the knobs. GPT-2 small knows 50257 tokens, reads up to 1024 of them, describes each with 768 numbers, and has 12 layers." },
    { code: String.raw`#include <stdio.h>
int main(void) {
    long vocab = 50257, context = 1024, width = 768, layers = 12;
    long tables = vocab * width + context * width;       /* token + position */
    long norm = 2 * width;                               /* one layer norm  */
    long attn = (width * 3 * width + 3 * width) + (width * width + width);
    long mlp = (width * 4 * width + 4 * width) + (4 * width * width + width);
    long total = tables + layers * (2 * norm + attn + mlp) + norm;
    printf("%ld parameters\n", total);
    printf("%ld bytes as floats\n", total * 4);
}`,
      caption: "Guess first: thousands, millions or billions?" },
    { note: "**Your turn:** set `layers` to 1. Which part is now the biggest?" },
    { p: "That is about **124 million** parameters, close to half a gigabyte. Your loader does the same moves as above: read the header, work out each table's size, `fread` it into the right place. Real GPT-2 checkpoints come in other formats, so a small script converts them first. Some store certain matrices turned on their side, and the loader or converter must transpose them." },

    { h: "8. Where to go next" },
    { p: "Your level 10 model is a tiny GPT. It is **not** GPT-2. To get from one to the other you also need a proper tokenizer, a loader for the big weights, much faster math, a lot of memory, and for training, a large amount of text and GPU time." },
    { list: [
      "**llm.c** by Andrej Karpathy (github.com/karpathy/llm.c): GPT-2 **training** in C and CUDA. Read `train_gpt2.c` first: it is the CPU version of the same model. The `.cu` files are the GPU versions.",
      "**llama2.c** by Andrej Karpathy (github.com/karpathy/llama2.c): **inference** (running a trained model) in one C file, `run.c`. It runs Llama 2 style models, not GPT-2, and includes very small ones that run on a laptop."
    ] },
    { p: "Open them and hunt for things you know: matrix multiply, softmax, attention, `fread`, and loops that a kernel could replace." }
  ],
  task: {
    title: "Save the weights, load them, run a kernel",
    goal: "You will write a weight file, read it back while checking it, then compute a layer's output with one pretend GPU worker per row.",
    steps: [
      "Finish `save_weights`: write the magic number, the two sizes, then the floats.",
      "Finish `load_weights`: reject a file with the wrong magic, wrong sizes or too few floats.",
      "Finish `kernel`: worker `i` computes `out[i]`, the dot product of row `i` with `x`."
    ],
    starter: String.raw`#include <stdint.h>
#include <stdio.h>

#define ROWS 3
#define COLS 4
#define MAGIC 0x57474854u

static int save_weights(const char *path, const float *w)
{
    /* TODO 1: write MAGIC, ROWS, COLS, then ROWS*COLS floats. Return 1 if all of it worked */
    (void)path; (void)w;
    return 0;
}

static int load_weights(const char *path, float *w)
{
    /* TODO 2: read the header, check it, read the floats. Return 1 only if all is well */
    (void)path; (void)w;
    return 0;
}

static void kernel(int i, const float *w, const float *x, float *out)
{
    /* TODO 3: out[i] = row i of w times x. Do nothing if i >= ROWS */
    (void)i; (void)w; (void)x; (void)out;
}

int main(void)
{
    const float trained[ROWS * COLS] = {
        1.0f,  0.0f, 0.0f, 0.0f,
        0.5f,  0.5f, 0.5f, 0.5f,
        0.0f, -1.0f, 0.0f, 1.0f,
    };
    const float x[COLS] = {1, 2, 3, 4};
    float w[ROWS * COLS] = {0}, out[ROWS] = {0};

    printf("saved: %s\n", save_weights("tiny_weights.bin", trained) ? "yes" : "no");

    int ok = load_weights("tiny_weights.bin", w);
    printf("loaded: %d x %d\n", ok ? ROWS : 0, ok ? COLS : 0);

    for (int i = 0; i < 4; i++)          /* one block of 4 workers */
        kernel(i, w, x, out);
    printf("out: %g %g %g\n", out[0], out[1], out[2]);

    FILE *f = fopen("bad_weights.bin", "wb");
    if (!f)
        return 1;
    fputs("this is not a weight file", f);
    fclose(f);
    printf("bad file rejected: %s\n", load_weights("bad_weights.bin", w) ? "no" : "yes");
    return 0;
}
`,
    expected: String.raw`saved: yes
loaded: 3 x 4
out: 1 5 2
bad file rejected: yes`,
    hints: [
      "Put the header in an array: `uint32_t head[3] = {MAGIC, ROWS, COLS};` and open with `\"wb\"`.",
      "`fwrite` and `fread` return how many items they handled. Compare with 3 and `ROWS * COLS`, and close the file on every path.",
      "In the kernel: `if (i >= ROWS) return;` then add `w[i * COLS + c] * x[c]` for every column."
    ],
    solution: String.raw`#include <stdint.h>
#include <stdio.h>

#define ROWS 3
#define COLS 4
#define MAGIC 0x57474854u

static int save_weights(const char *path, const float *w)
{
    FILE *f = fopen(path, "wb");
    if (!f)
        return 0;
    const uint32_t head[3] = {MAGIC, ROWS, COLS};
    int ok = fwrite(head, sizeof head[0], 3, f) == 3
          && fwrite(w, sizeof *w, ROWS * COLS, f) == ROWS * COLS;
    if (fclose(f) != 0)
        ok = 0;
    return ok;
}

static int load_weights(const char *path, float *w)
{
    FILE *f = fopen(path, "rb");
    if (!f)
        return 0;
    uint32_t head[3];
    int ok = fread(head, sizeof head[0], 3, f) == 3
          && head[0] == MAGIC && head[1] == ROWS && head[2] == COLS
          && fread(w, sizeof *w, ROWS * COLS, f) == ROWS * COLS;
    fclose(f);
    return ok;
}

static void kernel(int i, const float *w, const float *x, float *out)
{
    if (i >= ROWS)
        return;
    float s = 0.0f;
    for (int c = 0; c < COLS; c++)
        s += w[i * COLS + c] * x[c];
    out[i] = s;
}

int main(void)
{
    const float trained[ROWS * COLS] = {
        1.0f,  0.0f, 0.0f, 0.0f,
        0.5f,  0.5f, 0.5f, 0.5f,
        0.0f, -1.0f, 0.0f, 1.0f,
    };
    const float x[COLS] = {1, 2, 3, 4};
    float w[ROWS * COLS] = {0}, out[ROWS] = {0};

    printf("saved: %s\n", save_weights("tiny_weights.bin", trained) ? "yes" : "no");

    int ok = load_weights("tiny_weights.bin", w);
    printf("loaded: %d x %d\n", ok ? ROWS : 0, ok ? COLS : 0);

    for (int i = 0; i < 4; i++)          /* one block of 4 workers */
        kernel(i, w, x, out);
    printf("out: %g %g %g\n", out[0], out[1], out[2]);

    FILE *f = fopen("bad_weights.bin", "wb");
    if (!f)
        return 1;
    fputs("this is not a weight file", f);
    fclose(f);
    printf("bad file rejected: %s\n", load_weights("bad_weights.bin", w) ? "no" : "yes");
    return 0;
}
`,
    explain: "This is the shape of running any model: check the file, load the numbers, run kernels over them. A GPT repeats it with many more tables and many more kernels."
  }
});
