Dojo.section({
  id: "errors", order: 2, track: "basics",
  title: "Reading error messages",
  blurb: "Every programmer sees errors all day. They are not a telling off. Learn to read them and fix them one at a time.",
  quiz: [
    { kind: "read",
      q: "In `hello.c:4:5: error: ...`, what does the `4` tell you?",
      opts: ["There are 4 errors", "The problem was noticed on line 4", "This is the 4th time you compiled", "The error is worth 4 points"],
      a: 1,
      why: "The pattern is file name, line number, column number." },
    { kind: "concept",
      q: "The compiler shows 12 errors. What do you do first?",
      opts: ["Delete the file and start again", "Fix the last one", "Fix the first one, then compile again", "Fix all 12 before compiling"],
      a: 2,
      why: "One early mistake often confuses the compiler about everything after it. Many of the 12 may vanish." },
    { kind: "concept",
      q: "What is the difference between an error and a warning?",
      opts: ["After an error there is no new program; after a warning there is, but something looks wrong", "They are the same thing", "A warning stops the program being made; an error does not", "Warnings are only about spelling"],
      a: 0,
      why: "An error means `gcc` could not translate. A warning means it could, but it doubts you meant it. Fix warnings too." },
    { kind: "bug",
      q: "What is wrong?",
      code: String.raw`#include <stdio.h>
int main(void) {
    printf("Hi\n);
    return 0;
}`,
      opts: ["`Hi` needs a capital I", "`return 0` is not allowed", "`main` is spelled wrong", "The closing quote is missing"],
      a: 3,
      why: "The text must start and end with a quote. gcc says `missing terminating \" character`." },
    { kind: "bug",
      q: "gcc says `'total' undeclared`. Why?",
      code: String.raw`#include <stdio.h>
int main(void) {
    int Total = 5;
    printf("%d\n", total);
    return 0;
}`,
      opts: ["5 is too small", "C treats capital and small letters as different, so `total` was never made", "`printf` cannot show numbers", "`int` should be written `number`"],
      a: 1,
      why: "`Total` and `total` are two different names." },
    { kind: "read",
      q: "The error points at line 5, but line 5 looks fine. Where should you look next?",
      opts: ["At the last line of the file", "At the `#include` line", "At the line just above, line 4", "Nowhere, the compiler is wrong"],
      a: 2,
      why: "A missing semicolon on line 4 is often only noticed when the compiler reaches line 5." },
    { kind: "predict",
      q: "This compiles with no errors. What does it print?",
      code: String.raw`#include <stdio.h>
int main(void) {
    int eggs = 6;
    int cartons = 2;
    printf("%d\n", eggs + cartons);
    return 0;
}`,
      opts: ["`8`", "`12`", "`62`", "Nothing"],
      a: 0,
      why: "It adds. If you wanted all the eggs, 12, you meant `*`. The compiler cannot know what you meant: you must test." }
  ],
  lesson: [
    { h: "1. The teacher's red pen" },
    { p: "Imagine a teacher who reads your recipe and circles anything that makes no sense. The circle is not anger. It says **where** to look. `gcc` is that teacher." },
    { p: "Start with a program that works. Type it into `try.c`." },
    { code: String.raw`#include <stdio.h>
int main(void) {
    int apples = 3;
    printf("I have %d apples\n", apples);
    return 0;
}`,
      caption: "`%d` is a gap where the number goes. It prints: I have 3 apples." },
    { note: "**Your turn:** remove the semicolon after `3`. Compile. Read what appears before you fix it." },

    { h: "2. Reading one message" },
    { diagram: String.raw`try.c:4:5: error: expected ',' or ';' before 'printf'
  |   | |    |                  |
  |   | |    |                  what is wrong
  |   | |    how serious it is
  |   | how far along the line
  |   line number
  file name`,
      caption: "Your message may be worded a little differently." },
    { p: "Notice it says line 4, yet the semicolon is missing from line 3. The compiler only saw the trouble when it met the next word. So **check the line it names, then the line above**. To see line numbers, run `nano -l try.c`." },

    { h: "3. First one first" },
    { p: "If one domino falls, many fall. One small slip can produce a whole screen of messages. Scroll up to the **first** one, fix only that, compile again." },
    { diagram: String.raw`gcc -Wall -Wextra try.c -o try
   read the FIRST message
   fix that one thing
   compile again`,
      caption: "Repeat until nothing is printed." },

    { h: "4. Red and yellow" },
    { p: "A red traffic light stops you. A yellow one lets you pass but says: careful. An **error** is red: no new program is made. A **warning** is yellow: you get a program, but it may not do what you meant." },
    { note: "Careful: after an error, `./try` still runs the **old** program. Fix the error first." },
    { code: String.raw`#include <stdio.h>
int main(void) {
    int cups = 2;
    int spoons = 4;
    printf("%d\n", cups);
    return spoons - 4;
}`,
      caption: "It prints 2 with no warnings." },
    { note: "**Your turn:** change the last line to `return 0;` and compile. gcc warns that `spoons` is unused. It still makes the program." },

    { h: "5. The usual suspects" },
    { table: [
      ["Message contains", "Likely cause"],
      ["`expected ';'`", "a missing semicolon, often on the line above"],
      ["`undeclared`", "a name you never made, or a spelling or capital letter slip"],
      ["`missing terminating \" character`", "a missing quote"],
      ["`expected declaration or statement at end of input`", "a missing `}`"],
      ["`implicit declaration of function`", "a misspelled word like `print`, or a missing `#include`"],
      ["`unused variable`", "you made something and never used it"],
      ["`suggest parentheses around assignment`", "you wrote `=` where you meant `==`"]
    ] },
    { p: "Here is a broken program. Find all three slips before reading the caption." },
    { diagram: String.raw`#include <stdio.h>
int main(void) {
    int age = 9
    printf("Age: %d\n", Age);
    return 0;`,
      caption: "Missing semicolon, capital A in Age, missing closing brace." },

    { h: "6. When there is no message" },
    { p: "A spell checker will not notice that you wrote the wrong price. The compiler checks the grammar, not your idea. So always run the program and compare with what you expected." },
    { code: String.raw`#include <stdio.h>
int main(void) {
    int price = 5;
    int count = 3;
    printf("Total: %d\n", price + count);
    return 0;
}`,
      caption: "Guess what a shop should charge for 3 things at 5 coins. Now run it." },
    { note: "**Your turn:** fix it so it prints 15." },
    { p: "The grown-up words: a slip the compiler catches is a **compile error**. A slip that only shows when you run it is a **bug**, and hunting it is **debugging**." }
  ],
  task: {
    title: "The broken shop",
    goal: "The program compiles, but it lies. Fix the two sums so the output matches.",
    steps: [
      "Save it as `task.c`, compile and run.",
      "Work out on paper what each line should show.",
      "Fix the total.",
      "Fix the change."
    ],
    starter: String.raw`#include <stdio.h>

int main(void)
{
    int price = 4;
    int count = 3;
    int paid = 20;
    printf("Total: %d\n", price + count);
    printf("Change: %d\n", paid - price);
    return 0;
}
`,
    expected: String.raw`Total: 12
Change: 8`,
    hints: [
      "`*` means times.",
      "Change is what you paid minus the whole total.",
      "The total is `price * count`."
    ],
    solution: String.raw`#include <stdio.h>

int main(void)
{
    int price = 4;
    int count = 3;
    int paid = 20;
    printf("Total: %d\n", price * count);
    printf("Change: %d\n", paid - price * count);
    return 0;
}
`,
    explain: "No message ever appeared, because the grammar was fine. Only checking the answer by hand caught it."
  }
});
