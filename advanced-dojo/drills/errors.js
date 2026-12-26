Dojo.drills("errors", {
  intro: "The best way to stop fearing errors is to make them on purpose. In each drill, get a working program, break it, read the message, mend it.",
  map: [
    { concept: "The message names a line",
      pattern: "Read, jump, look one line up",
      problems: ["Remove a semicolon", "Remove a closing brace"],
      move: "Say the line number aloud, then go there." },
    { concept: "Silent slips need checking",
      pattern: "Predict, run, compare",
      problems: ["Swap + for * and spot it"],
      move: "Write the answer you expect before you run." }
  ],
  drills: [
    { id: "errors-d1",
      title: "Break the semicolon",
      minutes: 3,
      prompt: "Write a program that prints `OK`. Remove one semicolon, compile, read the line number. Put it back and run.",
      solution: String.raw`#include <stdio.h>

int main(void)
{
    printf("OK\n");
    return 0;
}
`,
      tip: "Reflex: look at the named line, then the one above." },
    { id: "errors-d2",
      title: "Break a name",
      minutes: 3,
      prompt: "Make a number called `score` holding 7, print `OK` if you like, and show it is used. Misspell it once, read the `undeclared` message, then fix it.",
      solution: String.raw`#include <stdio.h>

int main(void)
{
    int score = 7;
    if (score == 7)
        printf("OK\n");
    return 0;
}
`,
      tip: "Reflex: `undeclared` means check spelling and capitals." },
    { id: "errors-d3",
      title: "Check by hand",
      minutes: 3,
      prompt: "Work out 6 times 7 in your head. Write a program that prints `OK` only if the computer agrees.",
      solution: String.raw`#include <stdio.h>

int main(void)
{
    int answer = 6 * 7;
    if (answer == 42)
        printf("OK\n");
    return 0;
}
`,
      tip: "Reflex: know the answer before the computer tells you." }
  ]
});
