Dojo.problems("inout", [
  { id: "inout-1", title: "Name badge", difficulty: "Easy",
    statement: "`badge` writes into `out` instead of the screen. `sprintf` is `printf` that writes into a box of text. Make it write `Hi, NAME!` using the name it is given.",
    examples: [
      { input: "name = \"Mia\"", output: "Hi, Mia!" }
    ],
    constraints: ["Change only the marked line", "No new line at the end"],
    starter: String.raw`#include <stdio.h>
#include <string.h>

void badge(char *out, const char *name)
{
    sprintf(out, "Hi!");   /* FIX: include the name */
    (void)name;
}

/* checker: you can ignore everything below */
int main(void)
{
    char out[100];
    int passed = 0;
    badge(out, "Mia");
    passed += strcmp(out, "Hi, Mia!") == 0;
    badge(out, "Sam");
    passed += strcmp(out, "Hi, Sam!") == 0;
    printf("Passed %d/2 tests\n", passed);
    return 0;
}`,
    tests: 2,
    hints: ["The blank for a word is `%s`.", "`sprintf(out, \"Hi, %s!\", name);`"],
    solution: String.raw`#include <stdio.h>
#include <string.h>

void badge(char *out, const char *name)
{
    sprintf(out, "Hi, %s!", name);
}

/* checker: you can ignore everything below */
int main(void)
{
    char out[100];
    int passed = 0;
    badge(out, "Mia");
    passed += strcmp(out, "Hi, Mia!") == 0;
    badge(out, "Sam");
    passed += strcmp(out, "Hi, Sam!") == 0;
    printf("Passed %d/2 tests\n", passed);
    return 0;
}`,
    complexity: "One step",
    explain: "The same blanks work in `printf` and `sprintf`."
  },
  { id: "inout-2", title: "Price tag", difficulty: "Easy",
    statement: "Write the price into `out` with exactly 2 digits after the point, followed by a space and the word `coins`.",
    examples: [
      { input: "price = 2.5", output: "2.50 coins" }
    ],
    constraints: ["Change only the marked line"],
    starter: String.raw`#include <stdio.h>
#include <string.h>

void tag(char *out, double price)
{
    sprintf(out, "%f", price);   /* FIX the text in quotes */
}

/* checker: you can ignore everything below */
int main(void)
{
    char out[100];
    int passed = 0;
    tag(out, 2.5);
    passed += strcmp(out, "2.50 coins") == 0;
    tag(out, 10);
    passed += strcmp(out, "10.00 coins") == 0;
    printf("Passed %d/2 tests\n", passed);
    return 0;
}`,
    tests: 2,
    hints: ["Two digits after the point is `%.2f`."],
    solution: String.raw`#include <stdio.h>
#include <string.h>

void tag(char *out, double price)
{
    sprintf(out, "%.2f coins", price);
}

/* checker: you can ignore everything below */
int main(void)
{
    char out[100];
    int passed = 0;
    tag(out, 2.5);
    passed += strcmp(out, "2.50 coins") == 0;
    tag(out, 10);
    passed += strcmp(out, "10.00 coins") == 0;
    printf("Passed %d/2 tests\n", passed);
    return 0;
}`,
    complexity: "One step",
    explain: "`%.2f` is the usual way to show money."
  },
  { id: "inout-3", title: "Number or nonsense", difficulty: "Easy",
    statement: "`to_number` gets some typed text. If it holds a whole number, give back that number. If not, give back `-1`. The reading is done; you add the check.",
    examples: [
      { input: "\"42\"", output: "42" },
      { input: "\"cat\"", output: "-1" }
    ],
    constraints: ["Use what `sscanf` gives back"],
    starter: String.raw`#include <stdio.h>

int to_number(const char *typed)
{
    int n = 0;
    int got = sscanf(typed, "%d", &n);
    (void)got;   /* TODO: when got is not 1, return -1 */
    return n;
}

/* checker: you can ignore everything below */
int main(void)
{
    int passed = 0;
    passed += to_number("42") == 42;
    passed += to_number("0") == 0;
    passed += to_number("cat") == -1;
    passed += to_number("") == -1;
    printf("Passed %d/4 tests\n", passed);
    return 0;
}`,
    tests: 4,
    hints: ["`!=` means: is not equal.", "`if (got != 1) return -1;`"],
    solution: String.raw`#include <stdio.h>

int to_number(const char *typed)
{
    int n = 0;
    int got = sscanf(typed, "%d", &n);
    if (got != 1)
        return -1;
    return n;
}

/* checker: you can ignore everything below */
int main(void)
{
    int passed = 0;
    passed += to_number("42") == 42;
    passed += to_number("0") == 0;
    passed += to_number("cat") == -1;
    passed += to_number("") == -1;
    printf("Passed %d/4 tests\n", passed);
    return 0;
}`,
    complexity: "One pass over the text",
    explain: "Checking the return value is how a program stays calm when people type odd things."
  }
]);
