Dojo.problems("sums", [
  { id: "sums-1", title: "Area of a room", difficulty: "Easy",
    statement: "A room is `width` steps wide and `length` steps long. Give back its area: width times length. The names in the brackets are values handed to you.",
    examples: [
      { input: "width = 3, length = 4", output: "12" }
    ],
    constraints: ["Change only the marked line"],
    starter: String.raw`#include <stdio.h>

int area(int width, int length)
{
    (void)width; (void)length;
    return 0;   /* TODO */
}

/* checker: you can ignore everything below */
int main(void)
{
    int passed = 0;
    passed += area(3, 4) == 12;
    passed += area(1, 9) == 9;
    passed += area(10, 10) == 100;
    printf("Passed %d/3 tests\n", passed);
    return 0;
}`,
    tests: 3,
    hints: ["`return width * length;`"],
    solution: String.raw`#include <stdio.h>

int area(int width, int length)
{
    return width * length;
}

/* checker: you can ignore everything below */
int main(void)
{
    int passed = 0;
    passed += area(3, 4) == 12;
    passed += area(1, 9) == 9;
    passed += area(10, 10) == 100;
    printf("Passed %d/3 tests\n", passed);
    return 0;
}`,
    complexity: "One step",
    explain: "`return` can hand back the result of a sum directly."
  },
  { id: "sums-2", title: "Last digit", difficulty: "Easy",
    statement: "Give back the last digit of a whole number that is 0 or more.",
    examples: [
      { input: "347", output: "7" },
      { input: "5", output: "5" }
    ],
    constraints: ["n is 0 or more"],
    starter: String.raw`#include <stdio.h>

int last_digit(int n)
{
    return n;   /* TODO: only the last digit */
}

/* checker: you can ignore everything below */
int main(void)
{
    int passed = 0;
    passed += last_digit(347) == 7;
    passed += last_digit(5) == 5;
    passed += last_digit(120) == 0;
    passed += last_digit(0) == 0;
    printf("Passed %d/4 tests\n", passed);
    return 0;
}`,
    tests: 4,
    hints: ["What is left over after dividing 347 by 10?", "Use `%`."],
    solution: String.raw`#include <stdio.h>

int last_digit(int n)
{
    return n % 10;
}

/* checker: you can ignore everything below */
int main(void)
{
    int passed = 0;
    passed += last_digit(347) == 7;
    passed += last_digit(5) == 5;
    passed += last_digit(120) == 0;
    passed += last_digit(0) == 0;
    printf("Passed %d/4 tests\n", passed);
    return 0;
}`,
    complexity: "One step",
    explain: "`n % 10` is the left over after taking out all the tens."
  },
  { id: "sums-3", title: "Half, exactly", difficulty: "Easy",
    statement: "Give back half of `n` as a `double`, so that half of 7 is 3.5.",
    examples: [
      { input: "7", output: "3.5" }
    ],
    constraints: ["Change only the marked line"],
    starter: String.raw`#include <stdio.h>

double half(int n)
{
    return n / 2;   /* FIX this line */
}

/* checker: you can ignore everything below */
int main(void)
{
    int passed = 0;
    passed += half(7) == 3.5;
    passed += half(8) == 4.0;
    passed += half(1) == 0.5;
    printf("Passed %d/3 tests\n", passed);
    return 0;
}`,
    tests: 3,
    hints: ["Make one side of `/` a decimal number.", "Use `2.0`."],
    solution: String.raw`#include <stdio.h>

double half(int n)
{
    return n / 2.0;
}

/* checker: you can ignore everything below */
int main(void)
{
    int passed = 0;
    passed += half(7) == 3.5;
    passed += half(8) == 4.0;
    passed += half(1) == 0.5;
    printf("Passed %d/3 tests\n", passed);
    return 0;
}`,
    complexity: "One step",
    explain: "`n / 2` would cut off the half before it could be handed back."
  }
]);
