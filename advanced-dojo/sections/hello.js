Dojo.section({
  id: "hello", order: 1, track: "basics",
  title: "Your first program",
  blurb: "Never written a program before? Start here. Install the tools, write five lines, and make the computer say hello.",
  quiz: [
    { kind: "concept",
      q: "What is a program?",
      opts: ["A part inside the computer", "A list of instructions the computer follows", "A picture on the screen", "A kind of cable"],
      a: 1,
      why: "A program is like a recipe: a list of steps, done in order. You will write the steps." },
    { kind: "predict",
      q: "What does this print?",
      code: String.raw`#include <stdio.h>
int main(void) {
    printf("Tea\n");
    printf("Cake\n");
    return 0;
}`,
      opts: ["`TeaCake` on one line", "`Cake` then `Tea`", "`Tea` then `Cake`, on two lines", "Only `Cake`"],
      a: 2,
      why: "The computer works from top to bottom. Each `\\n` moves to a new line." },
    { kind: "predict",
      q: "What does this print?",
      code: String.raw`#include <stdio.h>
int main(void) {
    printf("Sun");
    printf("flower\n");
    return 0;
}`,
      opts: ["`Sunflower`", "`Sun` then `flower` on two lines", "`Sun flower`", "Only `Sun`"],
      a: 0,
      why: "`printf` adds nothing by itself. With no `\\n` and no space, the next words stick on." },
    { kind: "concept",
      q: "What does `gcc` do?",
      opts: ["It saves your file", "It turns on the computer", "It checks your spelling in English", "It turns your C text into a program the computer can run"],
      a: 3,
      why: "`gcc` is a **compiler**: a translator from C, which you can read, to instructions the machine can run." },
    { kind: "concept",
      q: "You changed `hello.c` and ran `./hello`, but you still see the old words. Why?",
      opts: ["You must restart the computer", "You did not compile again, so `hello` is still the old program", "C remembers the first words for ever", "`./hello` only works once"],
      a: 1,
      why: "The file you write and the program you run are two different files. Save, compile, then run." },
    { kind: "bug",
      q: "What is missing?",
      code: String.raw`#include <stdio.h>
int main(void) {
    printf("Hi\n")
    return 0;
}`,
      opts: ["A second `\\n`", "A full stop after `Hi`", "A semicolon `;` after the `printf` line", "Nothing is missing"],
      a: 2,
      why: "In C, a semicolon ends an instruction, like a full stop ends a sentence." },
    { kind: "read",
      q: "In a C program, where does the computer start working?",
      opts: ["At the line with `#include`", "At the last line of the file", "Anywhere it likes", "At the first line inside `main`"],
      a: 3,
      why: "`main` is the front door of every C program. The steps between its `{` and `}` run first." }
  ],
  lesson: [
    { h: "How to use this page" },
    { p: "Do the tabs from left to right: **Quiz** (guess, it is fine to be wrong), **Lesson**, **Task**, then **Problems**. You do not need to know anything yet." },

    { h: "1. A recipe card" },
    { p: "A recipe says: boil water, add tea, pour. You do the steps in order. A computer is a cook who does **exactly** what the card says, very fast, and never guesses what you meant. The card is called a **program**. The language we write it in is called **C**." },

    { h: "2. Get your tools" },
    { p: "You need a **terminal** (a window where you type commands) and a tool called `gcc`. On Ubuntu, open the app called Terminal. On Windows, first install Ubuntu through WSL: open PowerShell as administrator, type `wsl --install`, restart, then open Ubuntu." },
    { p: "Now type these two commands, pressing Enter after each:" },
    { diagram: String.raw`sudo apt update
sudo apt install build-essential`,
      caption: "It asks for your password. Nothing shows while you type it. That is normal." },
    { p: "Check that it worked by typing `gcc --version`. If you see a version number, you are ready." },

    { h: "3. Write your first card" },
    { p: "Make a home for your work, then open a new file with a simple editor called `nano`:" },
    { diagram: String.raw`mkdir dojo
cd dojo
nano hello.c`,
      caption: "In nano: type the program, press Ctrl+O then Enter to save, and Ctrl+X to leave." },
    { p: "Type this yourself. Do not copy and paste: your fingers learn too." },
    { code: String.raw`#include <stdio.h>
int main(void) {
    printf("Hello!\n");
    return 0;
}`,
      caption: "Guess what it will show. Then follow step 4." },

    { h: "4. Translate, then run" },
    { p: "The computer cannot read your file as it is. A translator turns it into something it can run. Type:" },
    { diagram: String.raw`gcc -Wall -Wextra hello.c -o hello
./hello`,
      caption: "First line: translate. Second line: run. No message from the first line is good news." },
    { table: [
      ["Piece", "What it means"],
      ["`gcc`", "the translator"],
      ["`-Wall -Wextra`", "please warn me about anything suspicious"],
      ["`hello.c`", "the file you wrote"],
      ["`-o hello`", "name the finished program `hello`"],
      ["`./hello`", "run the program called `hello` in this folder"]
    ] },
    { note: "**Your turn:** change the words to greet yourself. Save, compile, run. Always all three." },
    { p: "The grown-up words: your file is the **source code**, the translator is the **compiler**, and translating is called **compiling**." },

    { h: "5. What each line says" },
    { table: [
      ["Line", "Plain meaning"],
      ["`#include <stdio.h>`", "bring in the toolbox for printing and typing"],
      ["`int main(void) {`", "the front door: start here"],
      ["`printf(\"Hello!\\n\");`", "show these words"],
      ["`return 0;`", "finished, all went well"],
      ["`}`", "the end of `main`"]
    ] },
    { p: "You do not need to understand every symbol today. `int`, `void` and `return` will make sense later." },

    { h: "6. Lines and new lines" },
    { p: "Think of a typewriter. The words appear one after another. Only when you push the lever does it drop to the next line. In C the lever is `\\n`." },
    { code: String.raw`#include <stdio.h>
int main(void) {
    printf("one ");
    printf("two\n");
    printf("three\n");
    return 0;
}`,
      caption: "Guess how many lines you will see, then run it." },
    { note: "**Your turn:** move the `\\n` so that each word gets its own line." },
    { p: "The text between the quotes is called a **string**, and `\\n` is the **newline** character." },

    { h: "7. Notes to yourself" },
    { p: "You can stick a note on a recipe that the cook ignores. In C, anything between `/*` and `*/` is such a note." },
    { code: String.raw`#include <stdio.h>
int main(void) {
    /* this line is only for people */
    printf("Cooking...\n");
    /* printf("This is switched off.\n"); */
    return 0;
}`,
      caption: "How many lines will print?" },
    { note: "**Your turn:** remove the `/*` and `*/` around the second `printf` and run again." },
    { p: "These notes are called **comments**. Next level: what to do when the translator complains." }
  ],
  task: {
    title: "Introduce your dog",
    goal: "Make the program print three lines, exactly as shown under Expected output.",
    steps: [
      "Save the starter as `task.c`, compile it and run it.",
      "Fix the first line so it ends with a new line.",
      "Add one `printf` for the second line of text.",
      "Add one more for the third."
    ],
    starter: String.raw`#include <stdio.h>

int main(void)
{
    printf("This is Biscuit.");
    /* TODO: end the line above, then print two more lines */
    return 0;
}
`,
    expected: String.raw`This is Biscuit.
Biscuit is a dog.
Biscuit likes naps.`,
    hints: [
      "Put `\\n` just before the closing quote.",
      "Each new line of output can be its own `printf(\"...\\n\");`.",
      "Spelling, capital letters and full stops must match."
    ],
    solution: String.raw`#include <stdio.h>

int main(void)
{
    printf("This is Biscuit.\n");
    printf("Biscuit is a dog.\n");
    printf("Biscuit likes naps.\n");
    return 0;
}
`,
    explain: "Three instructions, run from top to bottom. Each `\\n` ends a line."
  }
});
