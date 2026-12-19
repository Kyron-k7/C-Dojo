Dojo.section({
  id: "strings", order: 5, track: "basics",
  title: "Strings",
  blurb: "A C string is a char array with a `'\\0'` at the end: what that means for sizes, copying, comparing, reading input and `argv`.",
  quiz: [
    { kind: "predict",
      q: "What does this print?",
      code: String.raw`#include <stdio.h>
#include <string.h>
int main(void) {
    char s[10] = "hello";
    printf("%zu %zu\n", sizeof s, strlen(s));
}`,
      opts: ["`5 5`", "`6 5`", "`10 5`", "`10 6`"],
      a: 2,
      why: "`sizeof` is the size of the array object: 10 bytes, fixed at compile time. `strlen` walks the bytes at run time and counts until the `'\\0'`: 5. The terminator is never counted by `strlen`." },
    { kind: "predict",
      q: "What does this print?",
      code: String.raw`#include <stdio.h>
int main(void) {
    char c = '7';
    printf("%d %c\n", c - '0' + 1, 'a' + 2);
}`,
      opts: ["`8 c`", "`56 c`", "`8 99`", "`7 b`"],
      a: 0,
      why: "Characters are small integers. The digits `'0'` to `'9'` are consecutive, so `'7' - '0'` is 7, plus 1 is 8. `'a' + 2` is the code of `'c'`, and `%c` prints it as a character." },
    { kind: "bug",
      q: "What happens here?",
      code: String.raw`#include <stdio.h>
int main(void) {
    char *msg = "hello";
    msg[0] = 'H';
    puts(msg);
}`,
      opts: ["Prints `Hello`", "Undefined behaviour: it writes into a string literal", "Compile error: cannot index a pointer", "Prints `hello`; the write is ignored"],
      a: 1,
      why: "`msg` points at the literal itself, which usually lives in read-only memory. Writing to it is undefined behaviour (on a PC it typically crashes). `char msg[] = \"hello\";` would make a writable copy. Declare literal pointers as `const char *` so the compiler catches this." },
    { kind: "eye",
      q: "What does a seasoned programmer spot in this command handler?",
      code: String.raw`void handle(const char *cmd)
{
    if (cmd == "reset")
        do_reset();
}`,
      opts: ["`cmd` should not be `const`", "Missing braces around `do_reset();`", "`==` compares two addresses, not the text; use `strcmp(cmd, \"reset\") == 0`", "`\"reset\"` needs a `'\\0'` added by hand"],
      a: 2,
      why: "Both sides decay to pointers, so `==` asks \"are these the same address?\". A string read from a UART buffer is never at the literal's address, so the test is false. `strcmp` compares the characters and returns 0 when they match." },
    { kind: "read",
      q: "What does this loop do? (`d` and `s` are `char *`)",
      code: String.raw`while ((*d++ = *s++))
    ;`,
      opts: ["Compares `s` and `d` until they differ", "Copies `s` into `d` but stops before the `'\\0'`", "Loops forever because the body is empty", "Copies `s` into `d`, including the terminating `'\\0'`"],
      a: 3,
      why: "Each step copies one char and moves both pointers. The value of the assignment is the char just copied; when that is `'\\0'` the loop stops, after the terminator was already written. This is the classic `strcpy` body. The double parentheses tell the compiler the `=` is intended." },
    { kind: "predict",
      q: "What does this print?",
      code: String.raw`#include <stdio.h>
int main(void) {
    printf("[%.*s] %zu\n", 3, "abcdef", sizeof("ab" "cd"));
}`,
      opts: ["`[abcdef] 5`", "`[abc] 6`", "`[abc] 4`", "`[abc] 5`"],
      a: 3,
      why: "`%.*s` takes a precision from the argument list and prints at most that many chars: `abc`. Adjacent literals are joined at compile time into `\"abcd\"`, which is 4 chars plus `'\\0'`, so `sizeof` gives 5." },
    { kind: "concept",
      q: "After this code, what is in `dst`?",
      code: String.raw`char dst[4];
strncpy(dst, "embedded", sizeof dst);`,
      opts: ["`'e' 'm' 'b' '\\0'`", "`'e' 'm' 'b' 'e'` with no terminator, so using it as a string is undefined", "`\"embedded\"`, overflowing into the next variable", "Nothing; `strncpy` refuses when the source is too long"],
      a: 1,
      why: "`strncpy` copies at most n chars and only adds `'\\0'` if the source was shorter than n. Here it copies exactly 4 chars and stops, so `dst` is not a string. Use `snprintf(dst, sizeof dst, \"%s\", src)`, which always terminates." }
  ],
  lesson: [
    { h: "There is no string type" },
    { p: "C has no string type. A **string** is a convention: a sequence of `char` in memory that ends with a zero byte, written `'\\0'`. Every string function (`strlen`, `strcpy`, `printf(\"%s\")`) just walks bytes until it sees that zero. No length is stored anywhere. The zero is the length." },
    { p: "Everything in this section follows from that one fact. If the zero is missing, functions run off the end. If the buffer is too small for the text plus the zero, you overflow. If you compare two strings with `==`, you compare two addresses, because a string is reached through a pointer to its first char." },
    { diagram: String.raw`char s[] = "hi";        array of 3 chars on the stack (writable)

  s:  +-----+-----+-----+
      | 'h' | 'i' | \0  |      sizeof s == 3   strlen(s) == 2
      +-----+-----+-----+
       s[0]  s[1]  s[2]

const char *p = "hi";   a pointer (8 bytes on a PC, 4 on STM32)

  p:  +---------+          read-only memory (.rodata / flash)
      |  addr --+------->  +-----+-----+-----+
      +---------+          | 'h' | 'i' | \0  |
                           +-----+-----+-----+
      sizeof p == 8        strlen(p) == 2`,
      caption: "Same text, two very different objects. The array owns its bytes. The pointer only points at bytes owned by someone else." },
    { h: "char s[] versus char *s" },
    { p: "`char s[] = \"hi\";` creates an array and **copies** the literal into it. You own those 3 bytes and can change them. `char *s = \"hi\";` creates a pointer to the literal itself. The literal lives in read-only memory for the whole program; writing to it is undefined behaviour. On a PC that is usually a crash; on an STM32 the literal sits in flash, so the write silently does nothing or faults." },
    { table: [
      ["Declaration", "What you get", "Writable?", "sizeof"],
      ["`char s[] = \"hi\";`", "array of 3 chars, a copy", "yes", "3"],
      ["`char s[10] = \"hi\";`", "array of 10, rest filled with `'\\0'`", "yes", "10"],
      ["`char *s = \"hi\";`", "pointer to the literal", "no (UB if you try)", "8 (pointer size)"],
      ["`const char *s = \"hi\";`", "same pointer, honest type", "compiler stops you", "8"],
      ["`char s[2] = \"hi\";`", "2 chars, **no** terminator (legal in C!)", "yes", "2"]
    ] },
    { note: "Always write `const char *` for a pointer to a literal. Then `s[0] = 'H';` is a compile error instead of a crash. The last row of the table is a famous trap: C allows the terminator to be dropped when the array is exactly the text length, and then it is not a string.", kind: "watch" },
    { h: "sizeof versus strlen" },
    { list: [
      "`sizeof` is a **compile-time** operator. On an array it gives the array size in bytes, including the terminator and any unused space. On a pointer it gives the pointer size.",
      "`strlen` is a **run-time** function. It counts chars before the first `'\\0'`. It is O(n): it walks the whole string every call.",
      "So for `char s[10] = \"hello\";` you get `sizeof s == 10` and `strlen(s) == 5`.",
      "An array passed to a function decays to a pointer. Inside `void f(char s[])`, `sizeof s` is 8, not the array size. That is why string functions take a size parameter: `fgets(buf, sizeof buf, stdin)` is called where `buf` is still an array."
    ] },
    { code: String.raw`char buf[32] = "abc";
printf("%zu %zu\n", sizeof buf, strlen(buf));   /* 32 3 */

for (size_t i = 0; i < strlen(buf); i++)   /* slow: strlen runs every pass */
    putchar(buf[i]);

for (size_t i = 0; buf[i] != '\0'; i++)    /* idiomatic: stop at the zero */
    putchar(buf[i]);`,
      caption: "Pros test for the terminator directly instead of calling `strlen` in the loop condition." },
    { h: "Comparing: why == does not work" },
    { p: "In `if (cmd == \"reset\")` both operands become pointers to their first char. `==` compares those addresses. Two different arrays holding the same text are at different addresses, so the result is false. (Two identical literals may or may not share an address; never rely on it.) Compare the contents with `strcmp`." },
    { code: String.raw`#include <string.h>

if (strcmp(cmd, "reset") == 0)      /* equal */
    do_reset();

if (strncmp(cmd, "set ", 4) == 0)   /* starts with "set " */
    handle_set(cmd + 4);            /* the text after the prefix */`,
      caption: "`strcmp` returns 0 for equal, a negative value if the first differing char of `a` is smaller, positive if larger." },
    { note: "Read `!strcmp(a, b)` carefully: it means \"equal\", because `strcmp` returns 0 on a match. Many codebases ban that form for exactly this reason and write `== 0`.", kind: "eye" },
    { h: "Copying, and how buffers overflow" },
    { p: "`strcpy(dst, src)` copies until the terminator and has no idea how big `dst` is. If `src` is longer, it writes past the end of `dst` into whatever lives next: other variables, the saved return address. That is a **buffer overflow**, the most famous bug in C." },
    { table: [
      ["Function", "Bounded?", "Always terminates?", "Notes"],
      ["`strcpy(d, s)`", "no", "yes", "only safe if you proved `s` fits"],
      ["`strncpy(d, s, n)`", "yes", "**no**", "no `'\\0'` if `s` has n or more chars; pads short strings with zeros"],
      ["`strcat(d, s)`", "no", "yes", "appends; same danger as `strcpy`"],
      ["`snprintf(d, n, \"%s\", s)`", "yes", "yes (if n > 0)", "returns the length it wanted, so you can detect truncation"]
    ] },
    { code: String.raw`char name[8];

int need = snprintf(name, sizeof name, "%s", "temperature");
if (need >= (int)sizeof name)
    puts("truncated");          /* name holds "tempera" + '\0' */

strncpy(name, "temperature", sizeof name - 1);   /* if you must use strncpy */
name[sizeof name - 1] = '\0';                     /* terminate it yourself */`,
      caption: "`snprintf` is the safe default. If you use `strncpy`, always write the terminator by hand." },
    { note: "`strncpy` was designed for fixed-width fields in old file formats, not as a \"safe strcpy\". When the source is long it leaves the buffer unterminated, and the next `printf(\"%s\")` reads past the end. Seeing `strncpy` without a following `buf[n-1] = '\\0';` is a red flag.", kind: "watch" },
    { h: "Reading input safely" },
    { p: "`gets` was removed from C11 because it cannot know the buffer size. `scanf(\"%s\", buf)` has the same problem unless you write a width (`%31s`). The standard safe tool is `fgets(buf, sizeof buf, stdin)`: it reads at most `size - 1` chars, always terminates, and **keeps the newline** if it fit. Strip it with `strcspn`." },
    { code: String.raw`char line[32];

if (fgets(line, sizeof line, stdin) != NULL) {
    line[strcspn(line, "\r\n")] = '\0';   /* cut at the first \r or \n */
    printf("got [%s]\n", line);
}`,
      caption: "`strcspn` returns the index of the first char from the set, or the length if none. Writing `'\\0'` there trims the line. It also handles `\\r\\n` from serial terminals." },
    { h: "Characters are small integers" },
    { p: "A `char` is a 1-byte integer. `'A'` is just 65 in ASCII. So you can do arithmetic on characters, and the standard guarantees that `'0'` to `'9'` are consecutive. Letters are consecutive in ASCII (and on every machine you will meet)." },
    { code: String.raw`int d = c - '0';          /* '7' -> 7 : digit char to value     */
char c2 = (char)('0' + 5);  /* 5 -> '5' : value to digit char     */
char next = 'a' + 1;        /* 'b'                               */
v = v * 10 + (c - '0');     /* the heart of every number parser  */

#include <ctype.h>
isdigit((unsigned char)c)   isalpha  isalnum  isspace
toupper((unsigned char)c)   tolower`,
      caption: "The `<ctype.h>` functions take an `int` that must be a valid `unsigned char` value or `EOF`." },
    { note: "Pros cast to `unsigned char` before calling `isdigit` and friends. Plain `char` is signed on x86, so a byte like 0xE9 becomes -23, and passing a negative value other than `EOF` to `isdigit` is undefined behaviour.", kind: "watch" },
    { h: "printf and strings" },
    { list: [
      "`%s` prints until the `'\\0'`. Passing `NULL` or an unterminated buffer is undefined behaviour.",
      "`%10s` pads on the left to width 10; `%-10s` pads on the right (good for tables).",
      "`%.3s` prints **at most** 3 chars. `%.*s` takes that number from the arguments as an `int`: `printf(\"%.*s\", (int)len, p)` prints a slice that is not terminated, such as one word inside a line.",
      "`%c` prints one char; `%d` on a char prints its number."
    ] },
    { h: "String literal concatenation" },
    { p: "Two literals written next to each other, with only whitespace between them, are joined by the compiler into one: `\"ab\" \"cd\"` is exactly `\"abcd\"`. There is one terminator at the very end. This is how long messages are split across lines, and how macros glue text together." },
    { code: String.raw`#define FW_VERSION "1.4.2"

const char *banner = "Nucleo F446 "
                     "firmware v" FW_VERSION "\r\n";   /* one literal */`,
      caption: "No `+` and no run-time cost: the joining happens at compile time." },
    { h: "argv: an array of char pointers" },
    { p: "`int main(int argc, char *argv[])` receives the command line as an array of pointers. Each pointer leads to one argument string. `argv[0]` is the program name, and `argv[argc]` is guaranteed to be `NULL`, so you can loop either by count or until the null pointer." },
    { diagram: String.raw`$ ./flash COM3 115200

argv:  +---------+
  [0]  |    ----------> "./flash\0"
       +---------+
  [1]  |    ----------> "COM3\0"
       +---------+
  [2]  |    ----------> "115200\0"   (text, not a number: use strtol)
       +---------+
  [3]  |  NULL   |      argc == 3, argv[argc] == NULL
       +---------+`,
      caption: "`argv[1][0]` is `'C'`: first index picks the string, second picks the char." },
    { p: "You asked earlier about `char const * const argv[]`. Read it right to left: argv is an array of `const` pointers to `char const`. The first `const` (next to `char`) means you may not change the characters. The second `const` (after the `*`) means you may not make a pointer point elsewhere. `const char *p` and `char const *p` are the same thing; only the position relative to `*` matters." },
    { h: "Trailer: walking a string with a pointer" },
    { p: "Because the end is marked by a zero, the natural way to process a string is a pointer that moves forward until it reaches that zero. You will meet this everywhere in library and driver code; the pointer arithmetic sections explain it in depth." },
    { code: String.raw`size_t my_strlen(const char *s)
{
    const char *p = s;
    while (*p)          /* same as *p != '\0' */
        p++;
    return (size_t)(p - s);   /* pointer difference = number of chars */
}`,
      caption: "`p - s` counts the steps taken. No index variable is needed." },
    { h: "On the STM32" },
    { note: "On a microcontroller you usually have no heap for strings, so everything is a fixed buffer: a UART receive line like `char rx[64]`, filled byte by byte in an interrupt until `'\\r'` or `'\\n'`, then terminated and handed to a parser that uses `strcmp`/`strncmp`. Literals and `const` tables live in flash and cost no RAM, so keep them `const`. Terminal programs send `\\r\\n` or just `\\r`, so strip both. `snprintf` is safe but heavy (several KB of flash with newlib, more with float support), so small projects often format numbers by hand with `'0' + digit`.", kind: "embedded" },
    { note: "A string is chars plus a `'\\0'`. Arrays own a writable copy; pointers to literals must be `const`. `sizeof` is the buffer, `strlen` is the text. Compare with `strcmp`, copy with `snprintf`, read with `fgets` and strip the newline. Digits: `c - '0'`. `%.*s` prints a slice. `argv` is an array of pointers ending in `NULL`.", kind: "remember" }
  ],
  task: {
    title: "Parse UART-style commands",
    goal: "You will build the core of a serial command parser. The lines arrive exactly as `fgets` would deliver them (with `\\n` or `\\r\\n`). You strip the line ending, uppercase the text, match commands with `strcmp`/`strncmp`, parse a number by hand with `c - '0'`, print a word slice with `%.*s`, and finish with a `snprintf` truncation check.",
    steps: [
      "Write `strip_newline` with one line: `s[strcspn(s, \"\\r\\n\")] = '\\0';`.",
      "Write `to_upper` with a pointer loop `for (; *s; s++)` and `toupper((unsigned char)*s)`.",
      "Write `parse_uint`: reject an empty or non-digit start, build the value with `v = v * 10 + (*s - '0')`, and reject trailing junk.",
      "In `main`, for each line: work on it in place through `char *cmd = lines[i]`, strip, uppercase, then dispatch: `LED ON`, `LED OFF`, `SET <n>`, otherwise print the first word with `%.*s`.",
      "Finally call `snprintf(small, sizeof small, \"%s\", lines[4])` (by now that line is `RESET NOW`) and print the buffer and the return value."
    ],
    starter: String.raw`#include <stdio.h>
#include <string.h>
#include <ctype.h>

void strip_newline(char *s)
{
    /* TODO: cut the string at the first '\r' or '\n' */
    (void)s;
}

void to_upper(char *s)
{
    /* TODO: walk with a pointer, toupper((unsigned char)*s) */
    (void)s;
}

int parse_uint(const char *s, int *out)
{
    /* TODO: digits only, at least one; return 1 on success */
    (void)s;
    (void)out;
    return 0;
}

int main(void)
{
    char lines[][16] = { "led on\n", "Led Off\r\n", "set 42\n",
                         "set 4x\n", "reset now\n" };
    size_t n = sizeof lines / sizeof lines[0];

    for (size_t i = 0; i < n; i++) {
        char *cmd = lines[i];      /* work in place, like an fgets buffer */
        strip_newline(cmd);
        to_upper(cmd);
        printf("%s (len %zu) -> ", cmd, strlen(cmd));
        /* TODO: dispatch with strcmp / strncmp, parse_uint, %.*s */
        printf("?\n");
    }

    /* TODO: snprintf lines[4] into char small[4], print it and the return value */
    return 0;
}`,
    expected: String.raw`LED ON (len 6) -> led=1
LED OFF (len 7) -> led=0
SET 42 (len 6) -> value=42
SET 4X (len 6) -> bad number
RESET NOW (len 9) -> unknown command 'RESET'
small='RES' needed=9`,
    hints: [
      "`strcspn(s, \"\\r\\n\")` is the index of the first line-ending char, or the length if there is none. Writing `'\\0'` at that index trims the line either way.",
      "For `SET`, test `strncmp(cmd, \"SET \", 4) == 0` and pass `cmd + 4` to `parse_uint`. Inside it, loop `while (isdigit((unsigned char)*s))`, then check `*s == '\\0'`.",
      "The first word's length is `strcspn(cmd, \" \")`. Print it with `printf(\"%.*s\", (int)len, cmd)`. `snprintf` returns the length it wanted (9 for `RESET NOW`), even though it only stored 3 chars plus `'\\0'`."
    ],
    solution: String.raw`#include <stdio.h>
#include <string.h>
#include <ctype.h>

void strip_newline(char *s)
{
    s[strcspn(s, "\r\n")] = '\0';
}

void to_upper(char *s)
{
    for (; *s; s++)
        *s = (char)toupper((unsigned char)*s);
}

int parse_uint(const char *s, int *out)
{
    int v = 0;
    if (!isdigit((unsigned char)*s))
        return 0;                       /* empty or not a digit */
    while (isdigit((unsigned char)*s)) {
        v = v * 10 + (*s - '0');
        s++;
    }
    if (*s != '\0')
        return 0;                       /* trailing junk like "4x" */
    *out = v;
    return 1;
}

int main(void)
{
    char lines[][16] = { "led on\n", "Led Off\r\n", "set 42\n",
                         "set 4x\n", "reset now\n" };
    size_t n = sizeof lines / sizeof lines[0];

    for (size_t i = 0; i < n; i++) {
        char *cmd = lines[i];      /* work in place, like an fgets buffer */
        strip_newline(cmd);
        to_upper(cmd);
        printf("%s (len %zu) -> ", cmd, strlen(cmd));

        int v;
        if (strcmp(cmd, "LED ON") == 0) {
            printf("led=1\n");
        } else if (strcmp(cmd, "LED OFF") == 0) {
            printf("led=0\n");
        } else if (strncmp(cmd, "SET ", 4) == 0) {
            if (parse_uint(cmd + 4, &v))
                printf("value=%d\n", v);
            else
                printf("bad number\n");
        } else {
            size_t word = strcspn(cmd, " ");
            printf("unknown command '%.*s'\n", (int)word, cmd);
        }
    }

    char small[4];
    int need = snprintf(small, sizeof small, "%s", lines[4]);
    printf("small='%s' needed=%d\n", small, need);
    return 0;
}`,
    explain: "`lines` is a 2D char array, so every line is a writable 16-byte buffer, just like the one `fgets` fills. `strip_newline` handles both `\\n` and `\\r\\n` with one `strcspn`, which is why `LED OFF` matches even though it arrived with `\\r\\n`. `to_upper` casts to `unsigned char` before `toupper`, the habit that keeps ctype calls defined for every byte. Matching uses `strcmp(...) == 0`, never `==`, and `strncmp` with length 4 tests a prefix, after which `cmd + 4` points at the number text. `parse_uint` shows the digit idiom `v * 10 + (c - '0')` and rejects `4X` because a non-digit remains. The unknown branch prints only the first word with `%.*s`, without copying or terminating anything. The lines were changed in place, so `lines[4]` now holds `RESET NOW`. Last, `snprintf` stored only `RES` plus the terminator in a 4-byte buffer and returned 9, the length it needed: compare the return value with the buffer size and you detect truncation for free."
  }
});
