"use strict";

document.addEventListener("DOMContentLoaded", () => {
  const source = document.getElementById("courseSource");
  const documentRoot = document.getElementById("courseDocument");
  const nav = document.getElementById("chapterNav");
  const lessonBase = "chapter-01/part-01/index.html";
  const standardsBase = "chapter-01/part-02/index.html";
  const ioBase = "chapter-02/part-01/index.html";
  const dataBase = "chapter-03/part-01/index.html";
  const dataTypesBase = "chapter-03/part-02/index.html";
  const typeDeductionBase = "chapter-03/part-03/index.html";
  const cheatSheetBase = "chapter-03/quick-reference/index.html";
  const operatorsBase = "chapter-04/part-01/index.html";
  const controlBase = "chapter-05/part-01/index.html";
  const links = new Map([
    ["Chapter 01 — Introduction to C++", `${lessonBase}#overview`],
    ["1. History and evolution of C++", `${lessonBase}#history`],
    ["2. C++ standards: C++98 through C++23", `${standardsBase}#standards`],
    ["3. Compiler, linker, assembler and build process", `${lessonBase}#pipeline`],
    ["4. GCC toolchain and compiler options", `${lessonBase}#gcc`],
    ["5. Source files, header files and translation units", `${lessonBase}#files`],
    ["6. Structure of a C++ program", `${lessonBase}#program-structure`],
    ["7. main() and program execution", `${lessonBase}#program-structure`],
    ["8. Comments, namespaces and std", `${standardsBase}#comments`],
    ["9. Compilation errors, warnings and diagnostics", `${lessonBase}#errors`],
    ["Chapter 02 — Basic Input and Output", `${ioBase}#overview`],
    ["1. Standard input and output streams", `${ioBase}#model`],
    ["2. std::cout, std::cin, std::cerr, std::clog", `${ioBase}#output`],
    ["3. std::print and std::println (C++23)", `${ioBase}#print`],
    ["4. Formatted output", `${ioBase}#formatting`],
    ["5. std::format (C++20)", `${ioBase}#print`],
    ["6. std::getline", `${ioBase}#lines`],
    ["7. Input buffering", `${ioBase}#buffering`],
    ["8. Stream states and error handling", `${ioBase}#states`],
    ["9. Mixing formatted and line-based input", `${ioBase}#mixing`],
    ["Chapter 03 — Variables, Constants and Data Types", `${dataBase}#overview`],
    ["1. Variables and declarations", `${dataBase}#declarations`],
    ["2. Initialization: copy, direct and brace initialization", `${dataBase}#initialization`],
    ["3. Fundamental data types", `${dataTypesBase}#fundamental`],
    ["4. Integer types and their ranges", `${dataBase}#integers`],
    ["5. Number systems and integer literals", `${dataBase}#number-systems`],
    ["6. Octal numbers (base 8)", `${dataBase}#octal`],
    ["7. Hexadecimal numbers (base 16)", `${dataBase}#hexadecimal`],
    ["8. Floating-point types", `${dataBase}#floating`],
    ["9. Character types", `${dataBase}#characters`],
    ["10. Boolean type", `${dataBase}#boolean`],
    ["11. auto and type deduction", `${typeDeductionBase}#overview`],
    ["12. decltype", `${dataBase}#decltype`],
    ["13. const and constexpr", `${dataBase}#const`],
    ["14. consteval and constinit", `${dataBase}#consteval`],
    ["15. Type aliases and using", `${dataBase}#aliases`],
    ["16. std::numeric_limits", `${dataBase}#limits`],
    ["17. Type sizes, alignment and representation", `${dataBase}#representation`],
    ["Deep Dive: Data Types and Type Properties", `${dataTypesBase}#overview`],
    ["Deep Dive: auto and Type Deduction", `${typeDeductionBase}#overview`],
    ["Quick Revision: Chapter 03 Cheat Sheet", `${cheatSheetBase}#overview`],
    ["Chapter 04 — Operators and Expressions", `${operatorsBase}#overview`],
    ["1. Arithmetic operators", `${operatorsBase}#arithmetic`],
    ["2. Assignment operators", `${operatorsBase}#assignment`],
    ["3. Comparison operators", `${operatorsBase}#comparisons`],
    ["4. Logical operators", `${operatorsBase}#logical`],
    ["5. Bitwise operators", `${operatorsBase}#bitwise`],
    ["6. Shift operators", `${operatorsBase}#shifts`],
    ["7. Increment and decrement", `${operatorsBase}#increment`],
    ["8. Operator precedence and associativity", `${operatorsBase}#expressions`],
    ["9. Implicit and explicit conversions", `${operatorsBase}#conversions`],
    ["10. Integer promotions", `${operatorsBase}#promotions`],
    ["11. Signed and unsigned arithmetic", `${operatorsBase}#signed-unsigned`],
    ["12. Overflow and undefined behavior", `${operatorsBase}#overflow`],
    ["13. Conditional operator", `${operatorsBase}#conditional`],
    ["14. Three-way comparison operator (<=>)", `${operatorsBase}#comparisons`],
    ["Chapter 05 — Control Flow", `${controlBase}#overview`],
    ["1. if, else if, else", `${controlBase}#if-else`],
    ["2. Nested conditions", `${controlBase}#nested`],
    ["3. switch statements", `${controlBase}#switch`],
    ["4. break and continue", `${controlBase}#jumps`],
    ["5. while loops", `${controlBase}#while`],
    ["6. do-while loops", `${controlBase}#do-while`],
    ["7. for loops", `${controlBase}#for`],
    ["8. Range-based for", `${controlBase}#range-for`],
    ["9. Nested loops", `${controlBase}#nested-loops`],
    ["10. Scope and lifetime in control statements", `${controlBase}#scope`],
    ["11. if constexpr", `${controlBase}#if-constexpr`],
    ["12. if and switch with initializer (C++17)", `${controlBase}#init-statements`],
    ["Chapter 17 — Compilation and Program Architecture", `${lessonBase}#toolchain`],
    ["1. Preprocessor directives", `${lessonBase}#pipeline`],
    ["7. Translation units", `${lessonBase}#translation-unit`],
    ["2. Header guards and #pragma once", `${lessonBase}#files`],
    ["3. Declarations and definitions", `${lessonBase}#files`],
    ["4. One Definition Rule", `${lessonBase}#translation-unit`],
    ["10. Build systems and CMake", `${lessonBase}#toolchain`],
    ["11. Modules and module interfaces", `${standardsBase}#cpp20`],
    ["12. Project architecture", `${lessonBase}#program-structure`]
  ]);

  function slug(value) {
    return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  }

  function appendTextLine(parent, text, className = "doc-paragraph") {
    const el = document.createElement("div");
    el.className = className;
    el.textContent = text;
    parent.appendChild(el);
    return el;
  }

  if (source && documentRoot) {
    const rows = source.textContent.split(/\r?\n/);
    let currentChapter = null;
    let chapterNumber = 0;
    const navTargets = [{ text: "Full Preface & Roadmap", href: "#preface-content" }];

    rows.forEach((line, index) => {
      if (!line.trim()) {
        const blank = document.createElement("div");
        blank.className = "doc-spacer";
        blank.setAttribute("aria-hidden", "true");
        documentRoot.appendChild(blank);
        return;
      }

      if (/^Stage [IVX]+ — /.test(line)) {
        currentChapter = null;
        const heading = document.createElement("h3");
        heading.className = "doc-stage";
        heading.textContent = line;
        heading.id = `stage-${slug(line)}`;
        documentRoot.appendChild(heading);
        navTargets.push({ text: line, href: `#${heading.id}` });
        return;
      }

      const mainHeading = /^(\d+)\. (Course architecture|Complete table of contents|How each chapter will be taught|Recommended weekly schedule|GCC C\+\+23 environment)$/.exec(line);
      if (mainHeading) {
        currentChapter = null;
        const heading = document.createElement("h2");
        heading.className = "doc-major";
        heading.textContent = line;
        heading.id = `section-${slug(line)}`;
        documentRoot.appendChild(heading);
        navTargets.push({ text: line, href: `#${heading.id}` });
        return;
      }

      if (/^Chapter \d+ — /.test(line)) {
        currentChapter = document.createElement("section");
        currentChapter.className = "doc-chapter";
        chapterNumber++;
        currentChapter.id = `chapter-${String(chapterNumber).padStart(2, "0")}-${slug(line.replace(/^Chapter \d{2} — /, ""))}`;
        documentRoot.appendChild(currentChapter);
        const heading = document.createElement("h4");
        heading.className = "doc-chapter-title";
        const link = document.createElement("a");
        link.textContent = line;
        link.href = links.get(line) || `#${currentChapter.id}`;
        heading.appendChild(link);
        currentChapter.appendChild(heading);
        navTargets.push({ text: line, href: `#${currentChapter.id}` });
        return;
      }

      if (currentChapter && /^(Deep Dive|Quick Revision): /.test(line)) {
        const courseResource = document.createElement("a");
        const isQuickRevision = line.startsWith("Quick Revision:");
        courseResource.className = isQuickRevision
          ? "doc-topic doc-quick-reference"
          : "doc-topic doc-deep-dive";
        courseResource.textContent = line;
        courseResource.href = links.get(line) || `#${slug(line)}`;
        currentChapter.appendChild(courseResource);
        return;
      }

      if (currentChapter && /^\d+\. /.test(line)) {
        const topic = document.createElement("a");
        topic.className = "doc-topic";
        topic.id = `topic-${index}-${slug(line)}`;
        topic.textContent = line;
        topic.href = links.get(line) || `#${topic.id}`;
        currentChapter.appendChild(topic);
        return;
      }

      if (line.includes("\t")) {
        currentChapter = null;
        const row = document.createElement("div");
        row.className = "doc-table-row";
        line.split("\t").forEach(cellText => {
          const cell = document.createElement("span");
          cell.textContent = cellText;
          row.appendChild(cell);
        });
        documentRoot.appendChild(row);
        return;
      }

      if (/^\d+\. /.test(line)) {
        currentChapter = null;
        appendTextLine(documentRoot, line, "doc-paragraph numbered-line");
        return;
      }

      if (/^[A-Z][^.!?]{0,75}$/.test(line) && !/[.:—]/.test(line)) {
        currentChapter = null;
        appendTextLine(documentRoot, line, "doc-subtitle");
        return;
      }

      currentChapter = null;
      appendTextLine(documentRoot, line, "doc-paragraph");
    });

    if (nav) {
      nav.innerHTML = "";
      navTargets.forEach(item => {
        const link = document.createElement("a");
        link.href = item.href;
        link.textContent = item.text;
        nav.appendChild(link);
      });
    }
    source.remove();
  }

  const progress = document.getElementById("readingProgress");
  const sidebarProgress = document.getElementById("sidebarProgress");
  const progressText = document.getElementById("progressText");
  function updateProgress() {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const value = max > 0 ? Math.min(100, Math.max(0, window.scrollY / max * 100)) : 0;
    if (progress) progress.style.width = `${value}%`;
    if (sidebarProgress) sidebarProgress.style.width = `${value}%`;
    if (progressText) progressText.textContent = `${Math.round(value)}% completed`;
  }
  window.addEventListener("scroll", updateProgress, { passive: true });
  window.addEventListener("resize", updateProgress);
  updateProgress();

  const theme = document.getElementById("themeToggle");
  let saved = null;
  try { saved = localStorage.getItem("cpp-notes-theme"); } catch (_) { /* storage can be disabled */ }
  if (saved === "light") document.documentElement.dataset.theme = "light";
  function setThemeLabel() {
    if (theme) theme.textContent = document.documentElement.dataset.theme === "light" ? "☾ Dark" : "☀ Light";
  }
  setThemeLabel();
  if (theme) theme.addEventListener("click", () => {
    const useLight = document.documentElement.dataset.theme !== "light";
    if (useLight) document.documentElement.dataset.theme = "light";
    else delete document.documentElement.dataset.theme;
    try { localStorage.setItem("cpp-notes-theme", useLight ? "light" : "dark"); } catch (_) { /* page theme remains changed */ }
    setThemeLabel();
  });

  const print = document.getElementById("printButton");
  if (print) print.addEventListener("click", () => window.print());
  const top = document.getElementById("backToTop");
  function updateTop() { if (top) top.classList.toggle("visible", window.scrollY > 500); }
  window.addEventListener("scroll", updateTop, { passive: true });
  updateTop();
  if (top) top.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

  // notes++ Sidebar Concept Search Filter across roadmap chapters
  const sidebar = document.getElementById("sidebar");
  if (sidebar && nav && !document.getElementById("concept-search")) {
    const searchWrap = document.createElement("div");
    searchWrap.className = "sidebar-search no-print";
    searchWrap.innerHTML = `
      <svg class="sidebar-search-icon" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-4.35-4.35M17 11A6 6 0 115 11a6 6 0 0112 0z" />
      </svg>
      <input id="concept-search" type="text" placeholder="Filter chapters & topics..." aria-label="Filter chapters and topics" />
      <button id="clear-search-btn" type="button" class="sidebar-search-clear hidden" title="Clear search">✕</button>
    `;
    const statusEl = document.createElement("div");
    statusEl.id = "search-status";
    statusEl.className = "search-status hidden";
    sidebar.insertBefore(searchWrap, nav);
    sidebar.insertBefore(statusEl, nav);

    const searchInput = document.getElementById("concept-search");
    const clearBtn = document.getElementById("clear-search-btn");
    const chapters = [...document.querySelectorAll(".doc-chapter")];

    searchInput.addEventListener("input", () => {
      const q = searchInput.value.trim().toLowerCase();
      clearBtn.classList.toggle("hidden", q.length === 0);
      if (!q) {
        chapters.forEach((ch) => ch.classList.remove("hidden"));
        statusEl.classList.add("hidden");
        return;
      }
      let matched = 0;
      chapters.forEach((ch) => {
        const hit = ch.innerText.toLowerCase().includes(q);
        ch.classList.toggle("hidden", !hit);
        if (hit) matched++;
      });
      statusEl.classList.remove("hidden");
      statusEl.textContent = matched > 0
        ? `Showing ${matched} matching chapter${matched > 1 ? "s" : ""}`
        : `No chapters matched "${q}"`;
    });

    clearBtn.addEventListener("click", () => {
      searchInput.value = "";
      searchInput.dispatchEvent(new Event("input"));
      searchInput.focus();
    });
  }

  // Active TOC scroll tracking
  const navLinks = [...document.querySelectorAll("#chapterNav a[href^='#']")];
  const targets = navLinks.map((a) => document.querySelector(a.getAttribute("href"))).filter(Boolean);
  if ("IntersectionObserver" in window && targets.length > 0) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.filter((e) => e.isIntersecting).forEach((e) => {
          navLinks.forEach((a) => a.classList.toggle("active", a.hash === `#${e.target.id}`));
        });
      },
      { rootMargin: "-18% 0px -65% 0px", threshold: 0 }
    );
    targets.forEach((t) => observer.observe(t));
  }
});
