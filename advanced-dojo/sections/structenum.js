Dojo.section({
  id: "structenum", order: 15, track: "basics",
  title: "Structs and enums",
  blurb: "Keep things that belong together in one box, and give names to the choices a value can take.",
  quiz: [
    { kind: "predict",
      q: "What does this print?",
      code: String.raw`#include <stdio.h>
struct pet { int age; int legs; };
int main(void) {
    struct pet cat = {3, 4};
    printf("%d\n", cat.legs);
}`,
      opts: ["`3`", "`7`", "`4`", "It does not compile"],
      a: 2,
      why: "The values fill the members in the order they are declared. `age` gets 3 and `legs` gets 4." },
    { kind: "predict",
      q: "What does this print?",
      code: String.raw`#include <stdio.h>
enum day { MON, TUE, WED };
int main(void) {
    printf("%d\n", WED);
}`,
      opts: ["`2`", "`3`", "`WED`", "`1`"],
      a: 0,
      why: "An enum starts counting at 0. `MON` is 0, `TUE` is 1, `WED` is 2. It prints the number, not the name." },
    { kind: "predict",
      q: "What does this print?",
      code: String.raw`#include <stdio.h>
struct box { int w; };
int main(void) {
    struct box a = {5};
    struct box b = a;
    b.w = 9;
    printf("%d %d\n", a.w, b.w);
}`,
      opts: ["`9 9`", "`5 9`", "`5 5`", "`9 5`"],
      a: 1,
      why: "`b = a` copies the whole struct. After that they are two separate boxes. Changing `b` leaves `a` alone." },
    { kind: "read",
      q: "What is `scores[1].points`?",
      code: String.raw`struct player { int id; int points; };
struct player scores[] = { {7, 40}, {8, 55}, {9, 10} };`,
      opts: ["`40`", "`8`", "`10`", "`55`"],
      a: 3,
      why: "`scores[1]` is the second player, `{8, 55}`. Its `points` member is 55." },
    { kind: "bug",
      q: "`birthday` should make the dog one year older. Why does the age stay the same?",
      code: String.raw`struct dog { int age; };

void birthday(struct dog d)
{
    d.age++;
}
/* ... */
birthday(rex);`,
      opts: ["`++` does not work on struct members", "The function gets a copy of `rex` and changes only the copy", "`age` must be declared `static`", "The call should be `birthday(rex.age)`"],
      a: 1,
      why: "A struct is passed by value, just like an `int`. Return the changed struct, or pass its address." },
    { kind: "concept",
      q: "Why write `enum light { RED, AMBER, GREEN };` instead of using 0, 1 and 2 in the code?",
      opts: ["The program runs much faster", "An enum can never hold a wrong number", "The reader sees what each number means", "An enum can hold text"],
      a: 2,
      why: "Names explain themselves. `if (now == GREEN)` says more than `if (now == 2)`. C still lets other numbers in, so an enum is not a guard." },
    { kind: "eye",
      q: "`SIZE_COUNT` is listed last in this enum. What is it for?",
      code: String.raw`enum size { SMALL, MEDIUM, LARGE, SIZE_COUNT };
const char *label[SIZE_COUNT] = { "S", "M", "L" };`,
      opts: ["It equals the number of real sizes, here 3", "It is a fourth size that customers can pick", "The compiler demands a last name ending in `COUNT`", "It equals the memory used by the enum"],
      a: 0,
      why: "The names count 0, 1, 2, 3, so the extra last one equals how many came before it. Add a size above it and the number grows by itself." }
  ],
  lesson: [
    { h: "1. The luggage tag" },
    { p: "A luggage tag has a name, a seat number and a weight. Three facts, one tag. You would not keep them on three scraps of paper. C lets you make your own tag." },
    { code: String.raw`#include <stdio.h>
struct tag {
    char name[10];
    int seat;
    int kilos;
};
int main(void) {
    struct tag t = {"Mina", 12, 7};
    t.kilos = t.kilos + 2;
    printf("%s seat %d, %d kg\n", t.name, t.seat, t.kilos);
}`,
      caption: "Guess first, then run. It prints: Mina seat 12, 9 kg" },
    { note: "**Your turn:** add `int bags;` as the last member and give it 2 in the braces. Print it too." },
    { p: "The grown-up name is a **struct**. Each fact inside is a **member**. The dot picks one member. Do not forget the semicolon after the closing brace." },
    { h: "2. A stack of tags" },
    { p: "A check-in desk has a whole stack of tags. That is an array of structs. First pick the tag with `[i]`, then pick the fact with the dot." },
    { code: String.raw`#include <stdio.h>
struct tag { char name[10]; int kilos; };
int main(void) {
    struct tag bags[3] = { {"Mina", 7}, {"Omar", 12}, {"Lea", 5} };
    int total = 0;
    for (int i = 0; i < 3; i++)
        total += bags[i].kilos;
    printf("%d kg, first is %s\n", total, bags[0].name);
}`,
      caption: "It prints: 24 kg, first is Mina" },
    { note: "**Your turn:** print only the names of bags heavier than 6 kg." },
    { h: "3. A photocopy, not the paper" },
    { p: "Hand a friend a photocopy of your form. They scribble on it. Your form stays clean. A struct given to a function is a photocopy." },
    { code: String.raw`#include <stdio.h>
struct tag { int kilos; };
void add_one(struct tag t) { t.kilos++; }
int main(void) {
    struct tag a = {7};
    add_one(a);
    printf("%d\n", a.kilos);
}`,
      caption: "It prints 7, not 8." },
    { note: "**Your turn:** make `add_one` return the struct (`struct tag add_one(struct tag t)`), end it with `return t;` and write `a = add_one(a);`. Now what prints?" },
    { p: "This is called **passing by value**. The same happens with `b = a`: every member is copied. To change the original in place you pass its address, which the pointer topics cover." },
    { h: "4. Traffic lights" },
    { p: "A traffic light is red, amber or green. Nothing else. You could write 0, 1, 2, but next week you will forget which is which. Give the numbers names." },
    { code: String.raw`#include <stdio.h>
enum light { RED, AMBER, GREEN };
int main(void) {
    enum light now = RED;
    for (int i = 0; i < 4; i++) {
        printf("%d ", now);
        now = (now == GREEN) ? RED : now + 1;
    }
    printf("\n");
}`,
      caption: "It prints: 0 1 2 0" },
    { note: "**Your turn:** add `OFF` after `GREEN`. Does the output change? Why not?" },
    { p: "The grown-up name is an **enum**, short for enumeration. The first name is 0 and each next name is one more. You may set a number yourself, such as `RED = 10`; the next one is then 11." },
    { h: "5. Enum and switch together" },
    { p: "To print a word instead of a number, ask a `switch`." },
    { code: String.raw`#include <stdio.h>
enum light { RED, AMBER, GREEN };
const char *advice(enum light l) {
    switch (l) {
    case RED:   return "stop";
    case AMBER: return "wait";
    case GREEN: return "go";
    }
    return "?";
}
int main(void) {
    printf("%s\n", advice(GREEN));
}`,
      caption: "It prints go." },
    { note: "**Your turn:** delete the `case AMBER:` line and compile with `gcc -Wall`. Read what the compiler tells you." },
    { h: "6. A shorter name" },
    { p: "Writing `struct tag` every time is long. `typedef` gives a type a nickname." },
    { code: String.raw`typedef struct {
    char name[10];
    int kilos;
} Tag;

Tag t = {"Mina", 7};   /* no word "struct" needed */` },
    { note: "`struct` keeps facts together. `.` picks a member. `=` copies the whole struct. `enum` names a set of choices, counting from 0.", kind: "remember" },
    { note: "You cannot compare two structs with `==`. Compare them member by member. For text members use `strcmp`.", kind: "watch" }
  ],
  task: {
    title: "A shelf of library books",
    goal: "Print a small shelf of books. Each book is a struct, and an enum says whether it is on the shelf or out. This trains arrays of structs, enums and passing a struct to a function.",
    steps: [
      "Read the two type definitions at the top.",
      "Make `status_name` return `in` or `out`.",
      "Make `print_book` print the title, pages and status.",
      "Finish `pages_in` so it adds the pages of books that are `IN`.",
      "Run it and compare with the expected output."
    ],
    starter: String.raw`#include <stdio.h>

enum status { IN, OUT };

struct book {
    const char *title;
    int pages;
    enum status status;
};

static const char *status_name(enum status s)
{
    /* TODO: "in" for IN, "out" for OUT */
    (void)s;
    return "?";
}

static void print_book(struct book b)
{
    /* TODO: title, pages, status, like: Atlas, 120 pages, in */
    printf("%s, %s\n", b.title, status_name(b.status));
}

static int pages_in(const struct book shelf[], int n)
{
    /* TODO: add the pages of the books that are IN */
    (void)shelf;
    (void)n;
    return 0;
}

int main(void)
{
    struct book shelf[3] = {
        {"Atlas", 120, IN},
        {"Robots", 90, OUT},
        {"Seeds", 45, IN}
    };
    for (int i = 0; i < 3; i++)
        print_book(shelf[i]);
    printf("pages on the shelf: %d\n", pages_in(shelf, 3));
    return 0;
}`,
    expected: String.raw`Atlas, 120 pages, in
Robots, 90 pages, out
Seeds, 45 pages, in
pages on the shelf: 165`,
    hints: [
      "`status_name` can be one line: `return s == IN ? \"in\" : \"out\";`.",
      "Use `%s, %d pages, %s` with `b.title`, `b.pages` and the status name.",
      "Loop `i` from 0 to `n - 1`. If `shelf[i].status == IN`, add `shelf[i].pages`."
    ],
    solution: String.raw`#include <stdio.h>

enum status { IN, OUT };

struct book {
    const char *title;
    int pages;
    enum status status;
};

static const char *status_name(enum status s)
{
    return s == IN ? "in" : "out";
}

static void print_book(struct book b)
{
    printf("%s, %d pages, %s\n", b.title, b.pages, status_name(b.status));
}

static int pages_in(const struct book shelf[], int n)
{
    int total = 0;
    for (int i = 0; i < n; i++)
        if (shelf[i].status == IN)
            total += shelf[i].pages;
    return total;
}

int main(void)
{
    struct book shelf[3] = {
        {"Atlas", 120, IN},
        {"Robots", 90, OUT},
        {"Seeds", 45, IN}
    };
    for (int i = 0; i < 3; i++)
        print_book(shelf[i]);
    printf("pages on the shelf: %d\n", pages_in(shelf, 3));
    return 0;
}`,
    explain: "Each book keeps its three facts together, so one array is enough. `shelf[i].pages` first picks a book and then picks a member. The enum makes the test read like English: `status == IN`. `print_book` receives a copy, which is fine because it only reads."
  }
});
