Dojo.problems("choices", [
  { id: "choices-1", title: "The bigger one", difficulty: "Easy",
    statement: "Give back the bigger of two numbers. If they are the same, give back either.",
    examples: [
      { input: "a = 3, b = 8", output: "8" }
    ],
    constraints: ["Use `if`"],
    starter: String.raw`#include <stdio.h>

int bigger(int a, int b)
{
    (void)b;    /* you can delete this line */
    return a;   /* TODO: sometimes b is bigger */
}

/* checker: you can ignore everything below */
int main(void)
{
    int passed = 0;
    passed += bigger(3, 8) == 8;
    passed += bigger(9, 2) == 9;
    passed += bigger(4, 4) == 4;
    passed += bigger(-5, -1) == -1;
    printf("Passed %d/4 tests\n", passed);
    return 0;
}`,
    tests: 4,
    hints: ["`if (b > a) return b;`", "Then `return a;` covers every other case."],
    solution: String.raw`#include <stdio.h>

int bigger(int a, int b)
{
    if (b > a)
        return b;
    return a;
}

/* checker: you can ignore everything below */
int main(void)
{
    int passed = 0;
    passed += bigger(3, 8) == 8;
    passed += bigger(9, 2) == 9;
    passed += bigger(4, 4) == 4;
    passed += bigger(-5, -1) == -1;
    printf("Passed %d/4 tests\n", passed);
    return 0;
}`,
    complexity: "One step",
    explain: "As soon as a `return` runs, the function is finished, so no `else` is needed."
  },
  { id: "choices-2", title: "Add them all up", difficulty: "Easy",
    statement: "Give back 1 + 2 + ... + `n`. When `n` is 0 the answer is 0.",
    examples: [
      { input: "n = 4", output: "10" }
    ],
    constraints: ["n is between 0 and 1000"],
    starter: String.raw`#include <stdio.h>

int sum_to(int n)
{
    int total = 0;
    /* TODO: a for loop from 1 to n */
    (void)n;
    return total;
}

/* checker: you can ignore everything below */
int main(void)
{
    int passed = 0;
    passed += sum_to(4) == 10;
    passed += sum_to(0) == 0;
    passed += sum_to(1) == 1;
    passed += sum_to(100) == 5050;
    printf("Passed %d/4 tests\n", passed);
    return 0;
}`,
    tests: 4,
    hints: ["`for (int i = 1; i <= n; i++)`", "Inside: `total += i;`"],
    solution: String.raw`#include <stdio.h>

int sum_to(int n)
{
    int total = 0;
    for (int i = 1; i <= n; i++)
        total += i;
    return total;
}

/* checker: you can ignore everything below */
int main(void)
{
    int passed = 0;
    passed += sum_to(4) == 10;
    passed += sum_to(0) == 0;
    passed += sum_to(1) == 1;
    passed += sum_to(100) == 5050;
    printf("Passed %d/4 tests\n", passed);
    return 0;
}`,
    complexity: "O(n): one round per number",
    explain: "A total that starts at 0 and grows in a loop is one of the most common shapes in programming."
  },
  { id: "choices-3", title: "Too high or too low", difficulty: "Easy",
    statement: "Give back `1` when the guess is too high, `-1` when it is too low, and `0` when it is right. You can use this in your guessing game.",
    examples: [
      { input: "guess = 50, secret = 37", output: "1" },
      { input: "guess = 37, secret = 37", output: "0" }
    ],
    constraints: ["Three cases"],
    starter: String.raw`#include <stdio.h>

int judge(int guess, int secret)
{
    (void)guess; (void)secret;
    return 0;   /* TODO */
}

/* checker: you can ignore everything below */
int main(void)
{
    int passed = 0;
    passed += judge(50, 37) == 1;
    passed += judge(25, 37) == -1;
    passed += judge(37, 37) == 0;
    passed += judge(1, 100) == -1;
    printf("Passed %d/4 tests\n", passed);
    return 0;
}`,
    tests: 4,
    hints: ["First test `guess > secret`.", "Then `guess < secret`. Anything left is equal."],
    solution: String.raw`#include <stdio.h>

int judge(int guess, int secret)
{
    if (guess > secret)
        return 1;
    else if (guess < secret)
        return -1;
    else
        return 0;
}

/* checker: you can ignore everything below */
int main(void)
{
    int passed = 0;
    passed += judge(50, 37) == 1;
    passed += judge(25, 37) == -1;
    passed += judge(37, 37) == 0;
    passed += judge(1, 100) == -1;
    printf("Passed %d/4 tests\n", passed);
    return 0;
}`,
    complexity: "One step",
    explain: "Three paths, and exactly one of them is taken."
  }
]);
