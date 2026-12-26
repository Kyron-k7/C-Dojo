Dojo.drills("inout", {
  intro: "Printing and reading are moves you will make in almost every program. Type each one from memory.",
  map: [
    { concept: "Blanks are filled in order",
      pattern: "Format and values",
      problems: ["Print a sentence with two numbers"],
      move: "Count the blanks, count the values: they must match." },
    { concept: "Input can be anything",
      pattern: "Read, check, use",
      problems: ["Read one number safely", "Read one line safely"],
      move: "Never use a box before checking that it was filled." }
  ],
  drills: [
    { id: "inout-d1",
      title: "Blanks",
      minutes: 3,
      prompt: "Use one `printf` with two `%c` blanks to print `OK`.",
      solution: String.raw`#include <stdio.h>

int main(void)
{
    printf("%c%c\n", 'O', 'K');
    return 0;
}
`,
      tip: "Reflex: single quotes for one character, double quotes for text." },
    { id: "inout-d2",
      title: "Safe number",
      minutes: 4,
      prompt: "Read a number from the fixed text `\"8\"` with `sscanf`. Print `OK` only if it was read and equals 8.",
      solution: String.raw`#include <stdio.h>

int main(void)
{
    int n = 0;
    if (sscanf("8", "%d", &n) == 1 && n == 8)
        printf("OK\n");
    return 0;
}
`,
      tip: "Reflex: `&` on the box, and check for 1. `&&` means both must be true." },
    { id: "inout-d3",
      title: "Safe line",
      minutes: 5,
      prompt: "Write a program that reads one line with `fgets` and prints `OK`, whether or not a line arrived.",
      solution: String.raw`#include <stdio.h>

int main(void)
{
    char line[80];
    if (fgets(line, sizeof line, stdin) != NULL)
        printf("OK\n");
    else
        printf("OK\n");
    return 0;
}
`,
      tip: "Reflex: `fgets(box, size of box, stdin)`, and compare with `NULL`." }
  ]
});
