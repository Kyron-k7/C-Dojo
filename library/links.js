/* One list of outside reading, used by the Library page, the lessons and the projects. */
const SOURCES = {
  beej:    ["Beej's Guide to C", "https://beej.us/guide/bgc/", "A friendly free book. Start here if you are new."],
  modern:  ["Modern C, by Jens Gustedt", "https://inria.hal.science/hal-02383654", "A free, serious book for when the basics feel easy."],
  ref:     ["cppreference: C", "https://en.cppreference.com/w/c", "The place to look up what a function really does."],
  cs50:    ["CS50", "https://cs50.harvard.edu/x/", "A free university course that begins in C."],
  learnc:  ["learn-c.org", "https://www.learn-c.org/", "Short topics you can try in the browser."],
  exer:    ["Exercism: C track", "https://exercism.org/tracks/c", "Practice problems, with feedback from people."],
  godbolt: ["Compiler Explorer", "https://godbolt.org/", "See what your code turns into."],
  make:    ["Makefile Tutorial", "https://makefiletutorial.com/", "Building programs made of several files."],
  gdb:     ["GDB documentation", "https://sourceware.org/gdb/documentation/", "Stop a program and look inside it."],
  ostep:   ["Operating Systems: Three Easy Pieces", "https://pages.cs.wisc.edu/~remzi/OSTEP/", "Memory, processes and threads, explained well."],
  net:     ["Beej's Guide to Network Programming", "https://beej.us/guide/bgnet/", "Sockets, from the first line."],
  shell:   ["Write a shell in C, by Stephen Brennan", "https://brennan.io/2015/01/16/write-a-shell-in-c/", "Read it after your own first try."],
  interp:  ["Crafting Interpreters", "https://craftinginterpreters.com/", "Build a programming language. Part three is in C."],
  byox:    ["Build your own X", "https://github.com/codecrafters-io/build-your-own-x", "Hundreds of project guides for when you finish here."],
  zero:    ["Neural Networks: Zero to Hero", "https://karpathy.ai/zero-to-hero.html", "Video lessons that build a GPT from nothing."],
  blue:    ["3Blue1Brown: neural networks", "https://www.3blue1brown.com/topics/neural-networks", "Pictures that make the maths click."],
  d2l:     ["Dive into Deep Learning", "https://d2l.ai/", "A free book on how networks learn."],
  llama2:  ["llama2.c", "https://github.com/karpathy/llama2.c", "A language model run by one C file."],
  llmc:    ["llm.c", "https://github.com/karpathy/llm.c", "GPT-2 training in C and CUDA."],
  cuda:    ["CUDA C++ Programming Guide", "https://docs.nvidia.com/cuda/cuda-c-programming-guide/index.html", "The official guide to writing for the graphics card."]
};
const SHELVES = [
  ["Start here", ["beej", "cs50", "learnc"]],
  ["Practise", ["exer", "byox"]],
  ["Go deeper", ["modern", "ref", "godbolt", "make", "gdb"]],
  ["Systems and projects", ["ostep", "net", "shell", "interp"]],
  ["AI in C", ["blue", "zero", "d2l", "llama2", "llmc", "cuda"]]
];
/* Which sources go with which course topic. */
const READ = {
  hello: ["beej", "cs50"], errors: ["beej"], inout: ["beej", "ref"], sums: ["beej"], choices: ["beej", "exer"],
  vars: ["beej", "ref"], arrays: ["beej", "exer"], multiarr: ["beej"], cond: ["beej"], strings: ["beej", "ref"],
  forloops: ["beej"], whileloops: ["beej"], functions: ["beej", "exer"], static: ["modern", "ref"],
  structenum: ["beej", "modern"], multifile: ["make", "modern"], debugging: ["gdb", "godbolt"],
  numbers: ["blue", "godbolt"], neurons: ["blue", "d2l"], backprop: ["blue", "zero"], autograd: ["zero"], training: ["d2l", "zero"],
  words: ["zero"], nextletter: ["zero", "d2l"], attention: ["blue", "d2l"], transformer: ["zero", "llama2"],
  gpt: ["zero", "llama2"], speed: ["ostep", "godbolt"], gpu: ["cuda", "llmc"]
};
const READ_DEFAULT = ["modern", "ref"];
const readMore = keys => keys.map(k => `<a href="${SOURCES[k][1]}" target="_blank" rel="noopener">${SOURCES[k][0]}</a>`).join(" · ");