Dojo.drills("sums", {
  intro: "These three moves come up again and again: swapping, splitting into digits, and averaging.",
  map: [
    { concept: "A box holds one value at a time",
      pattern: "Use a spare box to swap",
      problems: ["Swap two numbers"],
      move: "Save the old value before you write over it." },
    { concept: "/ and % split a number",
      pattern: "Quotient and remainder",
      problems: ["Split a two digit number", "Minutes and seconds"],
      move: "Say it as: how many full groups, and what is left." }
  ],
  drills: [
    { id: "sums-d1",
      title: "Swap",
      minutes: 4,
      prompt: "Make `a = 1` and `b = 2`. Swap them using a third variable. Print `OK` if it worked.",
      solution: String.raw`#include <stdio.h>

int main(void)
{
    int a = 1, b = 2;
    int spare = a;
    a = b;
    b = spare;
    if (a == 2 && b == 1)
        printf("OK\n");
    return 0;
}
`,
      tip: "Reflex: two cups of juice need a third cup to swap." },
    { id: "sums-d2",
      title: "Tens and ones",
      minutes: 3,
      prompt: "Split 58 into its tens digit and ones digit. Print `OK` if you get 5 and 8.",
      solution: String.raw`#include <stdio.h>

int main(void)
{
    int n = 58;
    int tens = n / 10;
    int ones = n % 10;
    if (tens == 5 && ones == 8)
        printf("OK\n");
    return 0;
}
`,
      tip: "Reflex: `/ 10` drops the last digit, `% 10` keeps it." },
    { id: "sums-d3",
      title: "Average",
      minutes: 3,
      prompt: "Find the average of 1 and 2 as a `double`. Print `OK` if it is 1.5.",
      solution: String.raw`#include <stdio.h>

int main(void)
{
    int a = 1, b = 2;
    double average = (a + b) / 2.0;
    if (average == 1.5)
        printf("OK\n");
    return 0;
}
`,
      tip: "Reflex: brackets around the sum, and `2.0` underneath." }
  ]
});
