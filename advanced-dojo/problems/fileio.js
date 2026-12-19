Dojo.problems("fileio", [
  { id: "fileio-1", title: "Count the lines in a stream", difficulty: "Easy",
    statement: "Write `int count_lines(FILE *f)` that reads the stream from its current position to the end and returns the number of lines. A line ends with `'\\n'`. A last line **without** a trailing newline still counts as a line, and an empty stream has 0 lines. Lines can be any length, so do not rely on a fixed-size buffer. Do not close the stream: the caller does that.",
    examples: [
      { input: "\"a\\nb\\n\"", output: "2" },
      { input: "\"a\\nb\"", output: "2", explain: "the last line has no newline but still counts" },
      { input: "\"\"", output: "0" }
    ],
    constraints: ["The stream is open for reading", "A line can be longer than any buffer you would pick", "Count with `fgetc` or `fgets`, never with `feof` in the loop condition"],
    starter: String.raw`#include <stdio.h>

int count_lines(FILE *f)
{
    /* TODO: read to the end; count '\n'; add one for a last line without a newline */
    (void)f;
    return 0;
}

struct tc { const char *text; int want; };

int main(void)
{
    const struct tc cases[] = {
        {"", 0}, {"a\n", 1}, {"a\nb", 2}, {"\n\n", 2}, {"abc", 1}, {"a\n\nb\n", 3}
    };
    const int N = (int)(sizeof cases / sizeof cases[0]) + 1;
    int passed = 0;

    for (int i = 0; i < N - 1; i++) {
        FILE *f = tmpfile();
        if (f == NULL)
            continue;
        fputs(cases[i].text, f);
        rewind(f);
        int got = count_lines(f);
        fclose(f);
        if (got == cases[i].want)
            passed++;
        else
            printf("FAIL: case %d expected %d got %d\n", i + 1, cases[i].want, got);
    }

    /* one very long line with no newline at all */
    FILE *g = tmpfile();
    if (g != NULL) {
        for (int i = 0; i < 5000; i++)
            fputc('x', g);
        rewind(g);
        int got = count_lines(g);
        fclose(g);
        if (got == 1)
            passed++;
        else
            printf("FAIL: long line expected 1 got %d\n", got);
    }

    printf("Passed %d/%d tests\n", passed, N);
    return 0;
}`,
    tests: 7,
    hints: [
      "Read with `int c; while ((c = fgetc(f)) != EOF)`. The variable must be an `int` so that `EOF` can be told apart from a byte.",
      "Add one every time `c == '\\n'`. That already gives the right answer for any file whose last character is a newline.",
      "Remember the last character you saw (start it as `'\\n'`). After the loop, if that last character is not `'\\n'`, the final line had no newline: add one. An empty file never changes it, so it stays 0."
    ],
    solution: String.raw`#include <stdio.h>

int count_lines(FILE *f)
{
    int lines = 0;
    int c;
    int last = '\n';             /* an empty stream counts as "ends cleanly" */

    while ((c = fgetc(f)) != EOF) {
        if (c == '\n')
            lines++;
        last = c;
    }
    if (last != '\n')            /* final line had no newline */
        lines++;
    return lines;
}

struct tc { const char *text; int want; };

int main(void)
{
    const struct tc cases[] = {
        {"", 0}, {"a\n", 1}, {"a\nb", 2}, {"\n\n", 2}, {"abc", 1}, {"a\n\nb\n", 3}
    };
    const int N = (int)(sizeof cases / sizeof cases[0]) + 1;
    int passed = 0;

    for (int i = 0; i < N - 1; i++) {
        FILE *f = tmpfile();
        if (f == NULL)
            continue;
        fputs(cases[i].text, f);
        rewind(f);
        int got = count_lines(f);
        fclose(f);
        if (got == cases[i].want)
            passed++;
        else
            printf("FAIL: case %d expected %d got %d\n", i + 1, cases[i].want, got);
    }

    /* one very long line with no newline at all */
    FILE *g = tmpfile();
    if (g != NULL) {
        for (int i = 0; i < 5000; i++)
            fputc('x', g);
        rewind(g);
        int got = count_lines(g);
        fclose(g);
        if (got == 1)
            passed++;
        else
            printf("FAIL: long line expected 1 got %d\n", got);
    }

    printf("Passed %d/%d tests\n", passed, N);
    return 0;
}`,
    complexity: "O(n) time over the file size, O(1) space",
    explain: "Counting newlines is not quite enough: a file like `abc` has no newline but one line. The `last` variable fixes that with one rule: if the final character read is not a newline, there is an unfinished last line to count. Starting `last` as a newline makes the empty file come out as 0 without a special case. Reading with `fgetc` rather than `fgets` means a line of any length works, because there is no buffer to overflow or to split a line across two reads (a classic bug when a long line is counted as two). The variable `c` is an `int` because `fgetc` returns every byte value 0 to 255 plus `EOF`; a `char` would break on byte 0xFF or never reach `EOF`. The loop is driven by the return value of the read, never by `feof`."
  },
  { id: "fileio-2", title: "Copy a stream with a tiny buffer", difficulty: "Medium",
    statement: "Write `long copy_stream(FILE *in, FILE *out)` that copies every byte from `in` (from its current position to the end) to `out`, and returns the number of bytes copied, or -1 if a write comes up short. Use a buffer of only **4 bytes** and `fread`/`fwrite`, so the data is never loaded whole. The data is arbitrary binary: it may contain zero bytes, `0xFF` bytes and newlines, so text functions such as `fgets` and `strlen` will corrupt it. Do not close either stream.",
    examples: [
      { input: "in holds \"hello\"", output: "returns 5, out holds \"hello\"" },
      { input: "in is empty", output: "returns 0" },
      { input: "in holds bytes 00 01 FF 0A 00", output: "returns 5, out holds exactly the same 5 bytes", explain: "embedded zeros must survive" }
    ],
    constraints: ["Buffer size is exactly 4 bytes (`unsigned char buf[4]`)", "The last block is usually shorter than 4: handle a short read", "Use the number returned by `fread`, not the buffer size, when writing"],
    starter: String.raw`#include <stdio.h>
#include <string.h>

long copy_stream(FILE *in, FILE *out)
{
    /* TODO: unsigned char buf[4]; loop fread / fwrite until fread returns 0 */
    (void)in; (void)out;
    return 0;
}

static int check(const unsigned char *data, size_t len, int id)
{
    FILE *src = tmpfile();
    FILE *dst = tmpfile();
    if (src == NULL || dst == NULL) {
        if (src) fclose(src);
        if (dst) fclose(dst);
        return 0;
    }
    if (len > 0)
        fwrite(data, 1, len, src);
    rewind(src);

    long got = copy_stream(src, dst);

    rewind(dst);
    unsigned char back[1100];
    size_t n = fread(back, 1, sizeof back, dst);
    int ok = got == (long)len && n == len && memcmp(back, data, len) == 0;
    if (!ok)
        printf("FAIL: case %d (len %zu) returned %ld, out holds %zu bytes\n", id, len, got, n);
    fclose(src);
    fclose(dst);
    return ok;
}

int main(void)
{
    const unsigned char bin[] = {0x00, 0x01, 0xFF, 0x0A, 0x00, 0x7F, 0x00};
    unsigned char big[1000];
    for (int i = 0; i < 1000; i++)
        big[i] = (unsigned char)(i * 7);

    int passed = 0;
    const int N = 6;
    passed += check((const unsigned char *)"hello", 5, 1);
    passed += check((const unsigned char *)"", 0, 2);
    passed += check((const unsigned char *)"ABCDEFGH", 8, 3);
    passed += check(bin, sizeof bin, 4);
    passed += check((const unsigned char *)"abcd", 4, 5);
    passed += check(big, sizeof big, 6);
    printf("Passed %d/%d tests\n", passed, N);
    return 0;
}`,
    tests: 6,
    hints: [
      "Declare `unsigned char buf[4];`. `unsigned` so that bytes above 127 are not sign-extended if you ever look at them.",
      "`size_t n = fread(buf, 1, sizeof buf, in);` returns how many bytes were really read. The last block is often 1 to 3 bytes. Stop the loop when `n == 0`.",
      "Write exactly `n` bytes: `fwrite(buf, 1, n, out) != n` means a short write, so return -1. Otherwise add `n` to a `long` total and loop."
    ],
    solution: String.raw`#include <stdio.h>
#include <string.h>

long copy_stream(FILE *in, FILE *out)
{
    unsigned char buf[4];
    long total = 0;
    size_t n;

    while ((n = fread(buf, 1, sizeof buf, in)) > 0) {
        if (fwrite(buf, 1, n, out) != n)
            return -1;               /* short write: disk full or closed stream */
        total += (long)n;
    }
    return total;
}

static int check(const unsigned char *data, size_t len, int id)
{
    FILE *src = tmpfile();
    FILE *dst = tmpfile();
    if (src == NULL || dst == NULL) {
        if (src) fclose(src);
        if (dst) fclose(dst);
        return 0;
    }
    if (len > 0)
        fwrite(data, 1, len, src);
    rewind(src);

    long got = copy_stream(src, dst);

    rewind(dst);
    unsigned char back[1100];
    size_t n = fread(back, 1, sizeof back, dst);
    int ok = got == (long)len && n == len && memcmp(back, data, len) == 0;
    if (!ok)
        printf("FAIL: case %d (len %zu) returned %ld, out holds %zu bytes\n", id, len, got, n);
    fclose(src);
    fclose(dst);
    return ok;
}

int main(void)
{
    const unsigned char bin[] = {0x00, 0x01, 0xFF, 0x0A, 0x00, 0x7F, 0x00};
    unsigned char big[1000];
    for (int i = 0; i < 1000; i++)
        big[i] = (unsigned char)(i * 7);

    int passed = 0;
    const int N = 6;
    passed += check((const unsigned char *)"hello", 5, 1);
    passed += check((const unsigned char *)"", 0, 2);
    passed += check((const unsigned char *)"ABCDEFGH", 8, 3);
    passed += check(bin, sizeof bin, 4);
    passed += check((const unsigned char *)"abcd", 4, 5);
    passed += check(big, sizeof big, 6);
    printf("Passed %d/%d tests\n", passed, N);
    return 0;
}`,
    complexity: "O(n) time, O(1) space (the 4-byte buffer)",
    explain: "This is the real shape of every file-copy, upload and checksum loop: read a block, write exactly what you read, repeat until the read returns 0. The tiny buffer is deliberate: with 4 bytes the final block is short for most inputs, so any code that writes `sizeof buf` bytes instead of the count `fread` returned adds garbage to the end of the copy. The data is binary, so `fgets` would stop at newlines and `strlen` or `fputs` would stop at the first zero byte; `fread` and `fwrite` treat the data as plain bytes and count items. With an item size of 1 the return value is exactly the byte count. A short `fwrite` means the destination could not take the data (disk full, closed pipe), which is why the function reports it instead of pretending the copy worked. Production code uses a bigger buffer such as 4 KB or 64 KB for speed, and the loop stays the same."
  },
  { id: "fileio-3", title: "Update a record in place", difficulty: "Hard",
    statement: "A binary file stores fixed-size records `struct rec { int id; int count; }` back to back. Write `int bump(FILE *f, int index, int delta, int *new_count)` that adds `delta` to the `count` of record number `index` (0-based) **in the file itself**, and stores the updated count in `*new_count`. It returns 0 on success and -1 if `index` is negative or past the last record. Other records must be left untouched, and a failed call must not change the file or make it longer. The stream is open for both reading and writing (`\"w+b\"` style), positioned anywhere.",
    examples: [
      { input: "records {1,10} {2,20} {3,30}; bump(f, 1, 5)", output: "0 and new count 25", explain: "only the second record changes" },
      { input: "bump(f, 3, 1)", output: "-1", explain: "there is no record number 3 (index 0 to 2)" },
      { input: "bump(f, -1, 1)", output: "-1" }
    ],
    constraints: ["Record `i` lives at byte offset `i * sizeof(struct rec)`", "The stream is open for update, so you must `fseek` or `fflush` between a read and a write on it", "Do not read the whole file into memory"],
    starter: String.raw`#include <stdio.h>

struct rec { int id; int count; };

int bump(FILE *f, int index, int delta, int *new_count)
{
    /* TODO: fseek to the record, fread it, change count, fseek back, fwrite it */
    (void)f; (void)index; (void)delta; (void)new_count;
    return -1;
}

int main(void)
{
    const struct rec init[3] = {{1, 10}, {2, 20}, {3, 30}};
    int passed = 0;
    const int N = 8;
    int c = 0;

    FILE *f = tmpfile();
    if (f == NULL || fwrite(init, sizeof init[0], 3, f) != 3) {
        printf("Passed 0/%d tests\n", N);
        return 0;
    }

    if (bump(f, 1, 5, &c) == 0 && c == 25)  passed++; else printf("FAIL: bump(1,+5) got %d\n", c);
    if (bump(f, 1, -30, &c) == 0 && c == -5) passed++; else printf("FAIL: bump(1,-30) got %d\n", c);
    if (bump(f, 3, 1, &c) == -1)             passed++; else printf("FAIL: index 3 should fail\n");
    if (bump(f, -1, 1, &c) == -1)            passed++; else printf("FAIL: index -1 should fail\n");
    if (bump(f, 0, 1, &c) == 0 && c == 11)   passed++; else printf("FAIL: bump(0,+1) got %d\n", c);
    if (bump(f, 2, 2, &c) == 0 && c == 32)   passed++; else printf("FAIL: bump(2,+2) got %d\n", c);
    if (bump(f, 1, 5, &c) == 0 && c == 0)    passed++; else printf("FAIL: bump(1,+5) again got %d\n", c);

    /* the file must now hold exactly {1,11} {2,0} {3,32} and nothing more */
    struct rec back[4];
    rewind(f);
    size_t n = fread(back, sizeof back[0], 4, f);
    if (n == 3 && back[0].id == 1 && back[0].count == 11 && back[1].id == 2 && back[1].count == 0
        && back[2].id == 3 && back[2].count == 32)
        passed++;
    else
        printf("FAIL: final contents wrong (%zu records)\n", n);

    fclose(f);
    printf("Passed %d/%d tests\n", passed, N);
    return 0;
}`,
    tests: 8,
    hints: [
      "Position first: `fseek(f, (long)index * (long)sizeof r, SEEK_SET)`. Reject `index < 0` before computing the offset. Then `fread(&r, sizeof r, 1, f) != 1` means there is no such record (past the end): return -1 without writing anything.",
      "After the read the file position sits at the **end** of that record, so a write would land on the next record. Step back with `fseek(f, -(long)sizeof r, SEEK_CUR)` before writing.",
      "That second `fseek` also does a required job: on an update stream you may not switch from reading to writing without an `fseek` or `fflush` in between. Finish with `fwrite(&r, sizeof r, 1, f) == 1`, then `fflush(f)`, and set `*new_count`."
    ],
    solution: String.raw`#include <stdio.h>

struct rec { int id; int count; };

int bump(FILE *f, int index, int delta, int *new_count)
{
    struct rec r;

    if (index < 0)
        return -1;
    if (fseek(f, (long)index * (long)sizeof r, SEEK_SET) != 0)
        return -1;
    if (fread(&r, sizeof r, 1, f) != 1)      /* no such record: nothing written */
        return -1;

    r.count += delta;

    if (fseek(f, -(long)sizeof r, SEEK_CUR) != 0)   /* back to the record start */
        return -1;                                  /* and legal read->write switch */
    if (fwrite(&r, sizeof r, 1, f) != 1)
        return -1;
    if (fflush(f) != 0)
        return -1;

    *new_count = r.count;
    return 0;
}

int main(void)
{
    const struct rec init[3] = {{1, 10}, {2, 20}, {3, 30}};
    int passed = 0;
    const int N = 8;
    int c = 0;

    FILE *f = tmpfile();
    if (f == NULL || fwrite(init, sizeof init[0], 3, f) != 3) {
        printf("Passed 0/%d tests\n", N);
        return 0;
    }

    if (bump(f, 1, 5, &c) == 0 && c == 25)  passed++; else printf("FAIL: bump(1,+5) got %d\n", c);
    if (bump(f, 1, -30, &c) == 0 && c == -5) passed++; else printf("FAIL: bump(1,-30) got %d\n", c);
    if (bump(f, 3, 1, &c) == -1)             passed++; else printf("FAIL: index 3 should fail\n");
    if (bump(f, -1, 1, &c) == -1)            passed++; else printf("FAIL: index -1 should fail\n");
    if (bump(f, 0, 1, &c) == 0 && c == 11)   passed++; else printf("FAIL: bump(0,+1) got %d\n", c);
    if (bump(f, 2, 2, &c) == 0 && c == 32)   passed++; else printf("FAIL: bump(2,+2) got %d\n", c);
    if (bump(f, 1, 5, &c) == 0 && c == 0)    passed++; else printf("FAIL: bump(1,+5) again got %d\n", c);

    /* the file must now hold exactly {1,11} {2,0} {3,32} and nothing more */
    struct rec back[4];
    rewind(f);
    size_t n = fread(back, sizeof back[0], 4, f);
    if (n == 3 && back[0].id == 1 && back[0].count == 11 && back[1].id == 2 && back[1].count == 0
        && back[2].id == 3 && back[2].count == 32)
        passed++;
    else
        printf("FAIL: final contents wrong (%zu records)\n", n);

    fclose(f);
    printf("Passed %d/%d tests\n", passed, N);
    return 0;
}`,
    complexity: "O(1) time and space per call (one seek, one read, one write)",
    explain: "Fixed-size records turn a file into an array on disk: record `i` starts at byte `i * sizeof(struct rec)`, so `fseek` gives random access with no scanning. The update is read-modify-write. The subtle step is the second `fseek`. After `fread` the position is at the end of the record, so writing there would overwrite the **next** record; `fseek(f, -(long)sizeof r, SEEK_CUR)` returns to the start of this one. That same call also satisfies a rule of the C standard: on a stream opened for update you must call `fseek`, `rewind` or `fflush` between a read and a following write. Without it the behaviour is undefined, and the symptom on real systems is a record that silently does not change. Out-of-range indexes are caught by the `fread` return value: seeking past the end is allowed, but the read then returns 0 items, so nothing is written and the file does not grow, which the final check on the record count verifies. The `fflush` at the end hands the update to the OS so that a crash right afterwards does not lose it. This is the same idea as a small settings table or counters block stored in flash or on an SD card in firmware."
  }
]);
