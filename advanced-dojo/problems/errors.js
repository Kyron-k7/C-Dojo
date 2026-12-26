Dojo.problems("errors", [
  { id: "errors-1", title: "Legs in the field", difficulty: "Easy",
    statement: "Each sheep has 4 legs. The marked line should work out the legs for a number of sheep, but it adds when it should multiply. Fix that one line.",
    examples: [
      { input: "sheep = 3", output: "12" },
      { input: "sheep = 0", output: "0" }
    ],
    constraints: ["Change only the marked line"],
    starter: String.raw`#include <stdio.h>

int legs(int sheep)
{
    return sheep + 4;   /* FIX this line */
}

/* checker: you can ignore everything below */
int main(void)
{
    int passed = 0;
    passed += legs(3) == 12;
    passed += legs(0) == 0;
    passed += legs(1) == 4;
    printf("Passed %d/3 tests\n", passed);
    return 0;
}`,
    tests: 3,
    hints: ["Times is written `*`.", "Each sheep brings 4 legs."],
    solution: String.raw`#include <stdio.h>

int legs(int sheep)
{
    return sheep * 4;
}

/* checker: you can ignore everything below */
int main(void)
{
    int passed = 0;
    passed += legs(3) == 12;
    passed += legs(0) == 0;
    passed += legs(1) == 4;
    printf("Passed %d/3 tests\n", passed);
    return 0;
}`,
    complexity: "One step",
    explain: "The compiler was happy with `+`. Only the tests showed the slip."
  },
  { id: "errors-2", title: "Wrong way round", difficulty: "Easy",
    statement: "You have some coins and you spend some. The marked line should give what is left, but the two names are the wrong way round. Fix it.",
    examples: [
      { input: "have = 10, spent = 3", output: "7" }
    ],
    constraints: ["Change only the marked line"],
    starter: String.raw`#include <stdio.h>

int left(int have, int spent)
{
    return spent - have;   /* FIX this line */
}

/* checker: you can ignore everything below */
int main(void)
{
    int passed = 0;
    passed += left(10, 3) == 7;
    passed += left(5, 5) == 0;
    passed += left(100, 1) == 99;
    printf("Passed %d/3 tests\n", passed);
    return 0;
}`,
    tests: 3,
    hints: ["Start with what you have."],
    solution: String.raw`#include <stdio.h>

int left(int have, int spent)
{
    return have - spent;
}

/* checker: you can ignore everything below */
int main(void)
{
    int passed = 0;
    passed += left(10, 3) == 7;
    passed += left(5, 5) == 0;
    passed += left(100, 1) == 99;
    printf("Passed %d/3 tests\n", passed);
    return 0;
}`,
    complexity: "One step",
    explain: "Order matters when taking away. Testing with small numbers you can do in your head finds this fast."
  },
  { id: "errors-3", title: "Name the message", difficulty: "Easy",
    statement: "Answer with a number. Which line number should you look at in `try.c:7:3: error: ...`? And when there are 5 errors, which one do you fix first (1, 2, 3, 4 or 5)?",
    examples: [
      { input: "try.c:9:1", output: "line 9" }
    ],
    constraints: ["Whole numbers only"],
    starter: String.raw`#include <stdio.h>

int line_to_check(void)
{
    return 0;   /* TODO 1 */
}

int fix_first(void)
{
    return 0;   /* TODO 2 */
}

/* checker: you can ignore everything below */
int main(void)
{
    int passed = 0;
    passed += line_to_check() == 7;
    passed += fix_first() == 1;
    printf("Passed %d/2 tests\n", passed);
    return 0;
}`,
    tests: 2,
    hints: ["The first number after the file name is the line."],
    solution: String.raw`#include <stdio.h>

int line_to_check(void)
{
    return 7;
}

int fix_first(void)
{
    return 1;
}

/* checker: you can ignore everything below */
int main(void)
{
    int passed = 0;
    passed += line_to_check() == 7;
    passed += fix_first() == 1;
    printf("Passed %d/2 tests\n", passed);
    return 0;
}`,
    complexity: "One step",
    explain: "Line number first, first error first. These two habits save hours."
  }
]);
