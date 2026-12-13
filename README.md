# The Complete Modern C++ Learning Program

An interactive, static **C++23** tutorial, learning notes, and practice website built with vanilla HTML5, CSS3, and JavaScript. Designed for **GCC on Ubuntu**, progressing from foundational language mechanics to advanced systems programming, data structures & algorithms, and real-world projects.

**Live Site:** https://munna-kr.github.io/cpp-notes

---

## Features

- **Structured 8-Part Chapter Flow:** Learning goals, conceptual explanations, compilable C++23 code demonstrations, common pitfalls, tiered exercises, debugging challenges, practical labs, revision cheat sheets, and interactive quizzes.
- **Interactive Labs:**
  - *Chapter 03:* Stack Memory & Initialization Inspector, Fundamental/Fixed-Width Type Matrix, Live Base Converter, Two's Complement Slider, and IEEE 754 Float32 Bit Inspector.
  - *Chapter 04:* 8-Bit Bitwise & Shift Playground, Precedence & Type Conversion Sandbox.
  - *Chapter 05:* Modern C++ Branching Explorer (`if constexpr`, `if consteval`, `if (init; cond)`), Loop Execution & Jump Trace Simulator.
- **`notes++` UI:** Dark/light theme toggle, sticky sidebar with live concept search filter, active TOC scroll tracking, reading progress bar, C++23 syntax highlighting with copy-to-clipboard, and print/PDF support.

---

## Curriculum Status

| Stage | Focus | Implemented Chapters |
| :--- | :--- | :--- |
| **I — C++ Foundations** | Language fundamentals | **Ch 01** (Intro & Standards), **Ch 02** (Basic I/O), **Ch 03** (Variables, Types & Deep Dives), **Ch 04** (Operators & Expressions), **Ch 05** (Control Flow) |
| **II — Core C++** | Memory, functions, OOP & RAII | Ch 06–11 *(Upcoming)* |
| **III — Modern C++ & STL** | STL, exceptions, templates, C++20/23 | Ch 12–16 *(Upcoming)* |
| **IV — Advanced C++** | Build architecture, concurrency, systems | Ch 17–20 *(Upcoming)* |
| **V — Specialization** | DSA, competitive programming, testing & projects | Ch 21–24 *(Upcoming)* |

---

## Project Structure

```text
├── index.html                  # Master syllabus & course roadmap
├── cpp-course-preface.html     # Standalone course preface
├── style.css / script.js       # Root roadmap styling & dynamic syllabus linker
├── chapter-01/                 # Introduction to C++ & Standards (part-01, part-02)
├── chapter-02/                 # Basic Input and Output (part-01)
├── chapter-03/                 # Variables, Constants & Data Types (part-01..03, quick-reference)
├── chapter-04/                 # Operators and Expressions (part-01)
├── chapter-05/                 # Control Flow (part-01)
└── notes/                      # Saved source notes for upcoming chapters
```

---

## Running Locally

No build step or dependencies required. Open `index.html` directly in your browser, or serve it locally:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

---

## GCC C++23 Environment

Default compilation command used throughout the course:

```bash
g++ -std=c++23 -Wall -Wextra -Wpedantic -g main.cpp -o main
```

For debugging and memory-safety exercises:

```bash
g++ -std=c++23 -Wall -Wextra -Wpedantic -g -O0 -fsanitize=address,undefined main.cpp -o main
```
