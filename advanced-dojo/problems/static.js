Dojo.problems("static", [
  { id: "static-1", title: "Moving average from a data stream", difficulty: "Easy",
    statement: "Samples arrive one at a time. Write `double ma_next(int val)` that adds `val` to a sliding window of the last **3** samples and returns the average of the samples currently in the window (fewer than 3 at the start). The function takes only the new sample, so the window must live in **static** variables private to the function or the file. Each call must be O(1): keep a running sum instead of re-adding the window.",
    examples: [
      { input: "ma_next(1)", output: "1.0" },
      { input: "ma_next(10)", output: "5.5", explain: "(1 + 10) / 2" },
      { input: "ma_next(3), then ma_next(5)", output: "4.66667, then 6.0", explain: "(1+10+3)/3, then 1 drops out: (10+3+5)/3" }
    ],
    constraints: ["`-10^4 <= val <= 10^4`", "At most `10^5` calls", "Window size is fixed at 3"],
    starter: String.raw`#include <stdio.h>

#define WIN 3

double ma_next(int val)
{
    /* TODO: static ring buffer of WIN samples, a static count, a static
       write index and a static running sum */
    return val;
}

static int close_enough(double x, double y)
{
    double d = x - y;
    return (d < 0 ? -d : d) < 1e-9;
}

int main(void)
{
    const int    in[]  = {1, 10, 3, 5, -4, 0, 6, 6};
    const double out[] = {1.0, 5.5, 14.0 / 3, 6.0, 4.0 / 3, 1.0 / 3, 2.0 / 3, 4.0};
    const int N = (int)(sizeof in / sizeof in[0]);
    int passed = 0;
    for (int i = 0; i < N; i++) {
        double got = ma_next(in[i]);
        if (close_enough(got, out[i]))
            passed++;
        else
            printf("FAIL: call %d (val=%d) expected %.5f got %.5f\n", i + 1, in[i], out[i], got);
    }
    printf("Passed %d/%d tests\n", passed, N);
    return 0;
}`,
    tests: 8,
    hints: [
      "You need four pieces of state that survive between calls: `static int buf[WIN]; static int count; static int head; static long long sum;`. All start at zero for free.",
      "On each call: if the window is full, subtract the oldest sample `buf[head]` from `sum`; otherwise `count++`. Then store `val` at `buf[head]`, add it to `sum`, and advance `head = (head + 1) % WIN`.",
      "Return `(double)sum / count`. The cast matters: `sum / count` in integers would truncate 5.5 to 5."
    ],
    solution: String.raw`#include <stdio.h>

#define WIN 3

double ma_next(int val)
{
    static int buf[WIN];        /* all static: zeroed once, kept between calls */
    static int count;
    static int head;
    static long long sum;

    if (count == WIN)
        sum -= buf[head];       /* oldest sample leaves the window */
    else
        count++;
    buf[head] = val;
    sum += val;
    head = (head + 1) % WIN;
    return (double)sum / count;
}

static int close_enough(double x, double y)
{
    double d = x - y;
    return (d < 0 ? -d : d) < 1e-9;
}

int main(void)
{
    const int    in[]  = {1, 10, 3, 5, -4, 0, 6, 6};
    const double out[] = {1.0, 5.5, 14.0 / 3, 6.0, 4.0 / 3, 1.0 / 3, 2.0 / 3, 4.0};
    const int N = (int)(sizeof in / sizeof in[0]);
    int passed = 0;
    for (int i = 0; i < N; i++) {
        double got = ma_next(in[i]);
        if (close_enough(got, out[i]))
            passed++;
        else
            printf("FAIL: call %d (val=%d) expected %.5f got %.5f\n", i + 1, in[i], out[i], got);
    }
    printf("Passed %d/%d tests\n", passed, N);
    return 0;
}`,
    complexity: "O(1) time per call, O(WIN) space",
    explain: "A circular buffer plus a running sum makes each update constant time: one sample leaves, one enters. The `head` index always points at the oldest sample once the window is full, which is exactly the slot the new sample overwrites. Static locals are the natural home for this state: they are zero-initialised, so the empty window needs no init call, and they are invisible to the rest of the program. A seasoned programmer also notices the cost of that convenience: there is exactly one window, so two sensors cannot share this function, and calling it from an interrupt and the main loop at once would corrupt it. In real firmware the same code usually moves into a `struct filter` passed by pointer, which is the next step up."
  },
  { id: "static-2", title: "Sliding-window rate limiter", difficulty: "Medium",
    statement: "Requests arrive with non-decreasing timestamps `t` (in seconds). Write `bool allow(int t)` that allows a request only if **fewer than 3** requests were allowed in the last 10 seconds, that is, with timestamps in `(t - 10, t]`. Denied requests are not counted. Keep the history in a **static** ring buffer that remembers just the last 3 allowed timestamps.",
    examples: [
      { input: "t = 1, 2, 3", output: "true, true, true" },
      { input: "then t = 4", output: "false", explain: "1, 2 and 3 are all within the last 10 seconds" },
      { input: "then t = 10, 11", output: "false, true", explain: "at 11, the request at 1 is exactly 10 seconds old and drops out" }
    ],
    constraints: ["`0 <= t <= 10^9`", "Timestamps are non-decreasing", "At most `10^5` calls"],
    starter: String.raw`#include <stdio.h>
#include <stdbool.h>

#define LIMIT  3
#define WINDOW 10

bool allow(int t)
{
    /* TODO: static ring of the last LIMIT allowed timestamps */
    (void)t;
    return true;
}

int main(void)
{
    const int  in[]  = {1, 2, 3, 4, 10, 11, 12, 13, 25, 26, 27, 28};
    const bool out[] = {true, true, true, false, false, true,
                        true, true, true, true, true, false};
    const int N = (int)(sizeof in / sizeof in[0]);
    int passed = 0;
    for (int i = 0; i < N; i++) {
        bool got = allow(in[i]);
        if (got == out[i])
            passed++;
        else
            printf("FAIL: t=%d expected %d got %d\n", in[i], out[i], got);
    }
    printf("Passed %d/%d tests\n", passed, N);
    return 0;
}`,
    tests: 12,
    hints: [
      "If fewer than `LIMIT` requests have ever been allowed, allow this one. Otherwise only the **oldest** of the last 3 allowed timestamps matters.",
      "Keep `static int ring[LIMIT]; static int count; static int head;`. Once full, `ring[head]` is the oldest allowed timestamp.",
      "Allow when `t - ring[head] >= WINDOW`, then overwrite `ring[head] = t` and advance `head`. Otherwise return false without touching the ring."
    ],
    solution: String.raw`#include <stdio.h>
#include <stdbool.h>

#define LIMIT  3
#define WINDOW 10

bool allow(int t)
{
    static int ring[LIMIT];     /* last LIMIT allowed timestamps */
    static int count;           /* how many slots are used */
    static int head;            /* oldest entry once full */

    if (count < LIMIT) {
        ring[count++] = t;      /* fills 0, 1, 2; head stays 0 = oldest */
        return true;
    }
    if (t - ring[head] >= WINDOW) {
        ring[head] = t;         /* oldest leaves, newest takes its slot */
        head = (head + 1) % LIMIT;
        return true;
    }
    return false;
}

int main(void)
{
    const int  in[]  = {1, 2, 3, 4, 10, 11, 12, 13, 25, 26, 27, 28};
    const bool out[] = {true, true, true, false, false, true,
                        true, true, true, true, true, false};
    const int N = (int)(sizeof in / sizeof in[0]);
    int passed = 0;
    for (int i = 0; i < N; i++) {
        bool got = allow(in[i]);
        if (got == out[i])
            passed++;
        else
            printf("FAIL: t=%d expected %d got %d\n", in[i], out[i], got);
    }
    printf("Passed %d/%d tests\n", passed, N);
    return 0;
}`,
    complexity: "O(1) time per call, O(LIMIT) space",
    explain: "This is the sliding-window log algorithm with a twist: you never need more than `LIMIT` timestamps, because a new request is allowed exactly when the oldest of the last `LIMIT` allowed ones has left the window. Since timestamps only grow, the ring stays sorted oldest-first starting at `head`, so the check is one subtraction. The boundary is the classic off-by-one: the window is `(t - 10, t]`, so a request exactly 10 seconds old no longer counts and the test is `>=`, not `>`. The static state is zeroed at startup, so `count` begins at 0 with no init function. A seasoned programmer would add that with real 32-bit tick counters, `t - ring[head]` should be done in unsigned arithmetic so it survives the counter wrapping around."
  },
  { id: "static-3", title: "Memoised tribonacci", difficulty: "Medium",
    statement: "The tribonacci sequence is `T0 = 0`, `T1 = 1`, `T2 = 1` and `Tn = Tn-1 + Tn-2 + Tn-3`. Write a **recursive** `long long trib(int n)` that is fast because it remembers every value it has computed in a **static cache** that survives between calls. The provided first line `g_calls++;` counts every call, and the tests check that the cache really works: computing `trib(30)` from scratch takes at most 100 calls, and asking again for a cached value takes exactly 1.",
    examples: [
      { input: "n = 4", output: "4", explain: "0, 1, 1, 2, 4" },
      { input: "n = 25", output: "1389537" },
      { input: "n = 60", output: "2544489349890656" }
    ],
    constraints: ["`0 <= n <= 60`", "The answer fits in a `long long`"],
    starter: String.raw`#include <stdio.h>
#include <stdbool.h>

#define MAXN 60

static long long g_calls;   /* counts every call to trib */

long long trib(int n)
{
    g_calls++;
    /* TODO: base cases, then look in a static cache before recursing */
    (void)n;
    return 0;
}

int main(void)
{
    int passed = 0, N = 0;
    long long got;

#define CHECK(expr, want) do { N++; got = (expr); \
    if (got == (want)) passed++; \
    else printf("FAIL: %s expected %lld got %lld\n", #expr, (long long)(want), got); \
    } while (0)

    g_calls = 0;
    CHECK(trib(30), 29249425LL);
    CHECK(g_calls <= 100, 1);
    CHECK(trib(0), 0);
    CHECK(trib(1), 1);
    CHECK(trib(2), 1);
    CHECK(trib(4), 4);
    CHECK(trib(25), 1389537LL);
    CHECK(trib(37), 2082876103LL);
    CHECK(trib(60), 2544489349890656LL);
    g_calls = 0;
    CHECK(trib(50), 5742568741225LL);
    CHECK(g_calls, 1);
    printf("Passed %d/%d tests\n", passed, N);
    return 0;
}`,
    tests: 11,
    hints: [
      "Add `static long long memo[MAXN + 1];` and `static bool known[MAXN + 1];` inside `trib`. Being static, both start all zero, so every entry starts \"unknown\" with no init loop.",
      "Order: base cases first (`n == 0` returns 0, `n <= 2` returns 1), then `if (known[n]) return memo[n];`, then compute, store, mark known.",
      "Why a separate `known` array? Because 0 is a real answer (`T0 = 0`), so \"value is 0\" cannot mean \"not computed yet\"."
    ],
    solution: String.raw`#include <stdio.h>
#include <stdbool.h>

#define MAXN 60

static long long g_calls;   /* counts every call to trib */

long long trib(int n)
{
    static long long memo[MAXN + 1];   /* zeroed once, kept forever */
    static bool known[MAXN + 1];       /* all false at startup */

    g_calls++;
    if (n == 0)
        return 0;
    if (n <= 2)
        return 1;
    if (known[n])
        return memo[n];

    long long v = trib(n - 1) + trib(n - 2) + trib(n - 3);
    memo[n] = v;
    known[n] = true;
    return v;
}

int main(void)
{
    int passed = 0, N = 0;
    long long got;

#define CHECK(expr, want) do { N++; got = (expr); \
    if (got == (want)) passed++; \
    else printf("FAIL: %s expected %lld got %lld\n", #expr, (long long)(want), got); \
    } while (0)

    g_calls = 0;
    CHECK(trib(30), 29249425LL);
    CHECK(g_calls <= 100, 1);
    CHECK(trib(0), 0);
    CHECK(trib(1), 1);
    CHECK(trib(2), 1);
    CHECK(trib(4), 4);
    CHECK(trib(25), 1389537LL);
    CHECK(trib(37), 2082876103LL);
    CHECK(trib(60), 2544489349890656LL);
    g_calls = 0;
    CHECK(trib(50), 5742568741225LL);
    CHECK(g_calls, 1);
    printf("Passed %d/%d tests\n", passed, N);
    return 0;
}`,
    complexity: "O(n) time for the first call, O(1) for any cached n afterwards; O(n) space",
    explain: "Plain recursion recomputes the same values again and again, roughly 1.84^n calls, so `trib(60)` would never finish. With the cache, the first descent `trib(n-1)` fills every smaller entry, and the other two recursive calls are immediate hits, so the work is about 3 calls per level. Because the cache is `static`, it also survives **between** calls: the second question costs one call. Zero-initialisation does the setup for you, and the separate `known` array avoids the trap of using 0 as \"empty\" when 0 is a valid answer. A seasoned programmer notices the cost: the cache is hidden global state, so the function is not reentrant and its memory is reserved for the whole program, which on an MCU is a deliberate RAM-for-speed trade. Recursion depth is still about n frames on the first call, fine for 60, risky for 60000."
  }
]);
