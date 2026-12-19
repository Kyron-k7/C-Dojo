Dojo.section({
  id: "fileio", order: 13, track: "advanced",
  title: "File I/O",
  blurb: "fopen, fgets, fread and friends: reading and writing files through FILE streams, text versus binary, and the habit of checking every return value and closing every file.",
  quiz: [
    { kind: "predict",
      q: "What does this print? (`tmpfile()` gives a temporary file open for reading and writing.)",
      code: String.raw`#include <stdio.h>
int main(void) {
    FILE *f = tmpfile();
    fputs("ab\ncd\n", f);
    rewind(f);
    char line[8];
    fgets(line, sizeof line, f);
    printf("[%s]", line);
    fclose(f);
}`,
      opts: ["`[ab]` on one line", "`[ab` + newline + `cd` + newline + `]`", "Nothing: you must call `fclose` before reading", "`[ab` then a line break, then `]`: `fgets` keeps the newline"],
      a: 3,
      why: "`fgets` reads up to and including the first newline, and stores that newline in the buffer. So `line` holds `ab\\n` and the `]` lands on the next line. It stops there even though the buffer has room for more. Strip the newline yourself if you do not want it." },
    { kind: "predict",
      q: "What does this print?",
      code: String.raw`#include <stdio.h>
int main(void) {
    FILE *f = tmpfile();
    int a[3] = {1, 2, 3};
    fwrite(a, sizeof a[0], 3, f);
    rewind(f);
    int b[5] = {0};
    size_t n = fread(b, sizeof b[0], 5, f);
    printf("%zu %d\n", n, b[3]);
    fclose(f);
}`,
      opts: ["`5 0`", "`12 0`", "`3 0`", "`0 0`"],
      a: 2,
      why: "`fread` returns the number of **items** read, not bytes. The file only holds 3 ints, so it returns 3 and stops at end of file. `b[3]` was never touched, so it keeps its initial 0. Always compare the return value with what you asked for." },
    { kind: "bug",
      q: "What is wrong with this loop?",
      code: String.raw`char line[64];
while (!feof(f)) {
    fgets(line, sizeof line, f);
    process(line);
}`,
      opts: ["`feof` only becomes true after a read has already failed, so the last iteration processes stale data", "`feof` is not declared in `stdio.h`", "`fgets` cannot be called inside a `while`", "Nothing is wrong; this is the standard way to read a file"],
      a: 0,
      why: "`feof` reports that a previous read hit the end; it does not predict it. After the last real line, `feof` is still false, so the loop runs once more, `fgets` fails and leaves `line` unchanged, and `process` sees the last line twice. Test the read itself: `while (fgets(line, sizeof line, f) != NULL)`." },
    { kind: "bug",
      q: "The file `config.txt` does not exist. What happens?",
      code: String.raw`FILE *f = fopen("config.txt", "r");
int n;
fscanf(f, "%d", &n);
fclose(f);`,
      opts: ["`fopen` aborts the program with a message", "`fopen` returns NULL, and `fscanf` dereferences it: undefined behaviour, usually a crash", "`f` points to an empty file and `n` becomes 0", "`fclose` fails, but everything before it works"],
      a: 1,
      why: "`fopen` signals failure by returning `NULL`; it never aborts. Passing that `NULL` to `fscanf` is undefined behaviour. Every `fopen` needs an `if (f == NULL)` check right after it, and `perror(\"config.txt\")` tells you why it failed." },
    { kind: "concept",
      q: "What does `fopen(path, \"w\")` do when the file already exists?",
      opts: ["Opens it and appends new data at the end", "Fails and returns NULL", "Truncates it to zero length and starts writing from the beginning", "Opens it read-only"],
      a: 2,
      why: "Mode `\"w\"` creates the file if it is missing and **empties** it if it exists. Your old data is gone the moment `fopen` succeeds. Use `\"a\"` to append, or `\"r+\"` to modify in place." },
    { kind: "eye",
      q: "`abort()` kills the program right after this code. What does a seasoned programmer expect in `log.txt`?",
      code: String.raw`FILE *f = fopen("log.txt", "w");
fprintf(f, "step 1 done\n");
abort();`,
      opts: ["Always `step 1 done`: `fprintf` writes straight to disk", "A corrupt file that cannot be opened again", "The file is deleted automatically", "Possibly nothing: the text may still sit in the stdio buffer, so flush with `fflush(f)` or close the file"],
      a: 3,
      why: "`FILE` streams are buffered in RAM. `fclose` and `fflush` push the buffer out; `abort()` and a power cut do not. For a log you need after a crash, call `fflush` after each important line (and `fsync` on POSIX if the data must reach the disk)." },
    { kind: "read",
      q: "What does this compute?",
      code: String.raw`fseek(f, 0, SEEK_END);
long n = ftell(f);
rewind(f);`,
      opts: ["The number of lines in the file", "The number of bytes still unread", "The size of the file in bytes (for a file opened in binary mode)", "Nothing: `ftell` always returns 0"],
      a: 2,
      why: "`fseek(f, 0, SEEK_END)` jumps to the end, and `ftell` reports the position there, which is the file size in bytes. `rewind` goes back to the start. Open the file with `\"rb\"` for this: in text mode on Windows the position is not a plain byte count." }
  ],
  lesson: [
    { h: "A file is a stream of bytes" },
    { p: "C reads and writes files through **streams**. A stream is a `FILE *` handle from `<stdio.h>`: a pointer to a struct the library keeps for you, holding the file descriptor, a buffer, the current position and error flags. You never look inside it; you pass the pointer to functions." },
    { p: "You already use three of them: `stdin`, `stdout` and `stderr` are ordinary `FILE *` values. `printf(...)` is just `fprintf(stdout, ...)`. Everything in this lesson works the same on them." },
    { diagram: String.raw`your code          stdio library           operating system        storage
+--------+        +---------------+        +---------------+       +------+
| fprintf|  --->  | FILE buffer   |  --->  | write() call  |  ---> | disk |
| fwrite |        | (a few KB of  | flush  | kernel cache  |       | or   |
| fputs  |        |  RAM)         |        |               |       | flash|
+--------+        +---------------+        +---------------+       +------+
                    ^
                    +-- fflush(f) or fclose(f) pushes data out of here`,
      caption: "A write usually stops in the stdio buffer first. It reaches the file when the buffer fills, or when you flush or close." },
    { h: "The golden pattern: open, check, use, close" },
    { code: String.raw`FILE *f = fopen("data.txt", "r");
if (f == NULL) {
    perror("data.txt");        /* prints: data.txt: No such file or directory */
    return -1;
}
/* ... read or write ... */
if (fclose(f) != 0) {          /* for written files, close can fail too */
    perror("close");
    return -1;
}`,
      caption: "Three things every file function does: test the pointer, report the reason, close on every path." },
    { list: [
      "`fopen` returns `NULL` on failure. Always test it before the first use.",
      "`perror(msg)` prints your message plus the system's reason (it reads `errno`).",
      "Every successful `fopen` needs exactly one `fclose`. Leaking `FILE`s runs you out of handles (often about 1000).",
      "For a file you wrote, `fclose` is where buffered data is finally written, so its return value matters."
    ] },
    { h: "Modes" },
    { table: [
      ["Mode", "Meaning", "If the file exists", "If it is missing"],
      ["`\"r\"`", "read", "opened at the start", "fails (NULL)"],
      ["`\"w\"`", "write", "**emptied**", "created"],
      ["`\"a\"`", "append: every write goes to the end", "kept", "created"],
      ["`\"r+\"`", "read and write", "opened at the start, kept", "fails (NULL)"],
      ["`\"w+\"`", "read and write", "**emptied**", "created"],
      ["`\"a+\"`", "read, and append at the end", "kept", "created"]
    ] },
    { p: "Add `b` for binary: `\"rb\"`, `\"wb\"`, `\"r+b\"`. On Linux and macOS it makes no difference. On Windows, text mode turns `\\n` into `\\r\\n` when writing and back when reading, so binary data must use the `b` modes or it gets corrupted." },
    { h: "Reading and writing: pick by data shape" },
    { table: [
      ["You have...", "Write with", "Read with", "Returns"],
      ["one character", "`fputc(c, f)`", "`fgetc(f)`", "the char as an `int`, or `EOF`"],
      ["a line of text", "`fputs(s, f)`", "`fgets(buf, size, f)`", "buffer, or `NULL` at end/error"],
      ["formatted values", "`fprintf(f, fmt, ...)`", "`fscanf(f, fmt, ...)`", "`fscanf`: number of items matched"],
      ["raw blocks of bytes", "`fwrite(p, size, n, f)`", "`fread(p, size, n, f)`", "number of **items** transferred"]
    ] },
    { code: String.raw`/* text: one line at a time */
char line[128];
while (fgets(line, sizeof line, f) != NULL) {
    line[strcspn(line, "\n")] = '\0';     /* strip the newline */
    /* use line */
}

/* numbers: stop when a read fails */
int x, sum = 0;
while (fscanf(f, "%d", &x) == 1)
    sum += x;

/* binary: whole structs in one call */
struct rec r;
while (fread(&r, sizeof r, 1, f) == 1) {
    /* use r */
}`,
      caption: "Each loop tests the return value of the read itself. That is the whole trick for handling the end of the file." },
    { h: "End of file is a result of a read" },
    { p: "There is no way to ask \"is there more data?\" in advance. You try a read, and the return value tells you: `fgets` returns `NULL`, `fscanf` returns fewer items than you asked for (or `EOF`), `fread` returns fewer items than requested, `fgetc` returns `EOF`. After that, `feof(f)` and `ferror(f)` tell you **why** it stopped: end of file or a real I/O error." },
    { code: String.raw`/* WRONG: runs one time too many */
while (!feof(f)) {
    fgets(line, sizeof line, f);
    process(line);
}

/* RIGHT */
while (fgets(line, sizeof line, f) != NULL)
    process(line);
if (ferror(f))
    perror("read");`,
      caption: "Test the read, then use feof/ferror afterwards to find out why the loop ended." },
    { note: "`fgetc` returns an `int`, not a `char`, because it must be able to return `EOF` (usually -1) as well as every byte value 0 to 255. Storing the result in a `char` makes the loop either stop early on byte 0xFF or never stop, depending on whether `char` is signed.", kind: "watch" },
    { h: "Text versus binary" },
    { p: "**Text files** hold characters, one value per line or per field, and you can open them in an editor. They cost more space and need parsing, but they survive across machines and are easy to debug." },
    { p: "**Binary files** hold the raw bytes of your variables. `fwrite(&rec, sizeof rec, 1, f)` is one call and reads back with one `fread`. It is fast and compact, but the layout depends on the machine: struct padding, the size of `int` and `long`, and the byte order (endianness) can differ between compilers and CPUs. A binary file written on an x86 PC is not safely readable by a different program built for another platform unless you fix the format yourself, field by field." },
    { note: "For files that must outlive the program or cross machines, write each field with a fixed size and a fixed byte order (for example four bytes, little-endian) instead of dumping a whole struct. Struct padding is invisible in your source but very visible in the file.", kind: "eye" },
    { h: "Moving around: fseek, ftell, rewind" },
    { code: String.raw`fseek(f, 0, SEEK_END);        /* jump to the end */
long size = ftell(f);         /* current position = size in bytes */
rewind(f);                    /* back to the start (same as fseek(f,0,SEEK_SET)) */

/* record number 5 in a file of struct rec */
fseek(f, 5L * (long)sizeof(struct rec), SEEK_SET);
fread(&r, sizeof r, 1, f);`,
      caption: "Fixed-size records give you random access: the position of record i is i * sizeof(record)." },
    { note: "On a file opened for both reading and writing (`\"r+\"`, `\"w+\"`), the C standard requires a call to `fseek`, `rewind` or `fflush` between switching from reading to writing, and between writing and reading. Skip it and the behaviour is undefined, which looks like random lost or duplicated data.", kind: "watch" },
    { h: "Buffering, flushing, and losing data" },
    { p: "`stdout` to a terminal is usually line buffered (the buffer is flushed at each newline). A file is fully buffered: data waits in RAM until the buffer fills or you call `fflush` or `fclose`. That is why a log written with `fprintf` can be empty after a crash, and why the output of `printf` without a newline can appear late." },
    { list: [
      "`fflush(f)`: push the buffer to the operating system now.",
      "`fclose(f)`: flush, then release the file. Also done for you when `main` returns normally, but not after `abort()` or a hard fault.",
      "The OS has its own cache on top; to force data onto the disk use `fsync(fileno(f))` on POSIX systems."
    ] },
    { h: "More useful functions" },
    { list: [
      "`remove(path)` deletes a file, and `rename(old, new)` renames one. Both return 0 on success.",
      "`tmpfile()` gives you an anonymous scratch file opened `\"wb+\"` that is deleted when you close it. Handy for tests.",
      "`snprintf` and `sscanf` do the same work as `fprintf` and `fscanf` on a string instead of a file. Reading a line with `fgets` and then parsing it with `sscanf` is safer than `fscanf` directly, because a bad line cannot leave the stream in a half-consumed state.",
      "Never use `gets`. It has no size limit and was removed from the language in C11."
    ] },
    { note: "When you open a function that touches a file, check in order: is the `fopen` result tested? Is every exit path closing the file? Is the read loop driven by the read's return value? Is the buffer size passed to `fgets` the real size? Did a `fwrite` return less than requested (disk full)?", kind: "eye" },
    { h: "On the STM32" },
    { note: "A bare-metal STM32 has no file system, so `fopen` has nothing to open. There are two common ways to get the same ideas. (1) A file system library such as FatFs on an SD card or flash chip, with `f_open`, `f_read`, `f_write`, `f_sync` and `f_close`, all returning a result code you must check, and with the same rule that data written is only safe after `f_sync` or `f_close`. (2) Using stdio with the C library (newlib), where `printf` and `fputs` end up in a function you write, `_write(fd, buf, len)`, that sends the bytes out of a UART. That is how `printf` debugging works on a microcontroller. Writing to flash wears it out, so log sparingly and never in a tight loop.", kind: "embedded" },
    { note: "Open and check every time (`fopen` result, `fclose` result). Drive read loops with the return value of the read: `fgets != NULL`, `fscanf == n`, `fread == count`. Never loop on `feof`. `fread` and `fwrite` count items, not bytes. Mode `\"w\"` erases. Use `\"b\"` for binary on Windows. Flush or close to make data durable. Switch between reading and writing on a `+` file only after `fseek` or `fflush`.", kind: "remember" }
  ],
  task: {
    title: "Build a sensor log: text, binary and error handling",
    goal: "You will write small functions that save and load sensor samples in both a text file and a binary file, check for a missing file, measure a file with fseek and ftell, and delete it. This trains fopen and its error checks, fprintf, fgets with sscanf, fwrite and fread, and fclose.",
    steps: [
      "Fill in `write_text`: open for writing, print one `id mv` line per sample, close, and return the number of lines (or -1 if `fopen` fails).",
      "Fill in `read_text`: read line by line with `fgets`, parse each with `sscanf`, add up the `mv` values, count the lines, and return -1 if the file cannot be opened.",
      "Fill in `write_bin` and `read_bin` with `fwrite` and `fread` in binary mode. Return the number of **records**, not bytes.",
      "Fill in `file_size` with `fseek(f, 0, SEEK_END)` and `ftell`.",
      "Run it. Check that the missing file prints -1, the binary size is 24 bytes, and that the file is gone after `remove`."
    ],
    starter: String.raw`#include <stdio.h>

#define PATH "sensor_task.tmp"

struct sample { int id; int mv; };

/* Write one "id mv" line per sample. Return lines written, or -1. */
static int write_text(const char *path, const struct sample *s, int n)
{
    /* TODO: fopen "w", check NULL, fprintf each sample, fclose */
    (void)path; (void)s; (void)n;
    return -1;
}

/* Read the text file back. Return the sum of mv, set *lines. -1 if no file. */
static long read_text(const char *path, int *lines)
{
    /* TODO: fopen "r", loop on fgets, sscanf into id and mv */
    (void)path;
    *lines = 0;
    return -1;
}

/* Binary: write n records. Return the number of records written, or -1. */
static int write_bin(const char *path, const struct sample *s, int n)
{
    /* TODO: fopen "wb", fwrite(s, sizeof *s, n, f), fclose */
    (void)path; (void)s; (void)n;
    return -1;
}

/* Binary: read up to max records. Return how many were read, or -1. */
static int read_bin(const char *path, struct sample *out, int max)
{
    /* TODO: fopen "rb", fread(out, sizeof *out, max, f), fclose */
    (void)path; (void)out; (void)max;
    return -1;
}

/* Size of the file in bytes, or -1. */
static long file_size(const char *path)
{
    /* TODO: fopen "rb", fseek to the end, ftell, fclose */
    (void)path;
    return -1;
}

int main(void)
{
    struct sample in[3] = {{1, 3300}, {2, 3295}, {3, 3310}};
    struct sample back[8];
    int lines;

    printf("wrote %d lines\n", write_text(PATH, in, 3));
    long sum = read_text(PATH, &lines);
    printf("read %d lines, sum %ld\n", lines, sum);
    printf("missing file: %ld\n", read_text("no_such_dir/none.txt", &lines));

    printf("wrote %d records\n", write_bin(PATH, in, 3));
    printf("bin size: %ld bytes\n", file_size(PATH));
    int n = read_bin(PATH, back, 8);
    if (n > 0)
        printf("read %d records, last id %d mv %d\n", n, back[n - 1].id, back[n - 1].mv);

    remove(PATH);
    FILE *f = fopen(PATH, "r");
    printf("after remove: %s\n", f ? "still there" : "gone");
    if (f)
        fclose(f);
    return 0;
}`,
    expected: String.raw`wrote 3 lines
read 3 lines, sum 9905
missing file: -1
wrote 3 records
bin size: 24 bytes
read 3 records, last id 3 mv 3310
after remove: gone`,
    hints: [
      "Pattern for every function: `FILE *f = fopen(path, mode); if (f == NULL) return -1;` ... `fclose(f);`. For `write_text` the loop body is `fprintf(f, \"%d %d\\n\", s[i].id, s[i].mv);`.",
      "In `read_text`: `char buf[64];`, then `while (fgets(buf, sizeof buf, f) != NULL) { int id, mv; if (sscanf(buf, \"%d %d\", &id, &mv) == 2) { sum += mv; (*lines)++; } }`. Check that `sscanf` returned 2 before trusting the numbers.",
      "`fwrite(s, sizeof *s, (size_t)n, f)` returns the number of **records** written; return that value after closing the file. `file_size` is `fseek(f, 0, SEEK_END); long n = ftell(f);` and then close."
    ],
    solution: String.raw`#include <stdio.h>

#define PATH "sensor_task.tmp"

struct sample { int id; int mv; };

static int write_text(const char *path, const struct sample *s, int n)
{
    FILE *f = fopen(path, "w");
    if (f == NULL)
        return -1;
    for (int i = 0; i < n; i++)
        fprintf(f, "%d %d\n", s[i].id, s[i].mv);
    if (fclose(f) != 0)
        return -1;
    return n;
}

static long read_text(const char *path, int *lines)
{
    *lines = 0;
    FILE *f = fopen(path, "r");
    if (f == NULL)
        return -1;
    char buf[64];
    long sum = 0;
    while (fgets(buf, sizeof buf, f) != NULL) {
        int id, mv;
        if (sscanf(buf, "%d %d", &id, &mv) == 2) {
            sum += mv;
            (*lines)++;
        }
    }
    fclose(f);
    return sum;
}

static int write_bin(const char *path, const struct sample *s, int n)
{
    FILE *f = fopen(path, "wb");
    if (f == NULL)
        return -1;
    size_t w = fwrite(s, sizeof *s, (size_t)n, f);
    if (fclose(f) != 0)
        return -1;
    return (int)w;
}

static int read_bin(const char *path, struct sample *out, int max)
{
    FILE *f = fopen(path, "rb");
    if (f == NULL)
        return -1;
    size_t r = fread(out, sizeof *out, (size_t)max, f);
    fclose(f);
    return (int)r;
}

static long file_size(const char *path)
{
    FILE *f = fopen(path, "rb");
    if (f == NULL)
        return -1;
    fseek(f, 0, SEEK_END);
    long n = ftell(f);
    fclose(f);
    return n;
}

int main(void)
{
    struct sample in[3] = {{1, 3300}, {2, 3295}, {3, 3310}};
    struct sample back[8];
    int lines;

    printf("wrote %d lines\n", write_text(PATH, in, 3));
    long sum = read_text(PATH, &lines);
    printf("read %d lines, sum %ld\n", lines, sum);
    printf("missing file: %ld\n", read_text("no_such_dir/none.txt", &lines));

    printf("wrote %d records\n", write_bin(PATH, in, 3));
    printf("bin size: %ld bytes\n", file_size(PATH));
    int n = read_bin(PATH, back, 8);
    if (n > 0)
        printf("read %d records, last id %d mv %d\n", n, back[n - 1].id, back[n - 1].mv);

    remove(PATH);
    FILE *f = fopen(PATH, "r");
    printf("after remove: %s\n", f ? "still there" : "gone");
    if (f)
        fclose(f);
    return 0;
}`,
    explain: "Every function follows the same shape: open, check for `NULL`, work, close. `write_text` checks `fclose` as well, because that is where buffered data finally reaches the file and where a full disk would show up. `read_text` is driven by the return value of `fgets`, never by `feof`, and it only trusts the numbers when `sscanf` matched both fields, so a blank or damaged line is skipped instead of adding garbage. Reading each line with `fgets` and then parsing with `sscanf` is the safe combination: a bad line cannot leave the stream stuck halfway through a token. The binary pair uses the `b` modes and counts **records**: `fwrite` and `fread` return the number of items, and `sizeof *s` keeps the element size correct if the struct changes. Two `int` fields make 8 bytes per record on gcc, so 3 records are 24 bytes, which `fseek` to the end plus `ftell` confirms. The missing file returns -1 because `fopen` returned `NULL`; without that check the program would crash in `fgets`. Finally `remove` deletes the file, and a second `fopen` proves it is gone."
  }
});
