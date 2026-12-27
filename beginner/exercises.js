/* Beginner practice. Four kinds of exercise, all checked in the page:
     guess  - what does it print?          (opts, a)
     fill   - choose the missing piece     (code has ___, opts, a, out)
     order  - put the lines in order       (lines in the right order, out)
     bug    - tap the broken line          (lines, a = broken line, fix, out)
   Every program here is compiled and run when the set changes. */
(function (root) {
  const P = (body, top) => "#include <stdio.h>\n" + (top ? "\n" + top + "\n" : "") + "\nint main(void)\n{\n" +
    body.split("\n").map(l => "    " + l).join("\n") + "\n    return 0;\n}";
  const L = (body, top) => P(body, top).split("\n");

  const STATIONS = [
    { id: "say", name: "Say hello", idea: "A program is a list of orders. The computer follows them from top to bottom. `printf` means: show this on the screen.", topic: "hello", ex: [
      { t: "guess", code: P('printf("I am here\\n");'), opts: ["I am here", "printf", "\"I am here\\n\"", "Nothing"], a: 0, why: "Only the words between the quotes are shown." },
      { t: "guess", code: P('printf("sun");\nprintf("set\\n");'), opts: ["sun set", "sunset", "sun, then set on a new line", "set sun"], a: 1, why: "There is no new line or space after sun, so set sticks to it." },
      { t: "fill", code: P('___("Moo\\n");'), opts: ["say", "echo", "printf", "show"], a: 2, out: "Moo", why: "In C the order to show text is printf." },
      { t: "order", lines: L('printf("one\\n");\nprintf("two\\n");'), out: "one\ntwo", why: "Top line first, then the opening, the orders, and the closing." },
      { t: "bug", lines: L('printf("tea\\n");\nprintf("cake\\n")'), a: 5, fix: '    printf("cake\\n");', out: "tea\ncake", why: "Every order ends with a semicolon, like a full stop." }
    ] },
    { id: "boxes", name: "Boxes with names", idea: "A variable is a box with a name on it. You can put a number in, look at it, and swap it for a new one.", topic: "sums", ex: [
      { t: "guess", code: P('int coins = 5;\nprintf("%d\\n", coins);'), opts: ["coins", "%d", "5", "0"], a: 2, why: "%d is a gap. The number in the box fills it." },
      { t: "guess", code: P('int age = 7;\nage = 9;\nprintf("%d\\n", age);'), opts: ["7", "9", "16", "79"], a: 1, why: "A box holds one thing. The new number pushes the old one out." },
      { t: "guess", code: P('int a = 3;\nint b = a;\na = 10;\nprintf("%d\\n", b);'), opts: ["10", "13", "0", "3"], a: 3, why: "b got a copy of what was in a at that moment." },
      { t: "fill", code: P('___ apples = 4;\nprintf("%d\\n", apples);'), opts: ["box", "int", "number", "var"], a: 1, out: "4", why: "int is the kind of box that holds whole numbers." },
      { t: "order", lines: L('int cats = 2;\ncats = cats + 1;\nprintf("%d\\n", cats);'), out: "3", why: "Make the box, change it, then show it." }
    ] },
    { id: "sums", name: "Doing sums", idea: "C can add `+`, take away `-`, times `*` and share `/`. With whole numbers, sharing throws the leftover away. `%` gives you the leftover.", topic: "sums", ex: [
      { t: "guess", code: P('printf("%d\\n", 2 + 3 * 4);'), opts: ["20", "14", "24", "9"], a: 1, why: "Times happens before plus." },
      { t: "guess", code: P('printf("%d\\n", 7 / 2);'), opts: ["3.5", "4", "3", "1"], a: 2, why: "Whole numbers only: the half is thrown away." },
      { t: "guess", code: P('printf("%d\\n", 17 % 5);'), opts: ["2", "3", "12", "85"], a: 0, why: "5 fits into 17 three times, with 2 left over." },
      { t: "fill", code: P('int sweets = 12;\nint friends = 4;\nprintf("%d\\n", sweets ___ friends);'), opts: ["+", "-", "*", "/"], a: 3, out: "3", why: "Sharing 12 sweets between 4 friends gives 3 each." },
      { t: "bug", lines: L('int w = 3;\nint h = 4;\nint area = w + h;\nprintf("%d\\n", area);'), a: 6, fix: "    int area = w * h;", out: "12", why: "Area is width times height." }
    ] },
    { id: "ask", name: "Choosing", idea: "`if` asks a yes or no question. Yes: do the first block. No: do the `else` block. `==` asks: are these the same?", topic: "choices", ex: [
      { t: "guess", code: P('int rain = 1;\nif (rain == 1) {\n    printf("umbrella\\n");\n} else {\n    printf("hat\\n");\n}'), opts: ["hat", "umbrella", "both", "rain"], a: 1, why: "The answer to the question is yes." },
      { t: "guess", code: P('int n = 5;\nif (n > 5) {\n    printf("big\\n");\n} else {\n    printf("small\\n");\n}'), opts: ["big", "5", "small", "Nothing"], a: 2, why: "5 is not more than 5." },
      { t: "fill", code: P('int age = 12;\nif (age ___ 10) {\n    printf("ride\\n");\n} else {\n    printf("wait\\n");\n}'), opts: ["<", ">=", "==", "<="], a: 1, out: "ride", why: ">= means this much or more." },
      { t: "order", lines: L('int t = 30;\nif (t > 20) {\n    printf("hot\\n");\n}'), out: "hot", why: "The question comes before the thing it controls." },
      { t: "bug", lines: L('int key = 3;\nif (key = 7) {\n    printf("open\\n");\n} else {\n    printf("locked\\n");\n}'), a: 5, fix: "    if (key == 7) {", out: "locked", why: "One = puts a value in a box. Two == asks a question." }
    ] },
    { id: "again", name: "Again and again", idea: "A loop repeats orders so you write them once. `for` has three parts: where to start, when to keep going, and the step.", topic: "choices", ex: [
      { t: "guess", code: P('for (int i = 0; i < 3; i++) {\n    printf("*");\n}\nprintf("\\n");'), opts: ["*", "**", "***", "****"], a: 2, why: "i is 0, 1, 2. Three turns." },
      { t: "guess", code: P('for (int i = 1; i <= 4; i++) {\n    printf("%d", i);\n}\nprintf("\\n");'), opts: ["1234", "123", "01234", "4321"], a: 0, why: "It starts at 1 and includes 4." },
      { t: "fill", code: P('int n = 3;\nwhile (n > 0) {\n    printf("%d ", n);\n    ___;\n}\nprintf("go\\n");'), opts: ["n++", "n--", "n = 3", "n"], a: 1, out: "3 2 1 go", why: "Count down, or the loop never ends." },
      { t: "order", lines: L('int sum = 0;\nfor (int i = 1; i <= 3; i++) {\n    sum = sum + i;\n}\nprintf("%d\\n", sum);'), out: "6", why: "Start the total before the loop and show it after." },
      { t: "bug", lines: L('for (int i = 0; i > 5; i++) {\n    printf("hop ");\n}\nprintf("\\n");'), a: 4, fix: "    for (int i = 0; i < 5; i++) {", out: "hop hop hop hop hop ", why: "0 > 5 is false at once, so it never hops." }
    ] },
    { id: "row", name: "A row of boxes", idea: "An array is a row of boxes with one name. You pick a box by its number. The first box is number 0.", topic: "arrays", ex: [
      { t: "guess", code: P('int egg[3] = {4, 8, 2};\nprintf("%d\\n", egg[0]);'), opts: ["0", "4", "8", "2"], a: 1, why: "Box 0 is the first box." },
      { t: "guess", code: P('int egg[3] = {4, 8, 2};\negg[1] = 5;\nprintf("%d\\n", egg[1] + egg[2]);'), opts: ["10", "9", "7", "13"], a: 2, why: "Box 1 now holds 5, and box 2 holds 2." },
      { t: "fill", code: P('int v[4] = {1, 2, 3, 4};\nprintf("%d\\n", v[___]);'), opts: ["4", "1", "2", "3"], a: 3, out: "4", why: "Four boxes are numbered 0 to 3." },
      { t: "order", lines: L('int n[3] = {5, 6, 7};\nfor (int i = 0; i < 3; i++) {\n    printf("%d", n[i]);\n}\nprintf("\\n");'), out: "567", why: "The loop number picks each box in turn." },
      { t: "bug", lines: L('int a[3] = {1, 1, 1};\nint total = 0;\nfor (int i = 0; i < 2; i++) {\n    total = total + a[i];\n}\nprintf("%d\\n", total);'), a: 6, fix: "    for (int i = 0; i < 3; i++) {", out: "3", why: "There are three boxes; i < 2 misses the last one." }
    ] },
    { id: "words", name: "Words", idea: "A word is a row of letters with a hidden end mark after the last one. `%s` shows the whole word, `%c` shows one letter.", topic: "strings", ex: [
      { t: "guess", code: P('char pet[] = "dog";\nprintf("%c\\n", pet[0]);'), opts: ["dog", "d", "o", "0"], a: 1, why: "Letter 0 is the first letter." },
      { t: "guess", code: P('char w[] = "cat";\nw[0] = \'h\';\nprintf("%s\\n", w);'), opts: ["cat", "h", "hat", "chat"], a: 2, why: "Only the first letter changed." },
      { t: "fill", code: P('char name[] = "Ada";\nprintf("Hi ___\\n", name);'), opts: ["%d", "%c", "%s", "name"], a: 2, out: "Hi Ada", why: "%s is the gap for a word." },
      { t: "order", lines: L('char s[] = "abc";\nfor (int i = 2; i >= 0; i--) {\n    printf("%c", s[i]);\n}\nprintf("\\n");'), out: "cba", why: "Walk from the last letter to the first." },
      { t: "bug", lines: L('char fruit[] = "fig";\nprintf("%d\\n", fruit);'), a: 5, fix: '    printf("%s\\n", fruit);', out: "fig", why: "%d is for numbers. A word needs %s." }
    ] },
    { id: "helpers", name: "Little helpers", idea: "A function is a helper with a name. You give it something, it does one job and hands an answer back with `return`.", topic: "functions", ex: [
      { t: "guess", code: P('printf("%d\\n", twice(6));', "int twice(int n)\n{\n    return n * 2;\n}"), opts: ["6", "8", "12", "62"], a: 2, why: "The helper gets 6 and hands back 12." },
      { t: "guess", code: P('int x = 5;\nadd_one(x);\nprintf("%d\\n", x);', "void add_one(int n)\n{\n    n = n + 1;\n}"), opts: ["5", "6", "1", "0"], a: 0, why: "The helper got a copy. Your box did not change." },
      { t: "fill", code: P('printf("%d\\n", sum(2, 3));', "int sum(int a, int b)\n{\n    ___ a + b;\n}"), opts: ["give", "return", "printf", "back"], a: 1, out: "5", why: "return hands the answer back." },
      { t: "order", lines: L('hello();\nhello();', 'void hello(void)\n{\n    printf("hi ");\n}'), out: "hi hi ", why: "Introduce the helper before you call it." },
      { t: "bug", lines: L('printf("%d\\n", square(4));', "int square(int n)\n{\n    return n + n;\n}"), a: 4, fix: "    return n * n;", out: "16", why: "A square is the number times itself." }
    ] },
    { id: "bundle", name: "Bundles", idea: "A `struct` ties a few boxes together, like a name tag and an age on one card. A dot picks one box from the card.", topic: "structenum", ex: [
      { t: "guess", code: P('struct pet p = {3, 4};\nprintf("%d\\n", p.legs);', "struct pet { int age; int legs; };"), opts: ["3", "4", "7", "34"], a: 1, why: "legs is the second box on the card." },
      { t: "guess", code: P('struct box b = {2, 5};\nprintf("%d\\n", b.w * b.h);', "struct box { int w; int h; };"), opts: ["7", "25", "10", "3"], a: 2, why: "2 times 5." },
      { t: "fill", code: P('struct dog d = {6};\nprintf("%d\\n", d___age);', "struct dog { int age; };"), opts: [".", ",", ":", " "], a: 0, out: "6", why: "A dot picks a box from the card." },
      { t: "order", lines: L('struct coin c = {10};\nc.value = c.value + 5;\nprintf("%d\\n", c.value);', "struct coin { int value; };"), out: "15", why: "Describe the card first, then make one and use it." },
      { t: "bug", lines: L('struct kid k = {8};\nprintf("%d\\n", k.name);', "struct kid { int age; };"), a: 7, fix: '    printf("%d\\n", k.age);', out: "8", why: "The card has no box called name." }
    ] }
  ];

  root.STATIONS = STATIONS;
})(typeof window !== "undefined" ? window : globalThis);
