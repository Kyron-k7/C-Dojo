Dojo.section({
  id: "speed", order: 11, track: "ai",
  title: "Making it fast",
  blurb: "Same answer, less waiting. Time your code, let the compiler help, reuse nearby memory, do four numbers at once, and share the work between threads.",
  quiz: [
    { kind: "concept",
      q: "You changed your code to make it faster. What should you do first?",
      opts: ["Assume it is faster, it looks shorter", "Count the lines again", "Time both versions and check they give the same answer", "Delete the old version"],
      a: 2,
      why: "Guesses about speed are often wrong. Measure both, and check the answer did not change." },
    { kind: "concept",
      q: "In `gcc -O3 slow.c -o fast`, what does `-O3` ask for?",
      opts: ["The compiler to work harder at making the program quick", "Three threads", "Three tries at compiling", "Extra error checks while the program runs"],
      a: 0,
      why: "`-O` is for optimise. `-O2` is the usual choice; `-O3` tries more tricks, such as more vector code." },
    { kind: "eye",
      q: "Both loops add the same numbers from `float m[1000][1000]`. Which is usually faster, and why?",
      code: String.raw`/* A */ for (i) for (j) s += m[i][j];
/* B */ for (j) for (i) s += m[i][j];`,
      opts: ["B, because `j` goes first", "A, because it walks memory in order", "Neither, they can never differ", "B, because it does fewer additions"],
      a: 1,
      why: "A row sits side by side in memory. A walks along it, so the numbers already fetched get used. B jumps a whole row each step." },
    { kind: "predict",
      q: "What does this print?",
      code: String.raw`#include <stdio.h>
typedef float v4 __attribute__((vector_size(16)));
int main(void) {
    v4 a = {1, 2, 3, 4};
    v4 b = {10, 10, 10, 10};
    v4 c = a * b;
    printf("%.0f %.0f\n", c[0], c[3]);
}`,
      opts: ["`10 10`", "`11 14`", "`100 100`", "`10 40`"],
      a: 3,
      why: "The `*` works lane by lane: lane 0 is `1 * 10`, lane 3 is `4 * 10`." },
    { kind: "bug",
      q: "Four threads run this and `total` comes out different on each run. Why?",
      code: String.raw`static long total = 0;
static void *work(void *arg) {
    for (int i = 0; i < 1000000; i++)
        total++;
    return arg;
}`,
      opts: ["`total` must be an `int`", "The loop is too long for a thread", "All threads change one variable at once: a data race", "The function must not return `arg`"],
      a: 2,
      why: "`total++` is read, add, write. Two threads can read the same old value and one update is lost. Give each thread its own total, then add them after joining." },
    { kind: "concept",
      q: "What does `pthread_join` do?",
      opts: ["Starts a new thread", "Waits until that thread has finished", "Glues two arrays together", "Stops a thread immediately"],
      a: 1,
      why: "Only after the join is it safe to use what the thread made." },
    { kind: "read",
      q: "Each thread runs this with its own `first` and `last`. Why is it safe without a lock?",
      code: String.raw`for (int i = first; i < last; i++)
    for (int k = 0; k < N; k++)
        for (int j = 0; j < N; j++)
            C[i][j] += A[i][k] * B[k][j];`,
      opts: ["Each thread writes only its own rows of `C`; `A` and `B` are only read", "`C` is too big to clash", "Multiplication cannot race", "The loop over `k` acts as a lock"],
      a: 0,
      why: "A race needs two threads touching the same memory with at least one writing. No two threads write the same row." }
  ],
  lesson: [
    { h: "1. Use a stopwatch" },
    { p: "You think the new road to school is quicker. You only **know** after timing both. A program has a stopwatch too: read the clock, do the work, read it again. Run it a few times, because the computer is busy with other things and the number wobbles." },
    { code: String.raw`#include <stdio.h>
#include <time.h>

static double now(void) {
    struct timespec t;
    clock_gettime(CLOCK_MONOTONIC, &t);
    return t.tv_sec + t.tv_nsec * 1e-9;
}

int main(void) {
    double start = now();
    unsigned sum = 0;
    for (unsigned i = 0; i < 100000000u; i++)
        sum += i ^ (i >> 3);
    double stop = now();
    printf("sum %u took %.3f seconds\n", sum, stop - start);
}`,
      caption: "Guess the time, then run it. Compile with -D_POSIX_C_SOURCE=200809L so the clock is available." },
    { note: "**Your turn:** make the loop ten times shorter. Does the time shrink about ten times?" },
    { p: "Timing a piece of work to compare versions is called **benchmarking**." },

    { h: "2. Ask the compiler to try harder" },
    { p: "The same recipe can be cooked step by step, or by a cook who gets everything ready first. By default gcc translates your code plainly. With `-O2` it tidies and speeds it up. With `-O3` it tries even harder." },
    { code: String.raw`gcc -O0 work.c -o slow
gcc -O2 work.c -o quick
gcc -O3 work.c -o quicker`,
      caption: "Terminal commands. Build the stopwatch program three ways and compare." },
    { note: "**Your turn:** delete the printing of `sum` and build with `-O2`. The compiler may throw the whole loop away, because nobody uses the result. Always print or check what you computed." },
    { p: "These are the compiler's **optimisation levels**." },

    { h: "3. Walk along the shelf" },
    { p: "Fetching a book from the library also brings back the books beside it. Read those next and it costs nothing. Memory works the same way: it arrives in small chunks, kept in a fast store called the **cache**." },
    { code: String.raw`#include <stdio.h>
#include <time.h>
#define N 4000
static float m[N][N];

static double now(void) {
    struct timespec t;
    clock_gettime(CLOCK_MONOTONIC, &t);
    return t.tv_sec + t.tv_nsec * 1e-9;
}

int main(void) {
    for (int i = 0; i < N; i++)
        for (int j = 0; j < N; j++) m[i][j] = 1.0f;

    double a = 0, b = 0, t0 = now();
    for (int i = 0; i < N; i++)
        for (int j = 0; j < N; j++) a += m[i][j];
    double t1 = now();
    for (int j = 0; j < N; j++)
        for (int i = 0; i < N; i++) b += m[i][j];
    double t2 = now();

    printf("rows first:    %.0f in %.3f s\n", a, t1 - t0);
    printf("columns first: %.0f in %.3f s\n", b, t2 - t1);
}`,
      caption: "Same numbers, same total. Guess which order wins on your machine." },
    { note: "**Your turn:** change `N` to 100. Everything now fits in the cache, so what happens to the gap?" },
    { p: "Using memory that is close to what you just used is called **locality**." },

    { h: "4. Work on one tile at a time" },
    { p: "Painting a huge floor, you keep the paint beside you and finish one square before moving on. **Tiling** cuts a big matrix into small blocks, so each block stays in the cache while you use it." },
    { code: String.raw`#include <stdio.h>
#define N 8
#define T 4
int main(void) {
    int order[N][N], step = 0;
    for (int ii = 0; ii < N; ii += T)          /* which tile row    */
        for (int jj = 0; jj < N; jj += T)      /* which tile column */
            for (int i = ii; i < ii + T; i++)  /* inside the tile   */
                for (int j = jj; j < jj + T; j++)
                    order[i][j] = step++;
    for (int i = 0; i < N; i++) {
        for (int j = 0; j < N; j++) printf("%3d", order[i][j]);
        printf("\n");
    }
}`,
      caption: "The numbers show the order of the visits. Guess where 16 lands." },
    { note: "**Your turn:** set `T` to 2 and guess the picture first." },
    { p: "This is also called **blocking**. It changes the order of the work, not the answer (for floats, the last digits can differ when additions are reordered)." },

    { h: "5. Four at once" },
    { p: "A stamp with four heads prints four stars in one press. Your processor has wide boxes that hold four floats and add or multiply them all in one go. GCC lets you name such a box and use plain `+` and `*` on it." },
    { code: String.raw`#include <stdio.h>
#include <string.h>

typedef float v4 __attribute__((vector_size(16)));   /* 16 bytes = 4 floats */

int main(void) {
    float x[8] = {1, 2, 3, 4, 5, 6, 7, 8};
    v4 total = {0, 0, 0, 0};
    for (int i = 0; i < 8; i += 4) {
        v4 chunk;
        memcpy(&chunk, x + i, sizeof chunk);   /* load four floats */
        total += chunk;
    }
    printf("lanes: %.0f %.0f %.0f %.0f\n", total[0], total[1], total[2], total[3]);
    printf("sum: %.0f\n", total[0] + total[1] + total[2] + total[3]);
}`,
      caption: "Guess the four lanes before you run it." },
    { note: "**Your turn:** make `x` hold 10 numbers. The last two do not fill a box. Add a plain loop to pick up the leftovers." },
    { p: "One instruction on many numbers is **SIMD** (single instruction, multiple data). Each slot in the box is a **lane**. `vector_size` is a GCC extension, not standard C." },

    { h: "6. More than one cook" },
    { p: "Four friends wash a pile of dishes faster if each takes their own stack. A **thread** is one friend: it runs your function while the others run too. You start it with `pthread_create` and wait for it with `pthread_join`." },
    { code: String.raw`#include <pthread.h>
#include <stdio.h>

struct job { int first, last; long sum; };

static void *count(void *arg) {
    struct job *j = arg;
    j->sum = 0;
    for (int i = j->first; i < j->last; i++) j->sum += i;
    return NULL;
}

int main(void) {
    struct job jobs[2] = { {1, 51, 0}, {51, 101, 0} };
    pthread_t th[2];
    for (int t = 0; t < 2; t++) pthread_create(&th[t], NULL, count, &jobs[t]);
    for (int t = 0; t < 2; t++) pthread_join(th[t], NULL);
    printf("%ld + %ld = %ld\n", jobs[0].sum, jobs[1].sum, jobs[0].sum + jobs[1].sum);
}`,
      caption: "Add -pthread when you compile. Each thread has its own job to write into." },
    { note: "**Your turn:** use four threads. Choose the four ranges so no number is counted twice." },

    { h: "7. Never share a pencil" },
    { p: "Two people update one tally on a board. Both read 5, both write 6. One count vanished. This is a **data race**, and in C it makes the program's behaviour undefined." },
    { diagram: String.raw`  thread A          total          thread B
  read 5     <---     5     --->   read 5
  write 6    --->     6     <---   write 6      (should be 7)`,
      caption: "The cure: give each thread its own place to write." },
    { p: "For a matrix multiply `C = A x B` that is easy: hand each thread its own **rows** of `C`. Everybody may read `A` and `B`, but each cell of `C` has exactly one writer." },
    { diagram: String.raw`        C
  [ rows  0..24 ]  thread 0
  [ rows 24..49 ]  thread 1
  [ rows 49..73 ]  thread 2
  [ rows 73..98 ]  thread 3`,
      caption: "First row of thread t: t * N / threads. One past its last: (t + 1) * N / threads." },
    { note: "Starting a thread costs time too. For a tiny matrix, four threads can be slower than one. Measure." }
  ],
  task: {
    title: "A matrix multiply with four hands",
    goal: "You will add four numbers at once, then split the rows of a matrix multiply between four threads. The program checks every cell against a plain slow version.",
    steps: [
      "Finish `add_scaled`: `out[j] += a * b[j]`, four at a time, then the leftovers.",
      "Finish `worker`: multiply only the rows from `first` up to `last`.",
      "Finish `multiply`: give each thread its rows, start them all, then join them all."
    ],
    starter: String.raw`#include <pthread.h>
#include <stdio.h>
#include <string.h>

#define N 98
#define THREADS 4

typedef float v4 __attribute__((vector_size(16)));

static float A[N][N], B[N][N], C[N][N], slow[N][N];

struct job { int first, last; };

static void add_scaled(float *out, const float *b, float a, int n)
{
    /* TODO 1: out[j] += a * b[j], four lanes at a time, then the rest */
    (void)out; (void)b; (void)a; (void)n;
}

static void *worker(void *arg)
{
    struct job *job = arg;
    /* TODO 2: for rows job->first .. job->last-1,
       and every k, call add_scaled(C[i], B[k], A[i][k], N) */
    (void)job; (void)add_scaled;
    return NULL;
}

static void multiply(struct job *jobs)
{
    /* TODO 3: fill jobs[t].first and .last, create THREADS threads, join them */
    (void)jobs; (void)worker;
}

int main(void)
{
    for (int i = 0; i < N; i++)
        for (int j = 0; j < N; j++) {
            A[i][j] = (float)((i + j) % 5);
            B[i][j] = (float)((i * 2 + j) % 3);
        }

    for (int i = 0; i < N; i++)
        for (int j = 0; j < N; j++)
            for (int k = 0; k < N; k++)
                slow[i][j] += A[i][k] * B[k][j];

    struct job jobs[THREADS] = { {0, 0} };
    multiply(jobs);

    int wrong = 0;
    float trace = 0;
    for (int i = 0; i < N; i++) {
        for (int j = 0; j < N; j++)
            wrong += C[i][j] != slow[i][j];
        trace += C[i][i];
    }
    printf("rows per thread:");
    for (int t = 0; t < THREADS; t++)
        printf(" %d", jobs[t].last - jobs[t].first);
    printf("\nwrong cells: %d\ntrace: %.0f\n", wrong, trace);
    return 0;
}
`,
    expected: String.raw`rows per thread: 24 25 24 25
wrong cells: 0
trace: 19206`,
    hints: [
      "In `add_scaled`: `v4 va = {a, a, a, a};` then loop while `j + 4 <= n`, using `memcpy` to load and store. Finish with a plain loop from the same `j`.",
      "`jobs[t].first = t * N / THREADS;` and `jobs[t].last = (t + 1) * N / THREADS;`",
      "Make two separate loops: one that calls `pthread_create` for every thread, then one that calls `pthread_join`."
    ],
    solution: String.raw`#include <pthread.h>
#include <stdio.h>
#include <string.h>

#define N 98
#define THREADS 4

typedef float v4 __attribute__((vector_size(16)));

static float A[N][N], B[N][N], C[N][N], slow[N][N];

struct job { int first, last; };

static void add_scaled(float *out, const float *b, float a, int n)
{
    v4 va = {a, a, a, a};
    int j = 0;
    for (; j + 4 <= n; j += 4) {
        v4 vb, vo;
        memcpy(&vb, b + j, sizeof vb);
        memcpy(&vo, out + j, sizeof vo);
        vo += va * vb;
        memcpy(out + j, &vo, sizeof vo);
    }
    for (; j < n; j++)
        out[j] += a * b[j];
}

static void *worker(void *arg)
{
    struct job *job = arg;
    for (int i = job->first; i < job->last; i++)
        for (int k = 0; k < N; k++)
            add_scaled(C[i], B[k], A[i][k], N);
    return NULL;
}

static void multiply(struct job *jobs)
{
    pthread_t th[THREADS];
    for (int t = 0; t < THREADS; t++) {
        jobs[t].first = t * N / THREADS;
        jobs[t].last = (t + 1) * N / THREADS;
        pthread_create(&th[t], NULL, worker, &jobs[t]);
    }
    for (int t = 0; t < THREADS; t++)
        pthread_join(th[t], NULL);
}

int main(void)
{
    for (int i = 0; i < N; i++)
        for (int j = 0; j < N; j++) {
            A[i][j] = (float)((i + j) % 5);
            B[i][j] = (float)((i * 2 + j) % 3);
        }

    for (int i = 0; i < N; i++)
        for (int j = 0; j < N; j++)
            for (int k = 0; k < N; k++)
                slow[i][j] += A[i][k] * B[k][j];

    struct job jobs[THREADS] = { {0, 0} };
    multiply(jobs);

    int wrong = 0;
    float trace = 0;
    for (int i = 0; i < N; i++) {
        for (int j = 0; j < N; j++)
            wrong += C[i][j] != slow[i][j];
        trace += C[i][i];
    }
    printf("rows per thread:");
    for (int t = 0; t < THREADS; t++)
        printf(" %d", jobs[t].last - jobs[t].first);
    printf("\nwrong cells: %d\ntrace: %.0f\n", wrong, trace);
    return 0;
}
`,
    explain: "Three ideas stack up: walk memory in order (the i, k, j loops), handle four numbers per step, and give each thread its own rows. The answer matches the slow version cell for cell. Time it with a bigger N to see what each idea is worth on your machine."
  }
});
