Dojo.section({
  id: "inout", order: 3, track: "basics",
  title: "Printing and typing in",
  blurb: "Show numbers and words neatly, and let the person at the keyboard talk back to your program.",
  quiz: [
    { kind: "predict",
      q: "What does this print?",
      code: String.raw`#include <stdio.h>
int main(void) {
    printf("%d cats and %d dogs\n", 2, 5);
    return 0;
}`,
      opts: ["`%d cats and %d dogs`", "`5 cats and 2 dogs`", "`2 cats and 5 dogs`", "`7 cats and dogs`"],
      a: 2,
      why: "Each `%d` is a gap. The gaps are filled in order, from the values after the text." },
    { kind: "predict",
      q: "What does this print?",
      code: String.raw`#include <stdio.h>
int main(void) {
    printf("%.2f\n", 3.5);
    return 0;
}`,
      opts: ["`3.50`", "`3.5`", "`3`", "`2.35`"],
      a: 0,
      why: "`%.2f` shows a decimal number with 2 digits after the point." },
    { kind: "concept",
      q: "Which code prints a whole word such as `Mia`?",
      opts: ["`%d`", "`%f`", "`%c`", "`%s`"],
      a: 3,
      why: "`%s` is for a string (a word or sentence). `%c` is for one single character." },
    { kind: "bug",
      q: "What is wrong?",
      code: String.raw`int age;
scanf("%d", age);`,
      opts: ["`%d` should be `%s`", "It needs `&age`, so `scanf` knows where to put the number", "`scanf` should be `printf`", "`age` must be 0 first"],
      a: 1,
      why: "`&age` means: the place where `age` lives. `scanf` must put something there." },
    { kind: "read",
      q: "`scanf(\"%d\", &n)` gives back `1`. What does that mean?",
      code: String.raw`int got = scanf("%d", &n);`,
      opts: ["The person typed the number 1", "Something went wrong", "One number was read and stored in `n`", "`n` is now 1"],
      a: 2,
      why: "`scanf` reports how many things it managed to read. 1 means success here." },
    { kind: "concept",
      q: "The person types `banana` when your program uses `scanf` with `%d`. What happens?",
      opts: ["`scanf` gives back 0 and does not fill the box", "The program turns banana into a number", "The computer restarts", "`scanf` waits until a number is typed and throws the word away"],
      a: 0,
      why: "Nothing was read, so the box keeps whatever it had. That is why you must check." },
    { kind: "read",
      q: "What does `fgets` read?",
      opts: ["Only a number", "Exactly one letter", "A whole file every time", "A line of text, spaces included, up to the size you give"],
      a: 3,
      why: "`fgets` takes a line and never writes more than the box can hold." }
  ],
  lesson: [
    { h: "1. Fill in the blanks" },
    { p: "Think of a party invitation: \"Dear ____, you are ____ years old.\" `printf` works the same way. You write the sentence with blanks, then list what goes in them." },
    { code: String.raw`#include <stdio.h>
int main(void) {
    printf("%s is %d years old and %.1f metres tall.\n", "Mia", 9, 1.3);
    return 0;
}`,
      caption: "Three blanks, three values, in order." },
    { note: "**Your turn:** change it to describe yourself." },
    { table: [
      ["Blank", "What fits"],
      ["`%d`", "a whole number, like 9"],
      ["`%f`", "a decimal number, like 1.300000"],
      ["`%.2f`", "a decimal number with 2 digits after the point"],
      ["`%c`", "one character, like `'A'`"],
      ["`%s`", "a word or sentence, like `\"Mia\"`"],
      ["`%%`", "a real percent sign"]
    ] },
    { p: "The blanks are called **format specifiers**. If the blank and the value do not match, `gcc -Wall` warns you. Believe it." },

    { h: "2. Ask and listen" },
    { p: "You hold out an empty box and say \"put your number here\". `int age;` makes the box. `scanf` fills it. The `&` means: here is where the box is." },
    { code: String.raw`#include <stdio.h>
int main(void) {
    int age;
    printf("How old are you? ");
    if (scanf("%d", &age) == 1)
        printf("Next year you will be %d.\n", age + 1);
    else
        printf("That was not a number.\n");
    return 0;
}`,
      caption: "Run it, type a number and press Enter. Then run it again and type a word." },
    { note: "**Your turn:** ask how many pets the person has and reply with the number of pet legs, if each has 4." },

    { h: "3. Always check the parcel" },
    { p: "When the postman says \"here is your parcel\", you look in his hands before you open it. `scanf` tells you how many things it really got. `if` means \"only do this when\", and `==` asks \"is it equal?\". You will meet both properly in level 5." },
    { table: [
      ["`scanf` gives back", "Meaning"],
      ["`1`", "one number arrived"],
      ["`0`", "something was typed, but it was not a number"],
      ["`EOF`", "there is nothing left to read (you pressed Ctrl+D)"]
    ] },
    { p: "That number is called the **return value**. Using a box that was never filled gives rubbish, so check every time." },

    { h: "4. Reading a whole line" },
    { p: "`scanf` with `%s` stops at the first space, like someone who only hears your first word. To catch a whole line, use `fgets`. You give it a row of boxes and tell it how many there are, so it never spills over." },
    { code: String.raw`#include <stdio.h>
#include <string.h>
int main(void) {
    char name[40];
    printf("What is your full name? ");
    if (fgets(name, sizeof name, stdin) != NULL) {
        name[strcspn(name, "\n")] = '\0';
        printf("Hello, %s!\n", name);
    } else {
        printf("No name given.\n");
    }
    return 0;
}`,
      caption: "Type two or more words." },
    { p: "`char name[40];` is room for 39 letters and an end mark. `stdin` means the keyboard. The odd line with `strcspn` cuts off the Enter key that `fgets` also keeps. Copy it for now." },
    { note: "**Your turn:** remove the `strcspn` line. Where does the `!` go?" },

    { h: "5. A pretend keyboard" },
    { p: "To practise without typing, `sscanf` reads from a sentence you already have. Same blanks, same check." },
    { code: String.raw`#include <stdio.h>
int main(void) {
    const char *typed = "25";
    int n = 0;
    if (sscanf(typed, "%d", &n) == 1)
        printf("Got %d\n", n);
    else
        printf("No number\n");
    return 0;
}`,
      caption: "It prints: Got 25." },
    { note: "**Your turn:** change `\"25\"` to `\"ten\"` and guess the output." }
  ],
  task: {
    title: "Read an order",
    goal: "A customer typed `3 2.50`: how many cakes and the price of one. Read both and print the bill. We use `sscanf` with a fixed text.",
    steps: [
      "Read a whole number and a decimal number from `typed`. The blanks are `%d` and `%lf` (that is how you read a `double`).",
      "Check that `sscanf` gave back 2.",
      "Print the three lines, money with 2 digits."
    ],
    starter: String.raw`#include <stdio.h>

int main(void)
{
    const char *typed = "3 2.50";
    int count = 0;
    double price = 0.0;

    /* TODO: read count and price from typed with sscanf */
    (void)typed;

    printf("Cakes: %d\n", count);
    printf("Each: %.2f\n", price);
    printf("Total: %.2f\n", count * price);
    return 0;
}
`,
    expected: String.raw`Cakes: 3
Each: 2.50
Total: 7.50`,
    hints: [
      "`sscanf(typed, \"%d %lf\", &count, &price)`",
      "Both boxes need `&`.",
      "Wrap it in `if (... != 2)` and `return 1;` when it fails. You can then remove the `(void)typed;` line."
    ],
    solution: String.raw`#include <stdio.h>

int main(void)
{
    const char *typed = "3 2.50";
    int count = 0;
    double price = 0.0;

    if (sscanf(typed, "%d %lf", &count, &price) != 2) {
        printf("Bad order\n");
        return 1;
    }

    printf("Cakes: %d\n", count);
    printf("Each: %.2f\n", price);
    printf("Total: %.2f\n", count * price);
    return 0;
}
`,
    explain: "Two blanks, two boxes, and a check that both were filled. `printf` uses `%f` for a `double`, but reading one needs `%lf`."
  }
});
