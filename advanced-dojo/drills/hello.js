Dojo.drills("hello", {
  intro: "You do not need coding puzzle sites yet. These drills are about typing a whole program from memory until your fingers know it.",
  map: [
    { concept: "Every program has the same frame",
      pattern: "Include, main, return",
      problems: ["Type the frame from memory", "Compile it with warnings on"],
      move: "Write the frame first, then fill in the middle." },
    { concept: "Steps run from top to bottom",
      pattern: "One instruction per line",
      problems: ["Swap two lines and predict the output"],
      move: "Read the program aloud, one line at a time." }
  ],
  drills: [
    { id: "hello-d1",
      title: "The empty frame",
      minutes: 3,
      prompt: "Without looking, write a whole program that prints `OK`. Compile it and run it.",
      solution: String.raw`#include <stdio.h>

int main(void)
{
    printf("OK\n");
    return 0;
}
`,
      tip: "Reflex: include, main, printf, return 0." },
    { id: "hello-d2",
      title: "Two pieces, one word",
      minutes: 3,
      prompt: "Print `OK` using two separate `printf` lines: one for each letter.",
      solution: String.raw`#include <stdio.h>

int main(void)
{
    printf("O");
    printf("K\n");
    return 0;
}
`,
      tip: "Reflex: only `\\n` starts a new line." },
    { id: "hello-d3",
      title: "Switch a line off",
      minutes: 3,
      prompt: "Write a program with two `printf` lines, `NO` and `OK`. Turn the first into a comment so that only `OK` prints.",
      solution: String.raw`#include <stdio.h>

int main(void)
{
    /* printf("NO\n"); */
    printf("OK\n");
    return 0;
}
`,
      tip: "Reflex: `/*` opens a note, `*/` closes it." }
  ]
});
