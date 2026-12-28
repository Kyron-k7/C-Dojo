<div align="center">

<img src="assets/banner.svg" width="100%" alt="C Dojo, one step at a time, from hello to GPT">

**Learn C from your first line to your own GPT.**

Short exercises, real projects and patient explanations, for people who have never written a program
and for people who want to get seriously good. No build step and nothing to install to start.

![Language: C](https://img.shields.io/badge/language-C-ffb627?labelColor=0b1020)
![Topics: 42](https://img.shields.io/badge/topics-42-9ff0d0?labelColor=0b1020)
![Modes: new or familiar](https://img.shields.io/badge/modes-new_%7C_familiar-c9b6ff?labelColor=0b1020)
![Runs in your browser](https://img.shields.io/badge/runs_in-your_browser-9ff0d0?labelColor=0b1020)

[Two ways in](#two-ways-in) · [Projects](#projects) · [Further reading](#further-reading) · [Running it](#running-it)

</div>

Open `index.html`, pick where you are starting from, and begin.
---|---|---|
| [`daily-dojo/`](daily-dojo/) | **Daily katas.** Five short code-reading drills a day, with spaced repetition. | Every day, as a warm-up. |
| [`advanced-dojo/`](advanced-dojo/) | **Topic courses.** Quiz → lesson → problems → timed drills, for 22 C topics. | When you want depth on one topic. |

---

## What is a kata?

```
   型  kata  (Japanese: "form")

   In martial arts, a kata is a short sequence of moves you repeat
   again and again until it becomes automatic.
   Programmers borrowed the word for small drills you repeat the same way.

      one small drill  ──►  repeat daily  ──►  patterns become instinct
```

Here, **one kata is one tiny piece of C code plus one question about it.** You read the snippet, pick an answer, and the page tells you why. The goal is not to write big programs. It is to read C so often that pointer tricks, bit operations and common bugs jump out at you.

---

## The big picture

```
                         ┌─────────────────────────┐
                         │         C DOJO          │
                         └────────────┬────────────┘
                 ┌────────────────────┴────────────────────┐
                 ▼                                         ▼
      ┌─────────────────────┐                  ┌───────────────────────┐
      │      DAILY DOJO     │                  │     ADVANCED DOJO     │
      │  "keep the habit"   │                  │   "go deep on a topic"│
      ├─────────────────────┤                  ├───────────────────────┤
      │ 5 katas / day       │                  │ 13 Advanced topics    │
      │ 40 katas in bank    │                  │  9 Basics topics      │
      │ spaced repetition   │                  │ quiz + lesson + task  │
      │ XP, belts, streak   │                  │ 3 problems per topic  │
      │ pro-pace timer      │                  │ timed LeetCode drills │
      └─────────────────────┘                  └───────────────────────┘
                 │                                         │
                 └────── a miss in one tells you what ─────┘
                         to study in the other
```

---

## 1. Daily Dojo — the habit builder

Every day the page deals **5 katas**. Each one is a tiny C snippet and four answers.

```
   ┌─ KATA ───────────────────────────────────────────────┐
   │  int a[] = {10, 20, 30};                             │
   │  int *p = a + 1;                                     │
   │  printf("%d", *p + p[1]);                            │
   │                                                      │
   │   ( ) 30    ( ) 40    ( ) 50    ( ) undefined        │
   └──────────────────────────────────────────────────────┘
              │ answer
              ▼
   ┌─ AFTER ──────────────────────────────────────────────┐
   │  ✔ / ✘            +XP                                │
   │  "Pro's eye"  - the habit a seasoned reader uses     │
   │  "Why"        - what the machine actually did        │
   └──────────────────────────────────────────────────────┘
```

*(The kata above is an illustration of the format, not one from the bank.)*

### The four kinds of kata

```
  PREDICT        READ IT          SEASONED EYE        BUG HUNT
  ───────        ───────          ────────────        ────────
  What does      What is this     Spot the idiom,     Find what is
  it print?      code doing?      the pattern, the    wrong before
                                  intent.             it bites you.
```

### Spaced repetition: a miss comes back

Every kata lives in a **box**. Right answers move it up, wrong answers drop it to box 0 and it returns tomorrow.

```
   miss ──► BOX 0 ──► BOX 1 ──► BOX 2 ──► BOX 3 ──► BOX 4
            1 day      2 days     4 days     8 days     16 days   (wait before it returns)
                                    ▲
                                    └── box 2 or higher counts as MASTERED
```

The wait before a kata returns grows 1, 2, 4, 8, 16 days. Two correct answers master a kata.

### Belts

```
   XP    0 ─────────────────────────────────────────────► 820

         ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░
        WHITE ·················································· BLACK
```

Other things on the page: a **streak** counter, a **5-week heatmap**, an **idiom deck**, and a **timer** with a "pro pace" target to beat.

### What the 40 katas cover (in curriculum order)

```
   pointers (C1, C2) ─► bitwise ─► structs / const / static
                                        │
                                        ▼
        macros / function pointers ─► STM32 & embedded:
                                       volatile, BSRR, RCC, polling
                                        │
                                        ▼
                                  real-code idioms
```

---

## 2. Advanced Dojo — the deep end

Built on the [learn-c.org](https://www.learn-c.org) topic list. Three tracks, 42 topics.

```
  ADVANCED (the main path - go in order)          BASICS (brush-up, any order)
  ───────────────────────────────────────         ────────────────────────────
   1  Pointers                                      Variables and Types
   2  Structures                                    Arrays
   3  Function arguments by reference               Multidimensional Arrays
   4  Dynamic allocation                            Conditions
   5  Arrays and Pointers                           Strings
   6  Recursion                                     For loops
   7  Linked lists                                  While loops
   8  Binary trees                                  Functions
   9  Unions                                        Static
  10  Pointer arithmetic
  11  Function pointers
  12  Bitmasks
  13  File I/O
```

### The loop inside every topic

```
   ┌────────┐   ┌────────┐   ┌──────────┐   ┌───────────┐   ┌───────────────┐
   │  QUIZ  │──►│ LESSON │──►│ CODING   │──►│ PROBLEMS  │──►│ LESSON →      │
   │ 7 Qs   │   │ prose, │   │ TASK     │   │ 3 LeetCode│   │ LEETCODE      │
   │ pass   │   │ tables,│   │ compile  │   │ style:    │   │ pattern map + │
   │ at 5/7 │   │ diagrams   │ with gcc │   │ Easy,     │   │ 3 timed       │
   │        │   │        │   │          │   │ Med, Hard │   │ write-from-   │
   └────────┘   └────────┘   └──────────┘   └───────────┘   │ blank drills  │
                                                            └───────────────┘
```

- **Quiz.** 7 questions. 5 correct passes the topic. You can retry the same quiz, or ask for a new one that targets your last misses.
- **Lesson.** Written for people who already see C as "just syntax" and want the machine model underneath. It uses tables and diagrams, and states units explicitly (`sizeof` is bytes, bits = bytes × 8).
- **Coding task.** You write real C on your own PC and build it with `gcc -std=c11 -Wall -Wextra -pedantic`. It should compile with no warnings.
- **Problems.** Three per topic. Each one has its test cases already inside `main()`. You solve it when it prints `Passed N/N tests`.
- **Lesson → LeetCode.** A map from the concept to the interview pattern it shows up in, plus three timed drills where you write the function from a blank file.

### XP

```
  Quiz    first try right  10     Problem   Easy    15
          retake right      3               Medium  25
          fresh question    5               Hard    40
  Lesson  read it          20     Drill     first   10
  Task    done             50               rep      2
                                            on pace +5
```

---

## Levels and the AI path

**Basics** has 5 levels and **Advanced** has 5, each training one skill. The **AI Path** tab is for after those: machine learning written in C. 

The goal: start having never seen C, finish Basics and Advanced, then write your own GPT.

| Level | What you build | |
|---|---|---|
| 1. Numbers | fast matrix multiply | ready |
| 2. Neurons | a network that reads digits | ready |
| 3. Backpropagation | a network with hidden layers | ready |
| 4. Autograd | a small engine that finds its own gradients | ready |
| 5. Training well | batches, loss curves, real handwritten digits | ready |
| 6. Words as numbers | a tokenizer and embeddings | ready |
| 7. Next letter | a model that writes letter by letter | ready |
| 8. Attention | letting letters look at each other | ready |
| 9. Transformer | the full block | ready |
| 10. Your GPT | a tiny GPT trained on your own text | ready |
| 11. Speed | threads and SIMD kernels | ready |
| 12. GPU and GPT-2 | GPU kernels and loading GPT-2 | ready |

## Using an AI agent?

If your agent can open this repo, point it at [AGENTS.md](AGENTS.md). Otherwise paste this to it first, then say which step you are on:

```text
You are my C tutor. I am learning, so do not solve things for me.
- Explain with an everyday picture first, in short simple sentences.
- Before we run code, ask me to guess the output.
- Give one hint at a time. Show a full solution only if I ask after trying.
- Let me type the code. Compile with: gcc -std=c11 -Wall -Wextra
- When I solve it, ask me to explain it back to you.
```

---

## Two ways in

Opening `index.html` asks where you are starting from. You can switch at any time.

| | I am new to C | I know some C |
|---|---|---|
| Tabs | Practice, Lessons, Projects (6 gentle builds), Library | Basics, Advanced, Daily Tasks, Projects, AI Path, Library |
| Exercises | 45 short ones checked in the page: guess, fill the gap, order the lines, find the bug | courses you compile with gcc |
| First Steps level | included | skipped |

---

## Projects

Eight ranked builds, from a word counter to a chat server and a final project of your own. Each has four stages and no solution.

---

## Further reading

Each lesson and project links to free material, and the Library tab lists it all.

---

## Running it

Everything is static HTML and JavaScript. Start at `index.html`: one **C Dojo** page with three tabs. **Basics** and **Advanced** are the two tracks of the topic courses, and **Daily Tasks** is the five-katas-a-day habit. Daily and the courses keep separate XP and streaks.

```bash
git clone <this repo> && cd C-Dojo

# simplest: open the front page (tabs: Basics | Advanced | Daily Tasks)
xdg-open index.html

# if your browser blocks local scripts, serve the folder instead
python3 -m http.server 8000
# then visit  http://localhost:8000/   (the individual pages also work on their own:
#            /daily-dojo/  and  /advanced-dojo/)
```

The coding tasks and problems need **gcc** on your own machine. Some AI Path programs also need `-lm` (maths) or `-pthread` (threads). The page does not compile anything for you.

### Where your progress lives

```
   Browser ──► localStorage      your XP, streak, belts and quiz history, per browser
```

These pages started life as claude.ai artifacts, where progress was also synced to a database. Outside claude.ai that sync is off and the page falls back to `localStorage`.
**Clearing site data erases your progress**, and it does not move between browsers or machines.
The "new quiz" button, which asked Claude to write fresh questions, is also unavailable outside claude.ai. The built-in questions all work.

---

## Repo layout

```
C-Dojo/
├── README.md
├── LICENSE
├── index.html                front page: Basics / Advanced / Daily Tasks tabs
├── daily-dojo/
│   └── index.html            one file: engine + all 40 katas
└── advanced-dojo/
    ├── index.html            engine + curriculum (the topic list lives here)
    ├── sections/<topic>.js   quiz, lesson and coding task      (42 files)
    ├── problems/<topic>.js   LeetCode-style problems + tests   (42 files)
    └── drills/<topic>.js     concept→pattern map + timed drills (42 files)
```

Each topic has the same three files, so the page loads them by name.

## Adding a topic to the Advanced Dojo

```
   1. write sections/<id>.js   ──►  Dojo.section({ id, title, quiz[7], lesson[], task })
   2. write problems/<id>.js   ──►  Dojo.problems(id, [ ...3 problems... ])
   3. write drills/<id>.js     ──►  Dojo.drills(id, { intro, map, drills[3] })
   4. add  ["<id>", "Title"]   to CURRICULUM in index.html
```

Rules that keep it consistent: a quiz has 7 questions with 4 options each, and every question has an answer index and a `why`. Problem titles must be unique across the whole dojo. Code goes in `String.raw` and prose uses `code` and **bold**.

## Adding katas to the Daily Dojo

Append an entry to the `KATAS` array in `daily-dojo/index.html`. Keep the format: four options, an answer index `a`, an `eye` (the pro's tip) and a `why`.

---

## License

MIT. See [LICENSE](LICENSE).
