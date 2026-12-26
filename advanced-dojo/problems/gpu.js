Dojo.problems("gpu", [
  { id: "gpu-1", title: "Launch the grid", difficulty: "Easy",
    statement: "Write `int launch(int n, int per_block, int *out)`. Work out how many blocks are needed, run every thread of every block, and let worker `i` set `out[i] = i * i` when `i < n`. Return the number of blocks.",
    examples: [ { input: "n = 10, per_block = 4", output: "returns 3, out = 0 1 4 ... 81" } ],
    constraints: ["`per_block` is at least 1", "Never write past `out[n - 1]`"],
    starter: String.raw`#include <stdio.h>

int launch(int n, int per_block, int *out)
{
    /* TODO: count the blocks, then loop over blocks and threads */
    (void)n; (void)per_block; (void)out;
    return -1;
}

int main(void)
{
    int out[12];
    for (int i = 0; i < 12; i++) out[i] = -7;
    int passed = 0;
    passed += launch(10, 4, out) == 3;
    passed += out[0] == 0 && out[3] == 9 && out[9] == 81;
    passed += out[10] == -7 && out[11] == -7;
    passed += launch(8, 4, out) == 2;
    passed += launch(0, 4, out) == 0;
    printf("Passed %d/5 tests\n", passed);
    return 0;
}`,
    tests: 5,
    hints: [ "Round up with `(n + per_block - 1) / per_block`.", "Inside: `int i = b * per_block + t;` then `if (i < n)`." ],
    solution: String.raw`#include <stdio.h>

int launch(int n, int per_block, int *out)
{
    int blocks = (n + per_block - 1) / per_block;
    for (int b = 0; b < blocks; b++)
        for (int t = 0; t < per_block; t++) {
            int i = b * per_block + t;
            if (i < n)
                out[i] = i * i;
        }
    return blocks;
}

int main(void)
{
    int out[12];
    for (int i = 0; i < 12; i++) out[i] = -7;
    int passed = 0;
    passed += launch(10, 4, out) == 3;
    passed += out[0] == 0 && out[3] == 9 && out[9] == 81;
    passed += out[10] == -7 && out[11] == -7;
    passed += launch(8, 4, out) == 2;
    passed += launch(0, 4, out) == 0;
    printf("Passed %d/5 tests\n", passed);
    return 0;
}`,
    complexity: "O(n + per_block) calls in total",
    explain: "The guard `i < n` is in almost every kernel, because the grid is rounded up to whole blocks."
  },
  { id: "gpu-2", title: "A matrix multiply kernel", difficulty: "Medium",
    statement: "`A` is `n` by `k`, `B` is `k` by `m`, and all matrices are flat arrays. Write `void mm_kernel(int idx, const float *A, const float *B, float *C, int n, int k, int m)`: worker `idx` computes exactly one cell of the `n` by `m` matrix `C`. Workers with `idx >= n * m` do nothing.",
    examples: [ { input: "A = [1 2; 3 4], B = [5; 6], idx = 1", output: "C[1] = 39" } ],
    constraints: ["Write at most one cell", "Do not rely on other workers"],
    starter: String.raw`#include <stdio.h>

void mm_kernel(int idx, const float *A, const float *B, float *C, int n, int k, int m)
{
    /* TODO: find row and column, then one dot product */
    (void)idx; (void)A; (void)B; (void)C; (void)n; (void)k; (void)m;
}

int main(void)
{
    const float A[6] = {1, 2, 3,
                        4, 5, 6};
    const float B[6] = {7, 8,
                        9, 10,
                        11, 12};
    float C[5] = {0, 0, 0, 0, -1};
    int passed = 0;

    mm_kernel(3, A, B, C, 2, 3, 2);          /* one worker alone */
    passed += C[3] == 154 && C[0] == 0;

    for (int i = 7; i >= 0; i--)             /* all of them, backwards */
        mm_kernel(i, A, B, C, 2, 3, 2);
    passed += C[0] == 58;
    passed += C[1] == 64;
    passed += C[2] == 139;
    passed += C[4] == -1;
    printf("Passed %d/5 tests\n", passed);
    return 0;
}`,
    tests: 5,
    hints: [ "Return early if `idx >= n * m`.", "`int r = idx / m, c = idx % m;`", "The dot product uses `A[r * k + p] * B[p * m + c]`." ],
    solution: String.raw`#include <stdio.h>

void mm_kernel(int idx, const float *A, const float *B, float *C, int n, int k, int m)
{
    if (idx >= n * m)
        return;
    int r = idx / m, c = idx % m;
    float s = 0.0f;
    for (int p = 0; p < k; p++)
        s += A[r * k + p] * B[p * m + c];
    C[idx] = s;
}

int main(void)
{
    const float A[6] = {1, 2, 3,
                        4, 5, 6};
    const float B[6] = {7, 8,
                        9, 10,
                        11, 12};
    float C[5] = {0, 0, 0, 0, -1};
    int passed = 0;

    mm_kernel(3, A, B, C, 2, 3, 2);          /* one worker alone */
    passed += C[3] == 154 && C[0] == 0;

    for (int i = 7; i >= 0; i--)             /* all of them, backwards */
        mm_kernel(i, A, B, C, 2, 3, 2);
    passed += C[0] == 58;
    passed += C[1] == 64;
    passed += C[2] == 139;
    passed += C[4] == -1;
    printf("Passed %d/5 tests\n", passed);
    return 0;
}`,
    complexity: "O(k) per worker, O(n * m * k) in total",
    explain: "The number of columns of the result, `m`, turns a flat index into a row and a column."
  },
  { id: "gpu-3", title: "Add up without a race", difficulty: "Hard",
    statement: "Write `long block_sum(const int *a, int n, int per_block, long *partial)`. Block `b` adds its own `per_block` elements (fewer at the end) into `partial[b]`. After all blocks, add the partials and return the total.",
    examples: [ { input: "a = [1..10], per_block = 4", output: "partial = 10, 26, 19 and the total is 55" } ],
    constraints: ["Each block writes only its own slot", "Set the slot yourself; it may hold old junk"],
    starter: String.raw`#include <stdio.h>

long block_sum(const int *a, int n, int per_block, long *partial)
{
    /* TODO: one partial per block, then add the partials */
    (void)a; (void)n; (void)per_block; (void)partial;
    return -1;
}

int main(void)
{
    const int a[] = {1, 2, 3, 4, 5, 6, 7, 8, 9, 10};
    long p[10] = {99, 99, 99, 99, 99, 99, 99, 99, 99, 99};
    int passed = 0;
    passed += block_sum(a, 10, 4, p) == 55;
    passed += p[0] == 10 && p[1] == 26 && p[2] == 19;
    passed += p[3] == 99;
    passed += block_sum(a, 10, 1, p) == 55;
    passed += block_sum(a, 10, 16, p) == 55 && p[0] == 55;
    passed += block_sum(a, 0, 4, p) == 0;
    printf("Passed %d/6 tests\n", passed);
    return 0;
}`,
    tests: 6,
    hints: [ "The number of blocks is `n` divided by `per_block`, rounded up.", "Set `partial[b] = 0;` before adding into it.", "A second loop over the blocks adds the partials together." ],
    solution: String.raw`#include <stdio.h>

long block_sum(const int *a, int n, int per_block, long *partial)
{
    int blocks = (n + per_block - 1) / per_block;
    for (int b = 0; b < blocks; b++) {
        partial[b] = 0;
        for (int t = 0; t < per_block; t++) {
            int i = b * per_block + t;
            if (i < n)
                partial[b] += a[i];
        }
    }
    long total = 0;
    for (int b = 0; b < blocks; b++)
        total += partial[b];
    return total;
}

int main(void)
{
    const int a[] = {1, 2, 3, 4, 5, 6, 7, 8, 9, 10};
    long p[10] = {99, 99, 99, 99, 99, 99, 99, 99, 99, 99};
    int passed = 0;
    passed += block_sum(a, 10, 4, p) == 55;
    passed += p[0] == 10 && p[1] == 26 && p[2] == 19;
    passed += p[3] == 99;
    passed += block_sum(a, 10, 1, p) == 55;
    passed += block_sum(a, 10, 16, p) == 55 && p[0] == 55;
    passed += block_sum(a, 0, 4, p) == 0;
    printf("Passed %d/6 tests\n", passed);
    return 0;
}`,
    complexity: "O(n) work",
    explain: "The blocks could run in any order, or all at once, because they never write the same slot. On a real GPU the threads inside one block must also combine their numbers safely."
  }
]);
