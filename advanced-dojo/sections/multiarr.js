Dojo.section({
  id: "multiarr", order: 3, track: "basics",
  title: "Multidimensional Arrays",
  blurb: "A 2D array is an array of arrays laid out row after row: learn the address formula, why functions need the column count, and why loop order matters.",
  quiz: [
    { kind: "predict",
      q: "What does this print (4-byte `int`)?",
      code: String.raw`#include <stdio.h>
int main(void) {
    int a[3][4];
    printf("%zu %zu %zu\n", sizeof a, sizeof a[0], sizeof a[0][0]);
}`,
      opts: ["`12 4 4`", "`48 16 4`", "`48 12 4`", "`8 8 4`"],
      a: 1,
      why: "`a` is 3 rows of 4 ints: 48 bytes. `a[0]` is one row, an array of 4 ints: 16 bytes. `a[0][0]` is one `int`: 4 bytes. `sizeof` does not evaluate, so the uninitialised values do not matter." },
    { kind: "predict",
      q: "What does this print?",
      code: String.raw`#include <stdio.h>
int main(void) {
    int a[2][3] = { {1}, {4, 5} };
    printf("%d %d %d\n", a[0][1], a[1][1], a[1][2]);
}`,
      opts: ["`0 5 0`", "`4 5 0`", "`1 5 0`", "Garbage values"],
      a: 0,
      why: "Each inner brace initialises one row, and missing elements in that row are zeroed. So row 0 is `{1, 0, 0}` and row 1 is `{4, 5, 0}`." },
    { kind: "bug",
      q: "Why does this not compile?",
      code: String.raw`int sum(int a[][], int rows, int cols);`,
      opts: ["A function cannot take a 2D array", "`rows` must come first", "Only the **first** dimension may be omitted; the compiler needs the column count to compute `a[i][j]`", "It should be `int **a`"],
      a: 2,
      why: "To find `a[i][j]` the compiler computes base + (i * COLS + j) * sizeof(int). Without COLS it cannot. Write `int a[][4]`. `int **a` is a different type (a pointer to pointers) and does not match a real 2D array." },
    { kind: "read",
      q: "What is `p` in this declaration?",
      code: String.raw`int m[3][4];
int (*p)[4] = m;`,
      opts: ["An array of 4 pointers to `int`", "A pointer to a whole row: an array of 4 `int`s", "A pointer to a single `int`", "A pointer to the whole 3x4 matrix"],
      a: 1,
      why: "Read it inside out: `*p` is a pointer, `(*p)[4]` points to an array of 4, of `int`. So `p + 1` jumps a whole row (16 bytes). Without the parentheses, `int *p[4]` is an array of 4 pointers." },
    { kind: "eye",
      q: "What does a seasoned programmer notice in this loop over a large `int img[1024][1024]`?",
      code: String.raw`long long sum = 0;
for (int j = 0; j < 1024; j++)
    for (int i = 0; i < 1024; i++)
        sum += img[i][j];`,
      opts: ["`sum` should be `int`", "It walks down columns, jumping 4 KB per step; swap the loops so the inner loop runs along a row", "`img` is too big to index with `int`", "Nothing; loop order never matters"],
      a: 1,
      why: "Rows are contiguous, so `img[i][j]` and `img[i][j+1]` are neighbours, but `img[i+1][j]` is 4096 bytes away. The inner loop should vary the **last** index. Same result, often several times faster because of the cache." },
    { kind: "predict",
      q: "What does this print on a 64-bit PC?",
      code: String.raw`#include <stdio.h>
int main(void) {
    char grid[][6] = { "cat", "horse" };
    const char *list[] = { "cat", "horse" };
    printf("%zu %zu\n", sizeof grid, sizeof list);
}`,
      opts: ["`9 9`", "`12 12`", "`16 16`", "`12 16`"],
      a: 3,
      why: "`grid` is 2 rows of 6 chars: 12 bytes, holding the characters themselves. `list` is 2 pointers of 8 bytes: 16 bytes, while the strings live elsewhere (in read-only memory)." },
    { kind: "concept",
      q: "For `int a[R][C]`, where is `a[i][j]` relative to `&a[0][0]`?",
      opts: ["`(j * R + i) * sizeof(int)` bytes", "`(i + j) * sizeof(int)` bytes", "`(i * C + j) * sizeof(int)` bytes", "`(i * R + j) * sizeof(int)` bytes"],
      a: 2,
      why: "Row-major order: skip `i` full rows of `C` elements, then `j` more elements. Note that `R` never appears, which is exactly why a function parameter can omit the first dimension but not the second." }
  ],
  lesson: [
    { h: "Why 2D arrays exist" },
    { p: "Grids are everywhere: a matrix, an image, a keypad scan table, a display framebuffer, a calibration table indexed by temperature and voltage. C gives you `int m[R][C]`, which reads naturally as rows and columns. Underneath, though, there is no new concept. It is an **array of arrays**: an array of `R` elements, where each element is itself an array of `C` ints." },
    { h: "The mental model: rows laid end to end" },
    { diagram: String.raw`int m[3][4] = { {1,2,3,4}, {5,6,7,8}, {9,10,11,12} };

logical view:            col 0  col 1  col 2  col 3
                 row 0 [   1      2      3      4  ]
                 row 1 [   5      6      7      8  ]
                 row 2 [   9     10     11     12  ]

memory (row-major, 4-byte int, base 0x2000):

 0x2000                  0x2010                  0x2020
 +----+----+----+----+   +----+----+----+----+   +----+----+----+----+
 |  1 |  2 |  3 |  4 |   |  5 |  6 |  7 |  8 |   |  9 | 10 | 11 | 12 |
 +----+----+----+----+   +----+----+----+----+   +----+----+----+----+
 \______ m[0] ______/    \______ m[1] ______/    \______ m[2] ______/
                                   ^
                          m[1][2] = 0x2000 + (1*4 + 2)*4 = 0x2018`,
      caption: "The gaps in the drawing are only for reading. In memory the 12 ints are one contiguous 48-byte block." },
    { p: "C stores 2D arrays in **row-major** order: all of row 0, then all of row 1, and so on. (Fortran and MATLAB are column-major, which is why ported numeric code is sometimes slow in C.)" },
    { h: "The address formula" },
    { p: "For `T a[R][C]`, the element `a[i][j]` lives at `(char *)a + (i * C + j) * sizeof(T)`. Skip `i` whole rows of `C` elements, then `j` more. Two things follow directly:" },
    { list: [
      "The number of rows `R` is never needed to find an element. Only `C` is. That is why `int a[][4]` is legal and `int a[][]` is not.",
      "`a[i]` on its own is a whole row: an `int[4]`. In most expressions it decays to `&a[i][0]`, a pointer to the first int of that row. So you can pass a single row to any function that takes `int *` plus a length."
    ] },
    { table: [
      ["Expression (for `int m[3][4]`)", "Type", "sizeof"],
      ["`m`", "`int[3][4]` (decays to `int (*)[4]`)", "48"],
      ["`m[1]`", "`int[4]` (decays to `int *`)", "16"],
      ["`m[1][2]`", "`int`", "4"],
      ["`&m[1]`", "`int (*)[4]`: pointer to a row", "8 on a PC"],
      ["`m + 1`", "`int (*)[4]`, one row (16 bytes) further", "8 on a PC"],
      ["`&m[0][0] + 6`", "`int *` to the same int as `m[1][2]`", "8 on a PC"]
    ] },
    { h: "Initialisation" },
    { code: String.raw`int a[2][3] = { {1, 2, 3}, {4, 5, 6} };   /* one brace per row */
int b[2][3] = { 1, 2, 3, 4, 5 };          /* flat: fills in order, b[1][2] = 0 */
int c[2][3] = { {1}, {4, 5} };            /* {1,0,0}, {4,5,0} */
int d[][3]  = { {1, 2}, {3}, {4} };       /* rows deduced: 3 rows */
int z[8][8] = {0};                        /* all zero */
int e[3][3] = { [1][1] = 9 };             /* designated: centre only */`,
      caption: "Inner braces map to rows. Only the first dimension can be deduced." },
    { h: "Passing a 2D array to a function" },
    { p: "Like any array, a 2D array decays when passed: it becomes a pointer to its first element. Its first element is a row, so the parameter type is **pointer to an array of C ints**. These three declarations are identical:" },
    { code: String.raw`void print(int a[3][4], int rows);   /* the 3 is ignored */
void print(int a[][4],  int rows);   /* the usual way to write it */
void print(int (*a)[4], int rows);   /* what the compiler really sees */

int m[3][4];
print(m, 3);                         /* m decays to int (*)[4] */`,
      caption: "The column count is part of the type. A 3x5 array will not match without a warning." },
    { p: "Since C99 you can also pass both sizes and use them in the parameter: `void print(int rows, int cols, int a[rows][cols])`. The dimensions must come first. This is a variably-modified type: it allocates nothing, it only tells the compiler how to index. It is optional in C11 and not allowed in C++, so many embedded codebases prefer the flattened form below." },
    { note: "`int **` is not a 2D array. A real `int m[3][4]` contains no pointers at all, just 12 ints. Passing `m` to a function taking `int **` is a type error, and casting it away makes the function read ints as if they were addresses. `int **` is for an array of separately allocated rows (see the Dynamic Allocation section).", kind: "watch" },
    { h: "Flattening to 1D" },
    { p: "Because the layout is just one block, you can treat any `R x C` grid as a 1D array of `R * C` elements and do the index math yourself: `a[i * cols + j]`. This is how you handle sizes known only at run time (a `malloc`ed image), how image libraries and DMA buffers work, and how a function can accept any matrix shape." },
    { code: String.raw`void fill(int *a, int rows, int cols) {
    for (int i = 0; i < rows; i++)
        for (int j = 0; j < cols; j++)
            a[i * cols + j] = i * 10 + j;
}

int m[3][4];
fill(&m[0][0], 3, 4);       /* pass the address of the first int */`,
      caption: "One formula, any shape. `i * cols + j` is the row-major index." },
    { h: "Arrays of strings: 2D char array vs array of pointers" },
    { diagram: String.raw`char grid[3][6] = { "red", "green", "blue" };     (18 bytes, all chars inline)

 +---+---+---+---+---+---+---+---+---+---+---+---+---+---+---+---+---+---+
 | r | e | d |\0 |\0 |\0 | g | r | e | e | n |\0 | b | l | u | e |\0 |\0 |
 +---+---+---+---+---+---+---+---+---+---+---+---+---+---+---+---+---+---+

const char *list[3] = { "red", "green", "blue" };  (3 pointers = 24 bytes on a PC)

 list: +--------+--------+--------+
       |   *    |   *    |   *    |
       +---|----+---|----+---|----+
           v        v        v
         "red"   "green"   "blue"     string literals, read-only memory`,
      caption: "Same strings, two very different layouts." },
    { list: [
      "`char grid[3][6]`: fixed width, wastes the unused tail of short strings, but each row is writable (`strcpy(grid[0], \"pink\")` is fine if it fits).",
      "`const char *list[3]`: each entry is just a pointer, strings can be any length, no wasted bytes, but the literals are read-only. Swapping two entries swaps two pointers, not the characters.",
      "`main`'s `char *argv[]` is the array-of-pointers form."
    ] },
    { h: "Loop order and the cache" },
    { p: "The CPU fetches memory in cache lines (64 bytes on a PC). Walking along a row touches neighbouring bytes, so one fetch serves 16 ints. Walking down a column jumps a whole row each step and can miss the cache every time. The rule: the **innermost** loop should vary the **last** index." },
    { code: String.raw`/* good: inner loop walks along a row, addresses go +4, +4, +4 ... */
for (int i = 0; i < R; i++)
    for (int j = 0; j < C; j++)
        sum += m[i][j];

/* slow on big arrays: addresses go +C*4 each step */
for (int j = 0; j < C; j++)
    for (int i = 0; i < R; i++)
        sum += m[i][j];`,
      caption: "Same answer, very different speed once the array is bigger than the cache." },
    { note: "When you read `a[i][j]`, check which variable the inner loop changes. `i` outer, `j` inner is the natural order. If you see it reversed, either the author needed column order on purpose (a column sum, say) or it is a performance bug. Also check `i < rows` and `j < cols` are not swapped: with a non-square matrix that is a silent out-of-bounds read.", kind: "eye" },
    { note: "Common traps: writing `int a[][]` in a parameter; passing a 2D array as `int **`; swapping rows and cols in a non-square loop; assuming `a[0][4]` is an error (it is the same memory as `a[1][0]`, but formally out of bounds of row 0, so the compiler may misbehave); and `sizeof` on a 2D parameter, which gives the size of a row pointer.", kind: "watch" },
    { h: "On the STM32" },
    { note: "2D arrays show up as lookup tables and framebuffers. A 5x7 font is `static const uint8_t font[96][5]` (one row of 5 column bytes per ASCII character), placed in flash by `const`. A 128x64 SSD1306 OLED buffer is `uint8_t fb[8][128]`: 8 pages of 128 bytes, one bit per pixel, and `fb[page]` is exactly the 128-byte block you send over I2C or SPI in one transfer, because each row is contiguous. A keypad scan stores `uint8_t keys[4][4]`. On a Cortex-M4 there is no data cache by default, but the row-major rule still matters for DMA: only a row is contiguous, so only a row can be sent in one burst.", kind: "embedded" },
    { note: "A 2D array is an array of rows stored back to back (row-major). `a[i][j]` is at `(i * C + j) * sizeof(T)`: only the column count is needed, so parameters are `int a[][C]`, which really means `int (*a)[C]`. `int **` is a different thing. Flatten with `i * cols + j` for run-time shapes. `char grid[R][W]` stores characters; `const char *list[R]` stores pointers. Inner loop on the last index.", kind: "remember" },

    { h: "Level project" },
    { p: "**Goal:** build a small cinema booking board with arrays. It has 4 rows of 6 seats. `.` is free and `X` is taken. Use fixed bookings in `main`, not typed input." },
    { list: [
      "Make `char seats[4][6]` and fill it with `.` using two loops.",
      "Write `show` to print the grid, one row per line.",
      "Write `book(row, col)`. Refuse a seat outside the grid or already taken.",
      "Count the free seats in each row and print them.",
      "Find the first row that has 3 free seats side by side."
    ] },
    { diagram: String.raw`book 0 0: ok
book 0 1: ok
book 0 1: taken
book 9 0: no such seat
XX....
......
......
......
free per row: 4 6 6 6
first 3 together: row 0, seat 2`,
      caption: "A sample run. Rows and seats are counted from 0." }
  ],
  task: {
    title: "Matrix toolkit",
    goal: "You will build a 3x4 matrix, prove the row-major address formula with byte offsets, write functions that take `int m[][COLS]`, compute row and column sums, walk the matrix as a flat 1D array, and compare a 2D char array with its sizes. This trains the layout, the parameter syntax, and both loop orders.",
    steps: [
      "Print `sizeof m` and `sizeof m[0]`. Then print the byte offset of `m[1][2]` from `&m[0][0]` (cast both to `char *` and subtract, print with `%td`) and the matching flat index.",
      "Write `print_matrix(int m[][COLS], int rows)` printing each element with `%3d`.",
      "Write `row_sums` and `col_sums`. For column sums the inner loop must go down a column; that is fine here because the array is tiny.",
      "Write `print_flat(const int *a, int count)` and call it with `&m[0][0]` and `ROWS * COLS`.",
      "Print the three colour names from `char names[3][6]` and `sizeof names`."
    ],
    starter: String.raw`#include <stdio.h>
#include <stddef.h>

#define ROWS 3
#define COLS 4

static void print_matrix(int m[][COLS], int rows)
{
    /* TODO: rows of %3d, then a newline */
    (void)m; (void)rows;
}

static void row_sums(int m[][COLS], int rows, int out[])
{
    /* TODO */
    (void)m; (void)rows; (void)out;
}

static void col_sums(int m[][COLS], int rows, int out[])
{
    /* TODO */
    (void)m; (void)rows; (void)out;
}

static void print_flat(const int *a, int count)
{
    /* TODO: "flat: 1 2 3 ..." */
    (void)a; (void)count;
}

int main(void)
{
    int m[ROWS][COLS] = { {1, 2, 3, 4}, {5, 6, 7, 8}, {9, 10, 11, 12} };
    char names[3][6] = { "red", "green", "blue" };
    int rs[ROWS] = {0}, cs[COLS] = {0};

    /* TODO: sizes and the offset of m[1][2] */
    print_matrix(m, ROWS);
    row_sums(m, ROWS, rs);
    col_sums(m, ROWS, cs);
    /* TODO: print rs and cs */
    print_flat(&m[0][0], ROWS * COLS);
    /* TODO: print the names and sizeof names */
    (void)names;
    return 0;
}`,
    expected: String.raw`sizeof m = 48, sizeof m[0] = 16
offset of m[1][2] = 24 bytes (flat index 6)
  1  2  3  4
  5  6  7  8
  9 10 11 12
row sums: 10 26 42
col sums: 15 18 21 24
flat: 1 2 3 4 5 6 7 8 9 10 11 12
names: red green blue (sizeof names = 18)`,
    hints: [
      "`ptrdiff_t off = (char *)&m[1][2] - (char *)&m[0][0];` gives bytes. Divide by `sizeof(int)` for the flat index, which should equal `1 * COLS + 2`.",
      "Row sums: `out[i] += m[i][j]` with `i` outer. Column sums: `out[j] += m[i][j]`; you can keep the same loop order and only change which slot you add to.",
      "`names[i]` is a `char[6]` row that decays to `char *`, so `printf(\"%s\", names[i])` prints it."
    ],
    solution: String.raw`#include <stdio.h>
#include <stddef.h>

#define ROWS 3
#define COLS 4

static void print_matrix(int m[][COLS], int rows)
{
    for (int i = 0; i < rows; i++) {
        for (int j = 0; j < COLS; j++)
            printf("%3d", m[i][j]);
        printf("\n");
    }
}

static void row_sums(int m[][COLS], int rows, int out[])
{
    for (int i = 0; i < rows; i++)
        for (int j = 0; j < COLS; j++)
            out[i] += m[i][j];
}

static void col_sums(int m[][COLS], int rows, int out[])
{
    for (int i = 0; i < rows; i++)          /* still row-major order */
        for (int j = 0; j < COLS; j++)
            out[j] += m[i][j];
}

static void print_flat(const int *a, int count)
{
    printf("flat:");
    for (int k = 0; k < count; k++)
        printf(" %d", a[k]);
    printf("\n");
}

static void print_list(const char *label, const int a[], int n)
{
    printf("%s:", label);
    for (int i = 0; i < n; i++)
        printf(" %d", a[i]);
    printf("\n");
}

int main(void)
{
    int m[ROWS][COLS] = { {1, 2, 3, 4}, {5, 6, 7, 8}, {9, 10, 11, 12} };
    char names[3][6] = { "red", "green", "blue" };
    int rs[ROWS] = {0}, cs[COLS] = {0};

    printf("sizeof m = %zu, sizeof m[0] = %zu\n", sizeof m, sizeof m[0]);
    ptrdiff_t off = (char *)&m[1][2] - (char *)&m[0][0];
    printf("offset of m[1][2] = %td bytes (flat index %td)\n",
           off, off / (ptrdiff_t)sizeof(int));

    print_matrix(m, ROWS);
    row_sums(m, ROWS, rs);
    col_sums(m, ROWS, cs);
    print_list("row sums", rs, ROWS);
    print_list("col sums", cs, COLS);
    print_flat(&m[0][0], ROWS * COLS);

    printf("names: %s %s %s (sizeof names = %zu)\n",
           names[0], names[1], names[2], sizeof names);
    return 0;
}`,
    explain: "The offset line proves the formula: `m[1][2]` is (1 * 4 + 2) * 4 = 24 bytes from the start, flat index 6. The helpers take `int m[][COLS]`, which the compiler treats as `int (*m)[COLS]`; only the column count is part of the type, so `rows` must be passed separately. `col_sums` keeps the cache-friendly row-major loop and just accumulates into `out[j]` instead of `out[i]`, a trick pros use to avoid column-order walks. `print_flat` receives `&m[0][0]`, a plain `int *`, and reads the 12 ints in storage order, which is exactly row by row. Finally `names` is 3 rows of 6 chars, 18 bytes holding the characters themselves; `names[i]` decays to a `char *` that `%s` can print."
  }
});
