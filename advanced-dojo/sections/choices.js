Dojo.section({
  id: "choices", order: 5, track: "basics",
  title: "Deciding and repeating",
  blurb: "Let your program choose what to do and do things many times. Then build your first game.",
  quiz: [
    { kind: "predict",
      q: "What does this print?",
      code: String.raw`#include <stdio.h>
int main(void) {
    int temp = 5;
    if (temp > 20)
        printf("shorts\n");
    else
        printf("coat\n");
    return 0;
}`,
      opts: ["`coat`", "`shorts`", "Both words", "Nothing"],
      a: 0,
      why: "5 is not bigger than 20, so the `else` part runs." },
    { kind: "concept",
      q: "Which sign asks \"are these equal?\"",
      opts: ["`=`", "`!=`", "`==`", "`>=`"],
      a: 2,
      why: "`==` asks a question. A single `=` puts a value into a box." },
    { kind: "predict",
      q: "What does this print?",
      code: String.raw`#include <stdio.h>
int main(void) {
    for (int i = 0; i < 3; i++)
        printf("%d ", i);
    printf("\n");
    return 0;
}`,
      opts: ["`1 2 3`", "`0 1 2 3`", "`3`", "`0 1 2`"],
      a: 3,
      why: "`i` starts at 0 and the loop runs while `i < 3`. So 0, 1 and 2." },
    { kind: "predict",
      q: "What does this print?",
      code: String.raw`#include <stdio.h>
int main(void) {
    int n = 8;
    while (n > 1)
        n = n / 2;
    printf("%d\n", n);
    return 0;
}`,
      opts: ["`8`", "`1`", "`4`", "`0`"],
      a: 1,
      why: "8 becomes 4, then 2, then 1. Now `n > 1` is false, so it stops." },
    { kind: "bug",
      q: "What goes wrong here?",
      code: String.raw`int i = 1;
while (i <= 5) {
    printf("%d\n", i);
}`,
      opts: ["It prints nothing", "`i` never changes, so it never stops", "`<=` is not a real sign", "It stops after one round"],
      a: 1,
      why: "Something inside the loop must move towards the end, for example `i++;`. Press Ctrl+C to stop a stuck program." },
    { kind: "predict",
      q: "What does this print?",
      code: String.raw`#include <stdio.h>
int main(void) {
    int score = 75;
    if (score >= 50)
        printf("pass\n");
    else if (score >= 70)
        printf("great\n");
    else
        printf("try again\n");
    return 0;
}`,
      opts: ["`great`", "`pass` and `great`", "`pass`", "`try again`"],
      a: 2,
      why: "The first true test wins and the rest are skipped. To reach `great`, test 70 before 50." },
    { kind: "read",
      q: "What is in `total` after this loop?",
      code: String.raw`int total = 0;
for (int i = 1; i <= 4; i++)
    total += i;`,
      opts: ["`4`", "`6`", "`5`", "`10`"],
      a: 3,
      why: "It adds 1 + 2 + 3 + 4." }
  ],
  lesson: [
    { h: "1. A fork in the path" },
    { p: "If it is raining, take an umbrella. Otherwise, take sunglasses. You do one or the other, never both." },
    { code: String.raw`#include <stdio.h>
int main(void) {
    int raining = 1;
    if (raining == 1) {
        printf("Take an umbrella\n");
    } else {
        printf("Take sunglasses\n");
    }
    return 0;
}`,
      caption: "Guess, then run." },
    { note: "**Your turn:** set `raining` to 0." },
    { p: "This is an **if statement**. The curly brackets hold the steps for each path." },

    { h: "2. Questions with yes or no" },
    { table: [
      ["Sign", "Question"],
      ["`==`", "equal?"],
      ["`!=`", "not equal?"],
      ["`<` and `>`", "smaller? bigger?"],
      ["`<=` and `>=`", "smaller or equal? bigger or equal?"],
      ["`&&`", "are both true?"],
      ["`||`", "is at least one true?"]
    ] },
    { code: String.raw`#include <stdio.h>
int main(void) {
    int age = 12;
    if (age < 5) {
        printf("free\n");
    } else if (age < 16) {
        printf("child ticket\n");
    } else {
        printf("adult ticket\n");
    }
    return 0;
}`,
      caption: "The tests are tried from the top. The first true one wins." },
    { note: "**Your turn:** try ages 3, 5, 16 and 40. Guess each first." },
    { p: "These signs are **comparisons**. Remember: `=` puts, `==` asks." },

    { h: "3. Laps of the track" },
    { p: "\"Run 5 laps and count them.\" You start at lap 1, keep going while the lap number is 5 or less, and add 1 after each lap." },
    { code: String.raw`#include <stdio.h>
int main(void) {
    for (int lap = 1; lap <= 5; lap++) {
        printf("lap %d\n", lap);
    }
    return 0;
}`,
      caption: "Start; keep going while; after each round." },
    { note: "**Your turn:** count down from 5 to 1. You need `>=` and `lap--`." },
    { p: "This is a **for loop**. Use it when you know how many times. Programmers often count from 0, using `i < 5`." },

    { h: "4. Stir until smooth" },
    { p: "You do not count the stirs. You stir **while** there are lumps." },
    { code: String.raw`#include <stdio.h>
int main(void) {
    int lumps = 10;
    int stirs = 0;
    while (lumps > 0) {
        lumps = lumps - 3;
        stirs++;
    }
    printf("%d stirs\n", stirs);
    return 0;
}`,
      caption: "Guess the number of stirs." },
    { note: "**Your turn:** start with 20 lumps." },
    { p: "This is a **while loop**. Use it when you do not know how many times. The word `break;` inside a loop jumps straight out of it." },

    { h: "Level project: the guessing game" },
    { p: "**Goal:** the computer picks a secret number from 1 to 100. The player guesses. After each guess the program says too high, too low or correct, and at the end how many tries it took." },
    { p: "Two new tools. These lines give a different secret number on most runs. They need `#include <stdlib.h>` and `#include <time.h>` at the top:" },
    { code: String.raw`srand((unsigned)time(NULL));        /* shuffle once, at the start */
int secret = rand() % 100 + 1;      /* a number from 1 to 100 */` },
    { p: "Build it in small steps. Compile and run after **every** step." },
    { list: [
      "Start with an empty `main` that prints a welcome line.",
      "Set `secret` to 42 for now, so that you can test.",
      "Read one guess with `scanf` and check that it gave back 1.",
      "Use `if`, `else if` and `else` to print too low, too high or correct.",
      "Put the reading and the answer inside a `while` loop that ends when the guess is right.",
      "If `scanf` does not give back 1, say goodbye and `break`. Otherwise a typed word would make the loop spin for ever.",
      "Count the tries and print the count at the end.",
      "Replace 42 with the random number."
    ] },
    { diagram: String.raw`I am thinking of a number from 1 to 100.
Your guess: 50
Too high.
Your guess: 25
Too low.
Your guess: 37
Correct! You needed 3 tries.`,
      caption: "A sample run. The numbers after \"Your guess:\" were typed by the player." },
    { note: "**Extra:** allow only 7 tries. Is that always enough if you guess cleverly?" },
    { p: "Finished it? You can now make choices and repeat things. Next comes **Variables and Types**, which looks closely at what is really inside those boxes." }
  ],
  task: {
    title: "Even, odd and a total",
    goal: "Go through the numbers 1 to 6. Say whether each is even or odd, then print their total.",
    steps: [
      "Make the loop run from 1 to 6.",
      "Use `%` and `if` to choose the word.",
      "Add each number to `total`."
    ],
    starter: String.raw`#include <stdio.h>

int main(void)
{
    int total = 0;
    for (int i = 1; i <= 3; i++) {   /* TODO 1: go up to 6 */
        printf("%d odd\n", i);       /* TODO 2: even or odd? */
        /* TODO 3: add i to total */
    }
    printf("total %d\n", total);
    return 0;
}
`,
    expected: String.raw`1 odd
2 even
3 odd
4 even
5 odd
6 even
total 21`,
    hints: [
      "A number is even when `i % 2 == 0`.",
      "Use `if (...) { ... } else { ... }` around two `printf` lines.",
      "`total += i;`"
    ],
    solution: String.raw`#include <stdio.h>

int main(void)
{
    int total = 0;
    for (int i = 1; i <= 6; i++) {
        if (i % 2 == 0)
            printf("%d even\n", i);
        else
            printf("%d odd\n", i);
        total += i;
    }
    printf("total %d\n", total);
    return 0;
}
`,
    explain: "The loop repeats, the `if` chooses, and `total` remembers across rounds because it was made before the loop."
  }
});
