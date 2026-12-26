Dojo.problems("debugging", [
  { id: "debugging-1", title: "Fix the counter", difficulty: "Easy",
    statement: "`count_even(a, n)` should count the even numbers, but it gets some arrays wrong. Find the two bugs and fix them.",
    examples: [{"input": "{2, 3, 4}", "output": "2"}],
    constraints: ["`0 <= n <= 1000`", "Numbers may be negative"],
    starter: String.raw`#include <stdio.h>

int count_even(const int *a, int n)
{
    int count = 0;
    for (int i = 0; i < n - 1; i++)
        if (a[i] % 2 != 1)
            count++;
    return count;
}

static const int A[] = {2, 3, 4};
static const int B[] = {-3, -5, 7};
static const int C[] = {8};
static const int D[] = {-2, -1, 0, 6};

int main(void)
{
    int passed = 0, ran = 0;

#define CHECK(cond) do { ran++; if (cond) passed++; \
    else printf("FAIL: %s\n", #cond); } while (0)

    CHECK(count_even(A, 3) == 2);
    CHECK(count_even(B, 3) == 0);
    CHECK(count_even(C, 1) == 1);
    CHECK(count_even(D, 4) == 3);
    CHECK(count_even(A, 0) == 0);

    printf("Passed %d/%d tests\n", passed, ran);
    return 0;
}`,
    tests: 5,
    hints: ["Does the loop visit the last item?", "What is `-3 % 2` in C? Print it.", "Test for even with `== 0`."],
    solution: String.raw`#include <stdio.h>

int count_even(const int *a, int n)
{
    int count = 0;
    for (int i = 0; i < n; i++)
        if (a[i] % 2 == 0)
            count++;
    return count;
}

static const int A[] = {2, 3, 4};
static const int B[] = {-3, -5, 7};
static const int C[] = {8};
static const int D[] = {-2, -1, 0, 6};

int main(void)
{
    int passed = 0, ran = 0;

#define CHECK(cond) do { ran++; if (cond) passed++; \
    else printf("FAIL: %s\n", #cond); } while (0)

    CHECK(count_even(A, 3) == 2);
    CHECK(count_even(B, 3) == 0);
    CHECK(count_even(C, 1) == 1);
    CHECK(count_even(D, 4) == 3);
    CHECK(count_even(A, 0) == 0);

    printf("Passed %d/%d tests\n", passed, ran);
    return 0;
}`,
    complexity: "O(n) time, O(1) space",
    explain: "`-3 % 2` is -1, so \"not equal to 1\" wrongly accepts negative odd numbers. Asking `== 0` works for every sign. The loop bound missed the last item."
  },
  { id: "debugging-2", title: "Fix the largest", difficulty: "Easy",
    statement: "`largest(a, n)` returns the wrong answer for some lists, and `range(a, n)` uses it. Fix `largest`.",
    examples: [{"input": "{-8, -3, -5}", "output": "-3"}],
    constraints: ["`1 <= n <= 1000`"],
    starter: String.raw`#include <stdio.h>

int largest(const int *a, int n)
{
    int best = 0;
    for (int i = 1; i < n; i++)
        if (a[i] > best)
            best = a[i];
    return best;
}

static int range(const int *a, int n)
{
    int low = a[0];
    for (int i = 1; i < n; i++)
        if (a[i] < low)
            low = a[i];
    return largest(a, n) - low;
}

static const int A[] = {-8, -3, -5};
static const int B[] = {9, 2, 4};
static const int C[] = {1, 5, 3};

int main(void)
{
    int passed = 0, ran = 0;

#define CHECK(cond) do { ran++; if (cond) passed++; \
    else printf("FAIL: %s\n", #cond); } while (0)

    CHECK(largest(A, 3) == -3);
    CHECK(largest(B, 3) == 9);
    CHECK(largest(C, 3) == 5);
    CHECK(range(A, 3) == 5);
    CHECK(range(B, 3) == 7);

    printf("Passed %d/%d tests\n", passed, ran);
    return 0;
}`,
    tests: 5,
    hints: ["Try a list where every number is negative.", "Then try a list where the biggest is first.", "Start `best` from an item of the list, not from 0."],
    solution: String.raw`#include <stdio.h>

int largest(const int *a, int n)
{
    int best = a[0];
    for (int i = 1; i < n; i++)
        if (a[i] > best)
            best = a[i];
    return best;
}

static int range(const int *a, int n)
{
    int low = a[0];
    for (int i = 1; i < n; i++)
        if (a[i] < low)
            low = a[i];
    return largest(a, n) - low;
}

static const int A[] = {-8, -3, -5};
static const int B[] = {9, 2, 4};
static const int C[] = {1, 5, 3};

int main(void)
{
    int passed = 0, ran = 0;

#define CHECK(cond) do { ran++; if (cond) passed++; \
    else printf("FAIL: %s\n", #cond); } while (0)

    CHECK(largest(A, 3) == -3);
    CHECK(largest(B, 3) == 9);
    CHECK(largest(C, 3) == 5);
    CHECK(range(A, 3) == 5);
    CHECK(range(B, 3) == 7);

    printf("Passed %d/%d tests\n", passed, ran);
    return 0;
}`,
    complexity: "O(n) time, O(1) space",
    explain: "A starting value you invent can beat all the real data. Taking the first item means the answer always comes from the list."
  },
  { id: "debugging-3", title: "Fix the reverse", difficulty: "Medium",
    statement: "`reverse(a, n)` should turn the array around in place. It gives back the same array, or a broken one. Find out why and fix it.",
    examples: [{"input": "{1, 2, 3}", "output": "{3, 2, 1}"}],
    constraints: ["`0 <= n <= 1000`"],
    starter: String.raw`#include <stdio.h>

void reverse(int *a, int n)
{
    for (int i = 0; i < n; i++) {
        int t = a[i];
        a[i] = a[n - 1 - i];
        a[n - 1 - i] = t;
    }
}

static int same(const int *a, const int *b, int n)
{
    for (int i = 0; i < n; i++)
        if (a[i] != b[i])
            return 0;
    return 1;
}

int main(void)
{
    int passed = 0, ran = 0;

#define CHECK(cond) do { ran++; if (cond) passed++; \
    else printf("FAIL: %s\n", #cond); } while (0)

    int a[] = {1, 2, 3}, wa[] = {3, 2, 1};
    int b[] = {4, 5, 6, 7}, wb[] = {7, 6, 5, 4};
    int c[] = {9}, wc[] = {9};

    reverse(a, 3);
    CHECK(same(a, wa, 3));
    reverse(b, 4);
    CHECK(same(b, wb, 4));
    reverse(c, 1);
    CHECK(same(c, wc, 1));
    reverse(c, 0);
    CHECK(same(c, wc, 1));

    printf("Passed %d/%d tests\n", passed, ran);
    return 0;
}`,
    tests: 4,
    hints: ["Print the whole array after each pass of the loop.", "The second half of the loop undoes the first half.", "Stop at the middle: `i < n / 2`."],
    solution: String.raw`#include <stdio.h>

void reverse(int *a, int n)
{
    for (int i = 0; i < n / 2; i++) {
        int t = a[i];
        a[i] = a[n - 1 - i];
        a[n - 1 - i] = t;
    }
}

static int same(const int *a, const int *b, int n)
{
    for (int i = 0; i < n; i++)
        if (a[i] != b[i])
            return 0;
    return 1;
}

int main(void)
{
    int passed = 0, ran = 0;

#define CHECK(cond) do { ran++; if (cond) passed++; \
    else printf("FAIL: %s\n", #cond); } while (0)

    int a[] = {1, 2, 3}, wa[] = {3, 2, 1};
    int b[] = {4, 5, 6, 7}, wb[] = {7, 6, 5, 4};
    int c[] = {9}, wc[] = {9};

    reverse(a, 3);
    CHECK(same(a, wa, 3));
    reverse(b, 4);
    CHECK(same(b, wb, 4));
    reverse(c, 1);
    CHECK(same(c, wc, 1));
    reverse(c, 0);
    CHECK(same(c, wc, 1));

    printf("Passed %d/%d tests\n", passed, ran);
    return 0;
}`,
    complexity: "O(n) time, O(1) space",
    explain: "Each swap fixes two items at once. Going all the way swaps every pair twice, which puts it back. Tracing shows it at once."
  }
]);
