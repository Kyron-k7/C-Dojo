Dojo.problems("speed", [
  { id: "speed-1", title: "Share the rows fairly", difficulty: "Easy",
    statement: "Write `void span(int n, int t, int threads, int *first, int *last)`. It gives thread `t` its rows: from `*first` up to, but not including, `*last`. All rows are covered once, and thread sizes differ by at most one.",
    examples: [ { input: "n = 10, threads = 4, t = 1", output: "first = 2, last = 5" } ],
    constraints: ["Use whole-number division", "`0 <= t < threads`"],
    starter: String.raw`#include <stdio.h>

void span(int n, int t, int threads, int *first, int *last)
{
    /* TODO: set *first and *last */
    (void)n; (void)t; (void)threads;
    *first = 0;
    *last = 0;
}

static int check(int n, int t, int threads, int want_first, int want_last)
{
    int f, l;
    span(n, t, threads, &f, &l);
    return f == want_first && l == want_last;
}

int main(void)
{
    int passed = 0;
    passed += check(10, 0, 4, 0, 2);
    passed += check(10, 1, 4, 2, 5);
    passed += check(10, 3, 4, 7, 10);
    passed += check(8, 1, 2, 4, 8);
    passed += check(3, 0, 1, 0, 3);
    printf("Passed %d/5 tests\n", passed);
    return 0;
}`,
    tests: 5,
    hints: [ "Thread `t` starts where `t` equal shares end: `t * n / threads`.", "It stops where the next thread starts: use `t + 1`." ],
    solution: String.raw`#include <stdio.h>

void span(int n, int t, int threads, int *first, int *last)
{
    *first = t * n / threads;
    *last = (t + 1) * n / threads;
}

static int check(int n, int t, int threads, int want_first, int want_last)
{
    int f, l;
    span(n, t, threads, &f, &l);
    return f == want_first && l == want_last;
}

int main(void)
{
    int passed = 0;
    passed += check(10, 0, 4, 0, 2);
    passed += check(10, 1, 4, 2, 5);
    passed += check(10, 3, 4, 7, 10);
    passed += check(8, 1, 2, 4, 8);
    passed += check(3, 0, 1, 0, 3);
    printf("Passed %d/5 tests\n", passed);
    return 0;
}`,
    complexity: "O(1)",
    explain: "One thread's end is the next thread's start, so there are no gaps and no overlaps."
  },
  { id: "speed-2", title: "Dot product, four at a time", difficulty: "Medium",
    statement: "Write `float dot(const float *a, const float *b, int n)` using the four-lane type `v4`. Keep a `v4` total, add the lanes at the end, and handle the leftover elements with a plain loop.",
    examples: [ { input: "a = [1,2,3,4,5], b = [1,1,1,1,1]", output: "15" } ],
    constraints: ["`n` may be 0 or not a multiple of 4", "Never read past `n`"],
    starter: String.raw`#include <stdio.h>
#include <string.h>

typedef float v4 __attribute__((vector_size(16)));

float dot(const float *a, const float *b, int n)
{
    /* TODO: a v4 total, then the lanes, then the leftovers */
    (void)a; (void)b; (void)n;
    return -1.0f;
}

int main(void)
{
    const float a[] = {1, 2, 3, 4, 5, 6, 7, 8, 9};
    const float one[] = {1, 1, 1, 1, 1, 1, 1, 1, 1};
    int passed = 0;
    passed += dot(a, one, 0) == 0;
    passed += dot(a, one, 3) == 6;
    passed += dot(a, one, 4) == 10;
    passed += dot(a, one, 5) == 15;
    passed += dot(a, a, 9) == 285;
    printf("Passed %d/5 tests\n", passed);
    return 0;
}`,
    tests: 5,
    hints: [ "Loop `for (; i + 4 <= n; i += 4)` and load both chunks with `memcpy`.", "`total += x * y;` multiplies lane by lane.", "Add `total[0]` to `total[3]`, then continue with `for (; i < n; i++)`." ],
    solution: String.raw`#include <stdio.h>
#include <string.h>

typedef float v4 __attribute__((vector_size(16)));

float dot(const float *a, const float *b, int n)
{
    v4 total = {0, 0, 0, 0};
    int i = 0;
    for (; i + 4 <= n; i += 4) {
        v4 x, y;
        memcpy(&x, a + i, sizeof x);
        memcpy(&y, b + i, sizeof y);
        total += x * y;
    }
    float s = total[0] + total[1] + total[2] + total[3];
    for (; i < n; i++)
        s += a[i] * b[i];
    return s;
}

int main(void)
{
    const float a[] = {1, 2, 3, 4, 5, 6, 7, 8, 9};
    const float one[] = {1, 1, 1, 1, 1, 1, 1, 1, 1};
    int passed = 0;
    passed += dot(a, one, 0) == 0;
    passed += dot(a, one, 3) == 6;
    passed += dot(a, one, 4) == 10;
    passed += dot(a, one, 5) == 15;
    passed += dot(a, a, 9) == 285;
    printf("Passed %d/5 tests\n", passed);
    return 0;
}`,
    complexity: "O(n) time, O(1) space",
    explain: "The big-O is the same as the plain loop. The gain comes from doing several numbers in each step."
  },
  { id: "speed-3", title: "Sum with a team", difficulty: "Hard",
    statement: "Write `long parallel_sum(const int *a, int n, int threads)` with `1 <= threads <= 8`. Each thread adds its own slice into its own slot. Join them all, then add the slots. No shared total.",
    examples: [ { input: "a = [1..10], threads = 3", output: "55" } ],
    constraints: ["No data race", "More threads than elements must still work"],
    starter: String.raw`#include <pthread.h>
#include <stdio.h>

struct job { const int *a; int first, last; long sum; };

static void *add_slice(void *arg)
{
    /* TODO: add a[first .. last-1] into this job's sum */
    (void)arg;
    return NULL;
}

long parallel_sum(const int *a, int n, int threads)
{
    /* TODO: fill the jobs, create, join, add the slots */
    (void)a; (void)n; (void)threads; (void)add_slice;
    return -1;
}

static int big[100000];

int main(void)
{
    const int a[] = {1, 2, 3, 4, 5, 6, 7, 8, 9, 10};
    for (int i = 0; i < 100000; i++)
        big[i] = i;
    int passed = 0;
    passed += parallel_sum(a, 10, 1) == 55;
    passed += parallel_sum(a, 10, 3) == 55;
    passed += parallel_sum(a, 2, 8) == 3;
    passed += parallel_sum(a, 0, 4) == 0;
    passed += parallel_sum(big, 100000, 4) == 4999950000L;
    printf("Passed %d/5 tests\n", passed);
    return 0;
}`,
    tests: 5,
    hints: [ "In the worker: `struct job *j = arg;` and add into `j->sum`.", "Keep `struct job jobs[8]; pthread_t th[8];` in `parallel_sum`.", "Slice `t` runs from `t * n / threads` to `(t + 1) * n / threads`. Read `jobs[t].sum` only after joining thread `t`." ],
    solution: String.raw`#include <pthread.h>
#include <stdio.h>

struct job { const int *a; int first, last; long sum; };

static void *add_slice(void *arg)
{
    struct job *j = arg;
    long s = 0;
    for (int i = j->first; i < j->last; i++)
        s += j->a[i];
    j->sum = s;
    return NULL;
}

long parallel_sum(const int *a, int n, int threads)
{
    struct job jobs[8];
    pthread_t th[8];
    for (int t = 0; t < threads; t++) {
        jobs[t] = (struct job){ a, t * n / threads, (t + 1) * n / threads, 0 };
        pthread_create(&th[t], NULL, add_slice, &jobs[t]);
    }
    long total = 0;
    for (int t = 0; t < threads; t++) {
        pthread_join(th[t], NULL);
        total += jobs[t].sum;
    }
    return total;
}

static int big[100000];

int main(void)
{
    const int a[] = {1, 2, 3, 4, 5, 6, 7, 8, 9, 10};
    for (int i = 0; i < 100000; i++)
        big[i] = i;
    int passed = 0;
    passed += parallel_sum(a, 10, 1) == 55;
    passed += parallel_sum(a, 10, 3) == 55;
    passed += parallel_sum(a, 2, 8) == 3;
    passed += parallel_sum(a, 0, 4) == 0;
    passed += parallel_sum(big, 100000, 4) == 4999950000L;
    printf("Passed %d/5 tests\n", passed);
    return 0;
}`,
    complexity: "O(n) work, split across the threads",
    explain: "Each thread writes only its own slot, and the main thread reads a slot only after joining. That is the whole trick for avoiding a race."
  }
]);
