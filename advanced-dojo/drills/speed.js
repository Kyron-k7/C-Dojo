Dojo.drills("speed", {
  intro: "Fast code is mostly a few habits: measure, walk memory in order, and give every worker its own place to write. These drills make the habits quick.",
  map: [
    { concept: "Visit a grid in an order you choose",
      pattern: "Matrix traversal",
      problems: ["867. Transpose Matrix", "48. Rotate Image"],
      move: "Write the loops so the inner one walks along a row when you can." },
    { concept: "Split the input into separate pieces",
      pattern: "Divide the work",
      problems: ["1480. Running Sum of 1d Array"],
      move: "Cut at `t * n / parts`. Notice which pieces depend on earlier ones: those cannot simply run side by side." },
    { concept: "Make threads wait for each other",
      pattern: "Concurrency",
      problems: ["1114. Print in Order", "1115. Print FooBar Alternately"],
      move: "Join or signal before you use another thread's result." }
  ],
  drills: [
    { id: "speed-d1",
      title: "Tiled transpose",
      minutes: 4,
      prompt: "Transpose a 6 by 6 matrix into another, working in tiles of size 4. The last tiles are smaller, so stop at the edge. Check every cell and print `OK`.",
      solution: String.raw`#include <stdio.h>

#define N 6
#define T 4

int main(void)
{
    int a[N][N], b[N][N];
    for (int i = 0; i < N; i++)
        for (int j = 0; j < N; j++)
            a[i][j] = i * N + j;

    for (int ii = 0; ii < N; ii += T)
        for (int jj = 0; jj < N; jj += T)
            for (int i = ii; i < ii + T && i < N; i++)
                for (int j = jj; j < jj + T && j < N; j++)
                    b[j][i] = a[i][j];

    int bad = 0;
    for (int i = 0; i < N; i++)
        for (int j = 0; j < N; j++)
            bad += b[i][j] != a[j][i];
    if (bad == 0)
        puts("OK");
    return 0;
}
`,
      tip: "Reflex: tile loops step by T, inner loops check both the tile edge and the matrix edge." },
    { id: "speed-d2",
      title: "One thread, start to finish",
      minutes: 3,
      prompt: "Start one thread that squares an `int` you pass by pointer. Join it, then print `OK` if 7 became 49.",
      solution: String.raw`#include <pthread.h>
#include <stdio.h>

static void *square(void *arg)
{
    int *p = arg;
    *p = *p * *p;
    return NULL;
}

int main(void)
{
    int x = 7;
    pthread_t th;
    if (pthread_create(&th, NULL, square, &x) != 0)
        return 1;
    pthread_join(th, NULL);
    if (x == 49)
        puts("OK");
    return 0;
}
`,
      tip: "Reflex: create, join, then read." },
    { id: "speed-d3",
      title: "A stopwatch function",
      minutes: 3,
      prompt: "Write `double now(void)` with `clock_gettime`. Read it, run a loop, read it again. Print `OK` if time did not go backwards and the loop result is right.",
      solution: String.raw`#include <stdio.h>
#include <time.h>

static double now(void)
{
    struct timespec t;
    clock_gettime(CLOCK_MONOTONIC, &t);
    return t.tv_sec + t.tv_nsec * 1e-9;
}

int main(void)
{
    double start = now();
    long sum = 0;
    for (long i = 1; i <= 1000; i++)
        sum += i;
    double stop = now();
    if (stop >= start && sum == 500500)
        puts("OK");
    return 0;
}
`,
      tip: "Reflex: use a clock that only moves forward, and always use the result of the work you time." }
  ]
});
