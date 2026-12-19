Dojo.drills("fileio", {
  intro: "LeetCode has no files, but its input-parsing problems are file I/O in disguise: read a stream of lines or numbers, stop cleanly at the end, never overrun a buffer. The few LeetCode \"Shell\" problems (Tenth Line, Word Frequency, Transpose File) literally read a file. Practising the read loop with `fgets`, `fscanf` and `fread` gives you the end-of-input reflex that string and parsing problems need.",
  map: [
    { concept: "Read lines until fgets returns NULL",
      pattern: "Line-by-line scanning",
      problems: ["195. Tenth Line", "722. Remove Comments", "192. Word Frequency"],
      move: "Loop on `while (fgets(buf, sizeof buf, f))`, strip the newline with `strcspn`, and keep a counter. Never loop on `feof`." },
    { concept: "fscanf returns the number of items matched",
      pattern: "Parse numbers until the input ends",
      problems: ["8. String to Integer (atoi)", "194. Transpose File"],
      move: "Use `while (fscanf(f, \"%d\", &x) == 1)`. A non-number stops the loop, so check `ferror` or the next character afterwards to tell junk from a clean end." },
    { concept: "fread and fwrite move raw bytes, counted in items",
      pattern: "Block copy and byte-level formats",
      problems: ["393. UTF-8 Validation", "190. Reverse Bits"],
      move: "Read into an `unsigned char` buffer, use the returned count for the last short block, and treat the bytes as numbers, never as a C string." },
    { concept: "A count header followed by fixed-size records",
      pattern: "Length-prefixed parsing",
      problems: ["468. Validate IP Address", "271. Encode and Decode Strings"],
      move: "Read the length first, validate it against the space you have, then read exactly that many items and check that `fread` returned all of them." },
    { concept: "Check every open and every close",
      pattern: "Fail early, clean up on every path",
      problems: ["146. LRU Cache", "706. Design HashMap"],
      move: "Not a file problem, but the same habit: every acquire (`fopen`, `malloc`) is tested immediately and has exactly one release on every return path." }
  ],
  drills: [
    { id: "fileio-d1",
      title: "Sum integers until the end of the stream",
      minutes: 2,
      prompt: "Write `long sum_ints(FILE *f)` that reads whitespace-separated integers with `fscanf` until a read fails, and returns their sum. An empty stream gives 0. In `main` use `tmpfile()` to test the input `\"10 20\\n-5\\n 7 \"` (sum 32), an empty file (sum 0), and `\"1 2 x 3\"` (sum 3, because the loop stops at the junk `x`). Print `OK` if all three pass.",
      solution: String.raw`#include <stdio.h>

long sum_ints(FILE *f)
{
    long sum = 0;
    int x;

    while (fscanf(f, "%d", &x) == 1)
        sum += x;
    return sum;
}

static long run(const char *text)
{
    FILE *f = tmpfile();
    if (f == NULL)
        return -1;
    fputs(text, f);
    rewind(f);
    long s = sum_ints(f);
    fclose(f);
    return s;
}

int main(void)
{
    if (run("10 20\n-5\n 7 ") == 32 && run("") == 0 && run("1 2 x 3") == 3)
        puts("OK");
    return 0;
}
`,
      tip: "Reflex: `fscanf` returns how many items it matched, so `== 1` is both the loop test and the end-of-input test. Never write `while (!feof(f))` for this." },
    { id: "fileio-d2",
      title: "The nth line of a file",
      minutes: 5,
      prompt: "Write `int nth_line(FILE *f, int n, char *out, size_t cap)` that finds line number `n` (1-based) and copies it into `out` (at most `cap` bytes including the terminator) **without** its newline. Return 1 if the line exists and 0 if the stream has fewer than `n` lines. Lines are at most 127 characters; a last line without a newline still counts. This is LeetCode 195 \"Tenth Line\". In `main`, build a 12-line file `line1` to `line12`, then check `n = 10` gives `line10`, `n = 13` returns 0, and a file `\"a\\nb\"` with `n = 2` gives `b`. Print `OK` if all pass.",
      solution: String.raw`#include <stdio.h>
#include <string.h>

int nth_line(FILE *f, int n, char *out, size_t cap)
{
    char buf[128];
    int k = 0;

    while (fgets(buf, sizeof buf, f) != NULL) {
        if (++k == n) {
            buf[strcspn(buf, "\n")] = '\0';
            snprintf(out, cap, "%s", buf);
            return 1;
        }
    }
    return 0;
}

int main(void)
{
    char out[32];
    int ok = 1;

    FILE *f = tmpfile();
    if (f == NULL)
        return 1;
    for (int i = 1; i <= 12; i++)
        fprintf(f, "line%d\n", i);

    rewind(f);
    ok &= nth_line(f, 10, out, sizeof out) == 1 && strcmp(out, "line10") == 0;
    rewind(f);
    ok &= nth_line(f, 13, out, sizeof out) == 0;
    fclose(f);

    f = tmpfile();
    if (f == NULL)
        return 1;
    fputs("a\nb", f);
    rewind(f);
    ok &= nth_line(f, 2, out, sizeof out) == 1 && strcmp(out, "b") == 0;
    fclose(f);

    if (ok)
        puts("OK");
    return 0;
}
`,
      tip: "Reflex: `fgets` keeps the newline, so strip it with `buf[strcspn(buf, \"\\n\")] = '\\0'`. The last line without a newline works for free, because the loop is driven by the read returning NULL, not by counting newlines." },
    { id: "fileio-d3",
      title: "Save and load records with a count header",
      minutes: 6,
      prompt: "Define `struct pt { int x; int y; }`. Write `int save(const char *path, const struct pt *p, int n)` that writes the count `n` as an `int` followed by the `n` records, in binary, and returns 0 (or -1 on any failure, including a failing `fclose`). Write `int load(const char *path, struct pt *out, int max)` that reads the count, rejects a negative count or one larger than `max`, reads that many records, and returns the count, or -1 if the file is missing or **truncated** (fewer records than the header promised). In `main`, check a 3-point round trip, `load` with `max = 2` failing, a hand-built file whose header says 5 but holds only 2 records failing, and a missing file failing. Delete the file with `remove` at the end and print `OK` if everything passes.",
      solution: String.raw`#include <stdio.h>

struct pt { int x; int y; };

int save(const char *path, const struct pt *p, int n)
{
    FILE *f = fopen(path, "wb");
    if (f == NULL)
        return -1;
    int ok = fwrite(&n, sizeof n, 1, f) == 1
          && fwrite(p, sizeof *p, (size_t)n, f) == (size_t)n;
    if (fclose(f) != 0)
        ok = 0;
    return ok ? 0 : -1;
}

int load(const char *path, struct pt *out, int max)
{
    FILE *f = fopen(path, "rb");
    if (f == NULL)
        return -1;

    int n;
    if (fread(&n, sizeof n, 1, f) != 1 || n < 0 || n > max
        || fread(out, sizeof *out, (size_t)n, f) != (size_t)n) {
        fclose(f);
        return -1;
    }
    fclose(f);
    return n;
}

int main(void)
{
    const char *path = "drill_rt.bin";
    const struct pt in[3] = {{1, 2}, {3, 4}, {5, 6}};
    struct pt out[8];
    int ok = 1;

    ok &= save(path, in, 3) == 0;
    ok &= load(path, out, 8) == 3 && out[2].x == 5 && out[2].y == 6;
    ok &= load(path, out, 2) == -1;

    FILE *f = fopen(path, "wb");
    if (f != NULL) {
        int claimed = 5;
        fwrite(&claimed, sizeof claimed, 1, f);
        fwrite(in, sizeof in[0], 2, f);        /* only 2 of the 5 promised */
        fclose(f);
        ok &= load(path, out, 8) == -1;
    } else {
        ok = 0;
    }

    remove(path);
    ok &= load(path, out, 8) == -1;

    if (ok)
        puts("OK");
    return 0;
}
`,
      tip: "Reflex: trust nothing that comes out of a file. A length field is input, so range-check it before using it, and compare every `fread`/`fwrite` return value with the count you asked for. This is the same discipline as parsing a network packet or a flash page on a microcontroller." }
  ]
});
