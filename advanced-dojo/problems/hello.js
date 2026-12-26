Dojo.problems("hello", [
  { id: "hello-1", title: "Say the magic word", difficulty: "Easy",
    statement: "Change only the word between the quotes on the marked line so that it says `please`. Leave the rest of the file alone: it is a checker that tests your answer. Save it, compile it, run it.",
    examples: [
      { input: "nothing", output: "please" }
    ],
    constraints: ["All small letters", "No spaces inside the quotes"],
    starter: String.raw`#include <stdio.h>
#include <string.h>

const char *magic(void)
{
    return "???";   /* TODO: change the word between the quotes */
}

/* checker: you can ignore everything below */
int main(void)
{
    int passed = 0;
    passed += strcmp(magic(), "please") == 0;
    printf("Passed %d/1 tests\n", passed);
    return 0;
}`,
    tests: 1,
    hints: ["Replace the three question marks.", "Keep the quotes and the semicolon."],
    solution: String.raw`#include <stdio.h>
#include <string.h>

const char *magic(void)
{
    return "please";
}

/* checker: you can ignore everything below */
int main(void)
{
    int passed = 0;
    passed += strcmp(magic(), "please") == 0;
    printf("Passed %d/1 tests\n", passed);
    return 0;
}`,
    complexity: "One step",
    explain: "`return` hands something back. Here it hands back a string, the text between the quotes."
  },
  { id: "hello-2", title: "Two lines in one go", difficulty: "Easy",
    statement: "Make the marked text into two lines: `Good` on the first and `morning` on the second. Each line must end with a new line. Change only the text between the quotes.",
    examples: [
      { input: "nothing", output: "Good\nmorning" }
    ],
    constraints: ["Two new line marks", "No extra spaces"],
    starter: String.raw`#include <stdio.h>
#include <string.h>

const char *greeting(void)
{
    return "Good morning";   /* TODO: make this two lines */
}

/* checker: you can ignore everything below */
int main(void)
{
    int passed = 0;
    passed += strcmp(greeting(), "Good\nmorning\n") == 0;
    printf("%s", greeting());
    printf("\nPassed %d/1 tests\n", passed);
    return 0;
}`,
    tests: 1,
    hints: ["The new line mark is `\\n`.", "One goes right after `Good`, one right after `morning`. Remove the space."],
    solution: String.raw`#include <stdio.h>
#include <string.h>

const char *greeting(void)
{
    return "Good\nmorning\n";
}

/* checker: you can ignore everything below */
int main(void)
{
    int passed = 0;
    passed += strcmp(greeting(), "Good\nmorning\n") == 0;
    printf("%s", greeting());
    printf("\nPassed %d/1 tests\n", passed);
    return 0;
}`,
    complexity: "One step",
    explain: "One string can hold several lines. `\\n` is a single invisible character that means: next line."
  },
  { id: "hello-3", title: "Name the tools", difficulty: "Easy",
    statement: "Answer two questions by changing the words between the quotes. What is the name of the translator you installed? How do you run a program called `hello` in the current folder?",
    examples: [
      { input: "the first answer is three small letters", output: "???" }
    ],
    constraints: ["Small letters only", "No spaces"],
    starter: String.raw`#include <stdio.h>
#include <string.h>

const char *translator(void)
{
    return "?";   /* TODO 1: the name of the translator */
}

const char *run_command(void)
{
    return "?";   /* TODO 2: what you type to run hello */
}

/* checker: you can ignore everything below */
int main(void)
{
    int passed = 0;
    passed += strcmp(translator(), "gcc") == 0;
    passed += strcmp(run_command(), "./hello") == 0;
    printf("Passed %d/2 tests\n", passed);
    return 0;
}`,
    tests: 2,
    hints: ["Look at step 4 of the lesson.", "The run command starts with a dot and a slash."],
    solution: String.raw`#include <stdio.h>
#include <string.h>

const char *translator(void)
{
    return "gcc";
}

const char *run_command(void)
{
    return "./hello";
}

/* checker: you can ignore everything below */
int main(void)
{
    int passed = 0;
    passed += strcmp(translator(), "gcc") == 0;
    passed += strcmp(run_command(), "./hello") == 0;
    printf("Passed %d/2 tests\n", passed);
    return 0;
}`,
    complexity: "One step",
    explain: "`gcc` compiles. `./` means: look in this folder."
  }
]);
