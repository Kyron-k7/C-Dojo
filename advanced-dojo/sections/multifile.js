Dojo.section({
  id: "multifile", order: 16, track: "basics",
  title: "Programs in several files",
  blurb: "Split a program into a list of promises (.h), the work itself (.c) and a small Makefile that rebuilds what changed.",
  quiz: [
    { kind: "concept",
      q: "What usually goes into a `.h` file?",
      opts: ["The bodies of all the functions", "The finished program", "Function declarations and type definitions that other files need", "The text the program prints"],
      a: 2,
      why: "A header is the list of what a module offers. The bodies live in the matching `.c` file." },
    { kind: "read",
      q: "What does this line do?",
      code: String.raw`#include "greet.h"`,
      opts: ["It pastes the text of `greet.h` here before compiling", "It compiles `greet.c`", "It runs the function `greet`", "It copies `greet.h` next to the program"],
      a: 0,
      why: "`#include` is plain copy and paste, done before the compiler reads your code. It does not compile any other file." },
    { kind: "bug",
      q: "`main.c` calls `greet`, which is written in `greet.c`. This command ends with `undefined reference to 'greet'`. Why?",
      code: String.raw`gcc main.c -o app`,
      opts: ["`greet.h` has too many lines", "`greet.c` was not given to gcc", "`-o app` must come first", "A function cannot live in another file"],
      a: 1,
      why: "The header only promises that `greet` exists. The body is in `greet.c`, so list it too: `gcc main.c greet.c -o app`." },
    { kind: "concept",
      q: "What are the three lines `#ifndef`, `#define` and `#endif` around a header for?",
      opts: ["They make the program run faster", "They hide the header from other people", "They delete unused functions", "They stop the contents being taken in twice by one `.c` file"],
      a: 3,
      why: "If the header is included a second time, the name is already defined, so everything up to `#endif` is skipped." },
    { kind: "predict",
      q: "What does this print?",
      code: String.raw`#include <stdio.h>
#define SEEN
int main(void) {
#ifndef SEEN
    printf("A");
#endif
    printf("B\n");
}`,
      opts: ["`AB`", "`B`", "`A`", "Nothing"],
      a: 1,
      why: "`#ifndef SEEN` means: keep this only if `SEEN` is not defined. It is defined, so the `A` line is removed before compiling." },
    { kind: "eye",
      q: "Both `a.c` and `b.c` include `count.h`, and linking fails with `multiple definition of 'count'`. What is wrong in the header?",
      code: String.raw`/* count.h */
#ifndef COUNT_H
#define COUNT_H
int count = 0;
#endif`,
      opts: ["It defines a variable, so each `.c` file makes its own `count`", "The include guard is spelled wrong", "`count` must be a `char`", "A header may be included by one file only"],
      a: 0,
      why: "The guard works inside one `.c` file at a time. Put `extern int count;` in the header and `int count = 0;` in exactly one `.c` file." },
    { kind: "concept",
      q: "You change only `greet.c` and type `make`. With a normal Makefile, what happens?",
      opts: ["Everything is rebuilt from nothing", "Nothing, until you delete the program", "`main.c` is compiled again but `greet.c` is not", "`greet.c` is compiled again, then the program is linked"],
      a: 3,
      why: "`make` compares file times. Only targets older than the files they depend on are rebuilt." }
  ],
  lesson: [
    { h: "1. The menu and the kitchen" },
    { p: "In a cafe you read the menu. It says what you can order. The cooking happens in the kitchen. You order without knowing the recipe. A program can be split the same way." },
    { list: [
      "`greet.h` is the menu: it says which functions exist.",
      "`greet.c` is the kitchen: it has the function bodies.",
      "`main.c` is the customer: it orders."
    ] },
    { p: "Make a new folder and type these three files." },
    { code: String.raw`/* greet.h */
#ifndef GREET_H
#define GREET_H

void greet(const char *name);

#endif`,
      caption: "The menu: one line per function, ending in a semicolon." },
    { code: String.raw`/* greet.c */
#include <stdio.h>
#include "greet.h"

void greet(const char *name)
{
    printf("Hello, %s!\n", name);
}`,
      caption: "The kitchen." },
    { diagram: String.raw`/* main.c */
#include "greet.h"

int main(void)
{
    greet("Mina");
    return 0;
}`,
      caption: "The customer. Guess what it prints." },
    { code: String.raw`gcc -std=c11 -Wall -Wextra main.c greet.c -o app
./app` },
    { p: "It prints `Hello, Mina!`. You give gcc every `.c` file. You do not list the `.h` file, because `#include` already pastes it in." },
    { note: "**Your turn:** add `void bye(const char *name);` to the menu, write it in `greet.c`, and call it from `main.c`." },
    { h: "2. Forget the kitchen" },
    { p: "Now build with `main.c` only: `gcc main.c -o app`. The build stops with `undefined reference to 'greet'`. The menu promised a dish and no kitchen cooked it." },
    { note: "**Your turn:** try it, and find the words `undefined reference` in the message." },
    { p: "The line in the header is a **declaration**. The body in the `.c` file is the **definition**. Joining the compiled pieces is called **linking**." },
    { h: "3. The stamp on your hand" },
    { p: "At a fair they stamp your hand. Come again and they see the stamp and do not charge you twice. A header needs the same stamp, because one file can include it twice, often through another header." },
    { code: String.raw`#ifndef POINT_H      /* no stamp yet? */
#define POINT_H      /* stamp it      */

struct point { int x; int y; };

#endif               /* end of the stamped part */` },
    { p: "This is an **include guard**. Without it, including this struct twice gives `redefinition of 'struct point'`." },
    { note: "**Your turn:** put these lines in `point.h`, include it twice in one file and build. Then delete the three guard lines, build again and read the error." },
    { h: "4. Shared variables" },
    { p: "Put variables in a `.c` file, not in a header. If another file must use one, the header says `extern int score;` and one `.c` file says `int score = 0;`. A function or variable marked `static` stays private to its own file." },
    { h: "5. A shopping list for the computer" },
    { p: "Typing the long command again and again is dull. A `Makefile` writes it down once. Each rule says: to make this, I need these, so run this command." },
    { diagram: String.raw`CFLAGS = -std=c11 -Wall -Wextra

app: main.o greet.o
	gcc main.o greet.o -o app

main.o: main.c greet.h
	gcc $(CFLAGS) -c main.c

greet.o: greet.c greet.h
	gcc $(CFLAGS) -c greet.c

clean:
	rm -f app main.o greet.o`,
      caption: "Save as Makefile. Each command line starts with a Tab, not spaces." },
    { p: "Type `make`. It runs the three gcc commands. Type `make` again and it says `make: 'app' is up to date.`" },
    { note: "**Your turn:** change the text in `greet.c`, type `make`, and see which commands run. `main.c` is left alone." },
    { p: "`-c` means compile only and do not link. It makes an **object file** ending in `.o`. `make clean` removes what was built." },
    { note: "`.h` says what exists. `.c` does the work. Guard every header. Give gcc every `.c` file.", kind: "remember" },
    { note: "`undefined reference` often means a body is missing from the build. `multiple definition` means the same thing has two bodies, often a variable defined in a header.", kind: "watch" }
  ],
  task: {
    title: "A score keeper in three parts",
    goal: "Here the three files are folded into one, with comments showing where each part would live. Finish the module so the other code uses the score only through functions. This trains declarations, definitions and private state.",
    steps: [
      "Read the three parts. The top one is the future header.",
      "Make `score_add` add points, ignoring negative numbers.",
      "Check that `score_get` returns the score.",
      "Make `score_reset` set it to 0.",
      "Extra: copy the parts into real `score.h`, `score.c` and `main.c` files and build them with gcc."
    ],
    starter: String.raw`#include <stdio.h>

/* ---- score.h ---- */
void score_add(int points);
int score_get(void);
void score_reset(void);

/* ---- score.c ---- */
static int score;          /* private to score.c */

void score_add(int points)
{
    /* TODO: ignore negative points */
    (void)points;
}

int score_get(void)
{
    return score;
}

void score_reset(void)
{
    /* TODO */
}

/* ---- main.c ---- */
int main(void)
{
    score_add(5);
    score_add(10);
    score_add(-3);
    printf("score: %d\n", score_get());
    score_reset();
    printf("after reset: %d\n", score_get());
    return 0;
}`,
    expected: String.raw`score: 15
after reset: 0`,
    hints: [
      "Adding is `score += points;`, but only when `points > 0`.",
      "`score_get` already returns the variable.",
      "Reset is one assignment: `score = 0;`."
    ],
    solution: String.raw`#include <stdio.h>

/* ---- score.h ---- */
void score_add(int points);
int score_get(void);
void score_reset(void);

/* ---- score.c ---- */
static int score;          /* private to score.c */

void score_add(int points)
{
    if (points > 0)
        score += points;
}

int score_get(void)
{
    return score;
}

void score_reset(void)
{
    score = 0;
}

/* ---- main.c ---- */
int main(void)
{
    score_add(5);
    score_add(10);
    score_add(-3);
    printf("score: %d\n", score_get());
    score_reset();
    printf("after reset: %d\n", score_get());
    return 0;
}`,
    explain: "The declarations at the top are what `main` is allowed to know. `score` is `static`, so in the real three-file version `main.c` could not touch it: it must go through the functions, and that is where the rule about negative points lives."
  }
});
