Dojo.drills("debugging", {
  intro: "A wrong answer on LeetCode gives you an input, an expected output and yours. That is a symptom. These habits turn it into a fix.",
  map: [
    { concept: "Test the edges",
      pattern: "Small and odd inputs",
      problems: ["35. Search Insert Position", "704. Binary Search"],
      move: "Try an empty case if allowed, one item, the first item and the last item." },
    { concept: "Trace the variables",
      pattern: "Simulate the loop",
      problems: ["26. Remove Duplicates from Sorted Array", "283. Move Zeroes"],
      move: "Print the indexes and the array on each pass for a short input." },
    { concept: "Watch for overflow",
      pattern: "Large numbers",
      problems: ["69. Sqrt(x)", "7. Reverse Integer"],
      move: "Use `long long` for products and build with `-fsanitize=address,undefined` when testing." }
  ],
  drills: [
    { id: "debugging-d1",
      title: "A safe average",
      minutes: 3,
      prompt: "Write `double average(const int *a, int n)` with an `assert` that `n > 0`. Print OK if {1, 2} gives 1.5.",
      solution: String.raw`#include <assert.h>
#include <stdio.h>

double average(const int *a, int n)
{
    assert(n > 0);
    int sum = 0;
    for (int i = 0; i < n; i++)
        sum += a[i];
    return (double)sum / n;
}

int main(void)
{
    int a[2] = {1, 2};
    if (average(a, 2) == 1.5)
        puts("OK");
    return 0;
}
`,
      tip: "Assert what must be true on the way in, and cast before dividing." },
    { id: "debugging-d2",
      title: "Trace a halving loop",
      minutes: 4,
      prompt: "Write `int halvings(int n)` that counts how often you can halve `n` before it reaches 1. Add a trace line, watch it for 20, then keep it. Print OK if 20 gives 4.",
      solution: String.raw`#include <stdio.h>

int halvings(int n)
{
    int count = 0;
    while (n > 1) {
        printf("n=%d count=%d\n", n, count);
        n /= 2;
        count++;
    }
    return count;
}

int main(void)
{
    if (halvings(20) == 4)
        puts("OK");
    return 0;
}
`,
      tip: "Guess the trace before running: 20, 10, 5, 2." },
    { id: "debugging-d3",
      title: "Edge tests for a search",
      minutes: 6,
      prompt: "Write `int find(const int *a, int n, int x)` returning the index or -1. Test the first item, the last item, a missing item and `n` of 0. Print OK if all pass.",
      solution: String.raw`#include <stdio.h>

int find(const int *a, int n, int x)
{
    for (int i = 0; i < n; i++)
        if (a[i] == x)
            return i;
    return -1;
}

int main(void)
{
    int a[3] = {4, 5, 6};
    if (find(a, 3, 4) == 0 && find(a, 3, 6) == 2 &&
        find(a, 3, 9) == -1 && find(a, 0, 4) == -1)
        puts("OK");
    return 0;
}
`,
      tip: "Write the four tests first. They are where loop bounds go wrong." }
  ]
});
