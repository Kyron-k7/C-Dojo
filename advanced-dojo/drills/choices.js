Dojo.drills("choices", {
  intro: "You are now ready for your first interview classic. Type these until the loop shape comes without thinking.",
  map: [
    { concept: "Loop and choose",
      pattern: "An if inside a for",
      problems: ["412. Fizz Buzz"],
      move: "Test the most special case first." },
    { concept: "Keep a running answer",
      pattern: "Count or total before the loop",
      problems: ["1342. Number of Steps to Reduce a Number to Zero"],
      move: "Make the box before the loop, change it inside, read it after." }
  ],
  drills: [
    { id: "choices-d1",
      title: "Count the threes",
      minutes: 4,
      prompt: "Count how many numbers from 1 to 30 divide by 3 with nothing left. Print `OK` if you get 10.",
      solution: String.raw`#include <stdio.h>

int main(void)
{
    int count = 0;
    for (int i = 1; i <= 30; i++)
        if (i % 3 == 0)
            count++;
    if (count == 10)
        printf("OK\n");
    return 0;
}
`,
      tip: "Reflex: `% 3 == 0` means divides exactly." },
    { id: "choices-d2",
      title: "Halve until one",
      minutes: 4,
      prompt: "Start at 64 and halve until you reach 1, counting the halvings. Print `OK` if there are 6.",
      solution: String.raw`#include <stdio.h>

int main(void)
{
    int n = 64, steps = 0;
    while (n > 1) {
        n /= 2;
        steps++;
    }
    if (steps == 6)
        printf("OK\n");
    return 0;
}
`,
      tip: "Reflex: something in a while loop must move towards the end." },
    { id: "choices-d3",
      title: "Fizz Buzz check",
      minutes: 5,
      prompt: "Loop from 1 to 15. Count the numbers that divide by both 3 and 5. Print `OK` if there is exactly one.",
      solution: String.raw`#include <stdio.h>

int main(void)
{
    int both = 0;
    for (int i = 1; i <= 15; i++)
        if (i % 3 == 0 && i % 5 == 0)
            both++;
    if (both == 1)
        printf("OK\n");
    return 0;
}
`,
      tip: "Reflex: `&&` means both." }
  ]
});
