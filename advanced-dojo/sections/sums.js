Dojo.section({
  id: "sums", order: 4, track: "basics",
  title: "Variables and sums",
  blurb: "Keep numbers in named boxes, change them, and do sums. Then meet the surprise: 7 divided by 2 is not what you think.",
  quiz: [
    { kind: "predict",
      q: "What does this print?",
      code: String.raw`#include <stdio.h>
int main(void) {
    int coins = 5;
    coins = 9;
    printf("%d\n", coins);
    return 0;
}`,
      opts: ["`5`", "`14`", "`59`", "`9`"],
      a: 3,
      why: "A box holds one value. Putting a new one in throws the old one out." },
    { kind: "predict",
      q: "What does this print?",
      code: String.raw`#include <stdio.h>
int main(void) {
    int n = 4;
    n = n + 3;
    printf("%d\n", n);
    return 0;
}`,
      opts: ["`4`", "`7`", "`43`", "It cannot compile"],
      a: 1,
      why: "Work out the right side first (4 + 3), then store it on the left." },
    { kind: "predict",
      q: "What does this print?",
      code: String.raw`#include <stdio.h>
int main(void) {
    printf("%d\n", 7 / 2);
    return 0;
}`,
      opts: ["`3`", "`3.5`", "`4`", "`1`"],
      a: 0,
      why: "Both numbers are whole, so the answer is whole. The part after the point is thrown away." },
    { kind: "predict",
      q: "What does this print?",
      code: String.raw`#include <stdio.h>
int main(void) {
    printf("%d\n", 17 % 5);
    return 0;
}`,
      opts: ["`3`", "`5`", "`2`", "`12`"],
      a: 2,
      why: "17 is three 5s with 2 left over. `%` gives the left over." },
    { kind: "predict",
      q: "What does this print?",
      code: String.raw`#include <stdio.h>
int main(void) {
    printf("%d\n", 2 + 3 * 4);
    return 0;
}`,
      opts: ["`20`", "`14`", "`24`", "`9`"],
      a: 1,
      why: "Times and divide go before plus and minus. Use brackets to change that: `(2 + 3) * 4`." },
    { kind: "bug",
      q: "This should show the average, 2.5. What is wrong?",
      code: String.raw`int a = 2, b = 3;
double avg = (a + b) / 2;`,
      opts: ["The brackets are not allowed", "`avg` should be an `int`", "`a` and `b` must be on separate lines", "Whole divided by whole is whole; divide by `2.0`"],
      a: 3,
      why: "The sum is done with whole numbers before it reaches `avg`. Writing `2.0` makes it a decimal division." },
    { kind: "concept",
      q: "Which type should hold a price such as 3.75?",
      opts: ["`int`", "`char`", "`double`", "`void`"],
      a: 2,
      why: "`int` holds only whole numbers. `double` can hold a point and digits after it." }
  ],
  lesson: [
    { h: "1. Labelled jars" },
    { p: "A jar with a label holds sweets. You can look inside, or tip it out and put in something else. In C the jar is a **variable**." },
    { code: String.raw`#include <stdio.h>
int main(void) {
    int sweets = 10;
    printf("%d\n", sweets);
    sweets = 3;
    printf("%d\n", sweets);
    return 0;
}`,
      caption: "Guess both lines, then run." },
    { note: "**Your turn:** add a third change and print again." },
    { p: "`int sweets = 10;` makes the jar, names it and fills it. Later, `sweets = 3;` refills it, without `int`. The `=` means **put into**, not \"is equal\"." },

    { h: "2. A scoreboard" },
    { p: "When a team scores, you wipe the old number and write the old one plus 2." },
    { code: String.raw`#include <stdio.h>
int main(void) {
    int score = 0;
    score = score + 2;
    score += 3;
    score++;
    printf("%d\n", score);
    return 0;
}`,
      caption: "Three ways to make a number grow." },
    { table: [
      ["Short form", "Means"],
      ["`x += 3;`", "`x = x + 3;`"],
      ["`x -= 3;`", "`x = x - 3;`"],
      ["`x++;`", "add 1 to `x`"],
      ["`x--;`", "take 1 from `x`"]
    ] },
    { note: "**Your turn:** make the score end at 10." },

    { h: "3. Two kinds of jar" },
    { p: "Eggs come whole: you cannot have half an egg in the box. Milk can be any amount. `int` is for whole things, `double` is for numbers with a point." },
    { code: String.raw`#include <stdio.h>
int main(void) {
    int eggs = 6;
    double litres = 1.5;
    printf("%d eggs, %.2f litres\n", eggs, litres);
    return 0;
}`,
      caption: "`%d` for `int`, `%f` for `double`." },
    { note: "**Your turn:** double both amounts with `*=` before printing." },
    { p: "`int` and `double` are **types**: they say what kind of thing a jar holds." },

    { h: "4. Sharing biscuits" },
    { p: "Share 7 biscuits between 2 children without breaking any. Each gets 3, and 1 is left on the plate. `/` tells you how many each, `%` tells you what is left." },
    { code: String.raw`#include <stdio.h>
int main(void) {
    int biscuits = 7, children = 2;
    printf("each: %d\n", biscuits / children);
    printf("left: %d\n", biscuits % children);
    printf("broken up: %.1f\n", 7.0 / 2);
    return 0;
}`,
      caption: "Guess all three lines." },
    { table: [
      ["Sign", "Meaning", "Example"],
      ["`+`", "add", "`7 + 2` is 9"],
      ["`-`", "take away", "`7 - 2` is 5"],
      ["`*`", "times", "`7 * 2` is 14"],
      ["`/`", "divide", "`7 / 2` is 3, `7.0 / 2` is 3.5"],
      ["`%`", "left over (whole numbers only)", "`7 % 2` is 1"]
    ] },
    { note: "**Your turn:** 20 biscuits, 6 children. Say the answers before you run it." },
    { p: "Dividing two `int`s is called **integer division**. To get a point in the answer, at least one side must be a `double`." },
    { note: "Never divide a whole number by zero. The program will crash." },

    { h: "5. Which goes first" },
    { p: "In a recipe some steps must happen before others. In sums, `*`, `/` and `%` go before `+` and `-`. Brackets go before everything." },
    { code: String.raw`#include <stdio.h>
int main(void) {
    printf("%d\n", 10 - 2 * 3);
    printf("%d\n", (10 - 2) * 3);
    return 0;
}`,
      caption: "Same numbers, different answers." },
    { note: "**Your turn:** add brackets to `2 + 4 * 5` so it gives 30." }
  ],
  task: {
    title: "Minutes and marks",
    goal: "Turn 135 minutes into hours and minutes, and find the average of three marks.",
    steps: [
      "Set `hours` using `/`.",
      "Set `rest` using `%`.",
      "Set `average` so that it keeps the digits after the point."
    ],
    starter: String.raw`#include <stdio.h>

int main(void)
{
    int minutes = 135;
    int hours = 0;          /* TODO 1 */
    int rest = 0;           /* TODO 2 */
    int a = 7, b = 8, c = 10;
    double average = 0.0;   /* TODO 3 */

    printf("%d minutes is %d h %d min\n", minutes, hours, rest);
    printf("Average: %.2f\n", average);
    (void)a; (void)b; (void)c;
    return 0;
}
`,
    expected: String.raw`135 minutes is 2 h 15 min
Average: 8.33`,
    hints: [
      "There are 60 minutes in an hour.",
      "`minutes % 60` is what is left after the full hours.",
      "Divide the total by `3.0`, not `3`."
    ],
    solution: String.raw`#include <stdio.h>

int main(void)
{
    int minutes = 135;
    int hours = minutes / 60;
    int rest = minutes % 60;
    int a = 7, b = 8, c = 10;
    double average = (a + b + c) / 3.0;

    printf("%d minutes is %d h %d min\n", minutes, hours, rest);
    printf("Average: %.2f\n", average);
    return 0;
}
`,
    explain: "Integer division gives the full hours and `%` gives the rest. The `3.0` keeps the average from being cut to 8."
  }
});
