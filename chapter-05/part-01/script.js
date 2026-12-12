"use strict";

document.addEventListener("DOMContentLoaded", () => {
  const byId = (id) => document.getElementById(id);
  const escapeHtml = (value) =>
    value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

  /* ------------------------------------------------------------------------
     1. CODE BLOCK WRAPPER + COPY-TO-CLIPBOARD + notes++ SYNTAX HIGHLIGHTING
     ------------------------------------------------------------------------ */
  const cppTokens =
    /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|#[ \t]*[A-Za-z_]\w*|\b(?:consteval|constinit|constexpr|decltype|static_assert|static_cast|reinterpret_cast|const_cast|dynamic_cast|namespace|using|auto|const|volatile|inline|return|if|else|for|while|do|switch|case|default|break|continue|goto|try|catch|struct|class|enum|typename|template|sizeof|alignof|noexcept|true|false|nullptr)\b|\b(?:int|void|bool|char|char8_t|char16_t|char32_t|wchar_t|short|long|signed|unsigned|float|double|size_t|int8_t|uint8_t|int16_t|uint16_t|int32_t|uint32_t|int64_t|uint64_t)\b|\b(?:0[xX][\da-fA-F']+|0[bB][01']+|0[0-7']*|\d[\d']*)(?:\.\d[\d']*)?(?:[eE][+-]?\d+)?[uUlLfF]*|\bstd::[A-Za-z_]\w*(?:::[A-Za-z_]\w*)*|\b[A-Za-z_]\w*(?=\s*\()|[^\s])/g;

  document.querySelectorAll("pre").forEach((pre) => {
    const code = pre.querySelector("code");
    if (code && !code.querySelector(".tok-kw, .tok-type, .tok-num")) {
      code.classList.add("language-cpp");
      const source = code.textContent;
      code.innerHTML = source.replace(cppTokens, (token) => {
        let cls = "";
        if (token.startsWith("//") || token.startsWith("/*")) cls = "tok-com";
        else if (token.startsWith('"') || token.startsWith("'")) cls = "tok-str";
        else if (token.startsWith("#")) cls = "tok-prep";
        else if (/^(?:true|false|nullptr)$/.test(token)) cls = "tok-num";
        else if (
          /^(?:int|void|bool|char8?_t|char16_t|char32_t|wchar_t|short|long|signed|unsigned|float|double|size_t|u?int(?:8|16|32|64)_t)$/.test(
            token
          )
        )
          cls = "tok-type";
        else if (
          /^(?:consteval|constinit|constexpr|decltype|static_assert|static_cast|reinterpret_cast|const_cast|dynamic_cast|namespace|using|auto|const|volatile|inline|return|if|else|for|while|do|switch|case|default|break|continue|goto|try|catch|struct|class|enum|typename|template|sizeof|alignof|noexcept)$/.test(
            token
          )
        )
          cls = "tok-kw";
        else if (token.startsWith("std::")) cls = "tok-fn";
        else if (/^(?:0[xX]|0[bB]|0[0-7]|\d)/.test(token)) cls = "tok-num";
        else if (/^[A-Za-z_]\w*$/.test(token)) cls = "tok-fn";
        else if ("{}()[];,.<>+=*/%&|!?:~^-".includes(token)) cls = "syntax-operator";
        return cls ? `<span class="${cls}">${escapeHtml(token)}</span>` : escapeHtml(token);
      });
    }

    if (!pre.closest(".code-block-wrapper") && !pre.closest(".error-card")) {
      const wrapper = document.createElement("div");
      wrapper.className = "code-block-wrapper";
      const header = document.createElement("div");
      header.className = "code-block-header";
      const label = pre.getAttribute("data-filename") || "modern_cpp.cpp";
      header.innerHTML = `
        <div class="code-window-dots">
          <span class="dot dot-red"></span>
          <span class="dot dot-amber"></span>
          <span class="dot dot-green"></span>
          <span class="code-filename">${escapeHtml(label)}</span>
        </div>
        <button type="button" class="copy-btn">Copy</button>
      `;
      pre.parentNode.insertBefore(wrapper, pre);
      wrapper.appendChild(header);
      wrapper.appendChild(pre);
    }
  });

  document.querySelectorAll(".copy-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const wrapper = btn.closest(".code-block-wrapper");
      const codeEl = wrapper ? wrapper.querySelector("code") : null;
      if (!codeEl) return;

      const text = codeEl.innerText;
      const onSuccess = () => {
        const orig = btn.textContent;
        btn.textContent = "Copied!";
        btn.classList.add("copied");
        setTimeout(() => {
          btn.textContent = orig;
          btn.classList.remove("copied");
        }, 1600);
      };

      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(onSuccess).catch(fallbackCopy);
      } else {
        fallbackCopy();
      }

      function fallbackCopy() {
        const textarea = document.createElement("textarea");
        textarea.value = text;
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        try {
          document.execCommand("copy");
          onSuccess();
        } catch (_) {
          btn.textContent = "Failed";
        } finally {
          document.body.removeChild(textarea);
        }
      }
    });
  });

  /* ------------------------------------------------------------------------
     2. READING PROGRESS, SIDEBAR TOGGLE & BACK TO TOP
     ------------------------------------------------------------------------ */
  const readingProgress = byId("readingProgress");
  const sidebarProgress = byId("sidebarProgress");
  const heroProgressBar = byId("heroProgressBar");
  const progressText = byId("progressText");
  const heroProgressText = byId("heroProgressText");

  function updateReadingProgress() {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const progress =
      maxScroll > 0 ? Math.min(100, Math.max(0, (window.scrollY / maxScroll) * 100)) : 0;
    [readingProgress, sidebarProgress, heroProgressBar].forEach((el) => {
      if (el) el.style.width = `${progress}%`;
    });
    const label = `Reading progress: ${Math.round(progress)}%`;
    if (progressText) progressText.textContent = label;
    if (heroProgressText) heroProgressText.textContent = label;
  }
  window.addEventListener("scroll", updateReadingProgress, { passive: true });
  window.addEventListener("resize", updateReadingProgress);
  updateReadingProgress();

  const pageLayout = document.querySelector(".page-layout");
  const sidebar = byId("sidebar") || document.querySelector(".sidebar");
  let menuToggle = byId("menuToggle");
  if (!menuToggle && pageLayout && sidebar) {
    if (!sidebar.id) sidebar.id = "sidebar";
    menuToggle = document.createElement("button");
    menuToggle.id = "menuToggle";
    menuToggle.className = "menu-toggle";
    menuToggle.type = "button";
    menuToggle.setAttribute("aria-label", "Toggle navigation");
    pageLayout.parentNode.insertBefore(menuToggle, pageLayout);
  }

  const narrowView = window.matchMedia("(max-width: 850px)");
  function syncContentsToggle() {
    if (!pageLayout || !sidebar || !menuToggle) return;
    if (narrowView.matches) {
      pageLayout.classList.remove("sidebar-hidden");
      const open = sidebar.classList.contains("open");
      menuToggle.setAttribute("aria-expanded", String(open));
      menuToggle.textContent = open ? "✕ Close contents" : "☰ Contents";
    } else {
      sidebar.classList.remove("open");
      const open = !pageLayout.classList.contains("sidebar-hidden");
      menuToggle.setAttribute("aria-expanded", String(open));
      menuToggle.textContent = open ? "☰ Hide contents" : "☰ Show contents";
    }
  }
  if (menuToggle && sidebar && pageLayout) {
    menuToggle.type = "button";
    menuToggle.setAttribute("aria-controls", sidebar.id || "sidebar");
    menuToggle.addEventListener("click", () => {
      const opening = narrowView.matches
        ? !sidebar.classList.contains("open")
        : pageLayout.classList.contains("sidebar-hidden");
      if (narrowView.matches) sidebar.classList.toggle("open", opening);
      else pageLayout.classList.toggle("sidebar-hidden", !opening);
      syncContentsToggle();
      if (opening) {
        requestAnimationFrame(() =>
          sidebar.scrollIntoView({ behavior: "smooth", block: "start" })
        );
      }
    });
    window.addEventListener("resize", syncContentsToggle);
    if (narrowView.addEventListener) narrowView.addEventListener("change", syncContentsToggle);
    else narrowView.addListener(syncContentsToggle);
    syncContentsToggle();
  }

  /* ------------------------------------------------------------------------
     3. SIDEBAR CONCEPT SEARCH FILTER (notes++) + ACTIVE TOC TRACKING
     ------------------------------------------------------------------------ */
  const chapterNav = byId("chapterNav");
  if (sidebar && chapterNav && !byId("concept-search")) {
    const searchWrap = document.createElement("div");
    searchWrap.className = "sidebar-search no-print";
    searchWrap.innerHTML = `
      <svg class="sidebar-search-icon" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-4.35-4.35M17 11A6 6 0 115 11a6 6 0 0112 0z" />
      </svg>
      <input id="concept-search" type="text" placeholder="Filter concepts (e.g. switch, constexpr, break)..." aria-label="Filter concepts and sections" />
      <button id="clear-search-btn" type="button" class="sidebar-search-clear hidden" title="Clear search">✕</button>
    `;
    const statusEl = document.createElement("div");
    statusEl.id = "search-status";
    statusEl.className = "search-status hidden";
    sidebar.insertBefore(searchWrap, chapterNav);
    sidebar.insertBefore(statusEl, chapterNav);
  }

  const searchInput = byId("concept-search");
  const clearBtn = byId("clear-search-btn");
  const searchStatus = byId("search-status");
  const contentSections = [...document.querySelectorAll(".main-content > .content-section")];

  if (searchInput && clearBtn && searchStatus && contentSections.length > 0) {
    searchInput.addEventListener("input", () => {
      const q = searchInput.value.trim().toLowerCase();
      clearBtn.classList.toggle("hidden", q.length === 0);

      if (!q) {
        contentSections.forEach((sec) => sec.classList.remove("hidden"));
        searchStatus.classList.add("hidden");
        return;
      }

      let matched = 0;
      contentSections.forEach((sec) => {
        const hit = sec.innerText.toLowerCase().includes(q);
        sec.classList.toggle("hidden", !hit);
        if (hit) matched++;
      });

      searchStatus.classList.remove("hidden");
      searchStatus.textContent =
        matched > 0
          ? `Showing ${matched} matching section${matched > 1 ? "s" : ""}`
          : `No sections matched "${q}"`;
    });

    clearBtn.addEventListener("click", () => {
      searchInput.value = "";
      searchInput.dispatchEvent(new Event("input"));
      searchInput.focus();
    });
  }

  const navigationLinks = [...document.querySelectorAll("#chapterNav a[href^='#']")];
  const sections = navigationLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  if ("IntersectionObserver" in window && sections.length > 0) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries
          .filter((entry) => entry.isIntersecting)
          .forEach((entry) => {
            navigationLinks.forEach((link) =>
              link.classList.toggle("active", link.hash === `#${entry.target.id}`)
            );
          });
      },
      { rootMargin: "-18% 0px -65% 0px", threshold: 0 }
    );
    sections.forEach((section) => observer.observe(section));
  }

  navigationLinks.forEach((link) =>
    link.addEventListener("click", (event) => {
      const target = document.querySelector(link.hash);
      if (!target) return;
      event.preventDefault();
      history.replaceState(null, "", link.hash);
      if (narrowView.matches && sidebar) {
        sidebar.classList.remove("open");
        syncContentsToggle();
      }
      requestAnimationFrame(() =>
        target.scrollIntoView({ behavior: "smooth", block: "start" })
      );
    })
  );

  /* ------------------------------------------------------------------------
     4. THEME TOGGLE, PRINT & BACK TO TOP
     ------------------------------------------------------------------------ */
  const themeToggle = byId("themeToggle");
  let savedTheme = null;
  try {
    savedTheme = localStorage.getItem("cpp-notes-theme");
  } catch (_) {}
  if (savedTheme === "light") document.documentElement.dataset.theme = "light";

  function updateThemeButton() {
    if (themeToggle) {
      themeToggle.textContent =
        document.documentElement.dataset.theme === "light" ? "☾ Dark" : "☀ Light";
    }
  }
  updateThemeButton();
  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const light = document.documentElement.dataset.theme !== "light";
      if (light) document.documentElement.dataset.theme = "light";
      else delete document.documentElement.dataset.theme;
      try {
        localStorage.setItem("cpp-notes-theme", light ? "light" : "dark");
      } catch (_) {}
      updateThemeButton();
    });
  }

  const printButton = byId("printButton");
  if (printButton) printButton.addEventListener("click", () => window.print());

  const backToTop = byId("backToTop");
  function updateBackToTop() {
    if (backToTop) backToTop.classList.toggle("visible", window.scrollY > 500);
  }
  window.addEventListener("scroll", updateBackToTop, { passive: true });
  updateBackToTop();
  if (backToTop) {
    backToTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
  }

  /* ------------------------------------------------------------------------
     5. INTERACTIVE LAB 1: LOOP & ENTRY/EXIT CONDITION TRACE SIMULATOR
     ------------------------------------------------------------------------ */
  const loopBtns = document.querySelectorAll(".loop-preset-btn");
  const loopStartInput = byId("loop-start");
  const loopLimitInput = byId("loop-limit");
  const loopTraceOutput = byId("loop-trace-output");
  const loopSummary = byId("loop-summary");
  let activeLoopMode = "for";

  function simulateLoop() {
    if (!loopStartInput || !loopLimitInput || !loopTraceOutput || !loopSummary) return;
    const start = Number(loopStartInput.value) || 0;
    const limit = Number(loopLimitInput.value) || 0;
    const steps = [];
    let count = 0;

    if (activeLoopMode === "for") {
      for (let i = start; i < limit && count < 12; i++) {
        steps.push(`Iter ${count + 1}: i=${i} (${i} < ${limit} is true) -> body runs -> ++i`);
        count++;
      }
      if (count === 0) {
        steps.push(`Check: ${start} < ${limit} is false -> 0 iterations executed.`);
      } else if (count < 12) {
        steps.push(`Exit: i=${start + count} < ${limit} is false -> loop ends.`);
      } else {
        steps.push(`... (display capped at 12 iterations)`);
      }
      loopSummary.textContent = `Entry-controlled for loop: ran ${count} iteration(s). Loop variable i is scoped strictly inside the for statement.`;
    } else if (activeLoopMode === "while") {
      let i = start;
      while (i < limit && count < 12) {
        steps.push(`Iter ${count + 1}: i=${i} (${i} < ${limit} is true) -> body runs -> i=${i + 1}`);
        i++;
        count++;
      }
      if (count === 0) {
        steps.push(`Pre-check: ${start} < ${limit} is false -> body skipped (0 executions).`);
      } else if (count < 12) {
        steps.push(`Exit: i=${i} < ${limit} is false -> loop terminates.`);
      }
      loopSummary.textContent = `Entry-controlled while loop: ran ${count} iteration(s). Best for sentinel or unknown-count loops.`;
    } else if (activeLoopMode === "do-while") {
      let i = start;
      do {
        steps.push(`Iter ${count + 1}: body runs FIRST with i=${i} -> ++i=${i + 1} -> check (${i + 1} < ${limit})`);
        i++;
        count++;
      } while (i < limit && count < 12);
      loopSummary.textContent = `Exit-controlled do-while loop: guaranteed at least 1 execution even when ${start} >= ${limit}! Ran ${count} iteration(s).`;
    } else if (activeLoopMode === "continue-break") {
      for (let i = start; i < limit && steps.length < 14; i++) {
        if (i % 2 === 0) {
          steps.push(`i=${i}: even -> continue (skips print, jumps to ++i)`);
          continue;
        }
        if (i >= start + 7) {
          steps.push(`i=${i}: >= ${start + 7} -> break (exits innermost loop immediately)`);
          break;
        }
        steps.push(`i=${i}: odd -> prints ${i}`);
        count++;
      }
      loopSummary.textContent = `Demonstrates continue (skips rest of iteration, runs update) and break (terminates loop immediately).`;
    }

    loopTraceOutput.textContent = steps.join("\n");
  }

  loopBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      loopBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeLoopMode = btn.dataset.loop;
      simulateLoop();
    });
  });

  [loopStartInput, loopLimitInput].forEach((el) => {
    if (el) el.addEventListener("input", simulateLoop);
  });
  simulateLoop();

  /* ------------------------------------------------------------------------
     6. INTERACTIVE LAB 2: COMPILE-TIME VS RUNTIME BRANCHING EXPLORER
     ------------------------------------------------------------------------ */
  const branchBtns = document.querySelectorAll(".branch-preset-btn");
  const branchCode = byId("branch-code");
  const branchNotes = byId("branch-notes");

  const branchCatalog = {
    if_init: {
      code: `if (auto x{computeValue()}; x > 0) {\n    std::cout << "Positive: " << x << '\\n';\n} else {\n    std::cout << "Non-positive: " << x << '\\n';\n}\n// x is out of scope here!`,
      note: "C++17 if-with-initializer scopes `x` strictly to the if and else branches, preventing name leakage into the enclosing block."
    },
    if_constexpr: {
      code: `template <typename T>\nvoid inspect(T val) {\n    if constexpr (std::is_integral_v<T>) {\n        std::cout << (val & 1); // Discarded when T is double!\n    } else {\n        std::cout << val;\n    }\n}`,
      note: "C++17 `if constexpr` evaluates the condition at compile time and discards the untaken branch—so `val & 1` doesn't even fail compilation when `T` is `double`."
    },
    if_consteval: {
      code: `constexpr int fastCompute(int n) {\n    if consteval {\n        return n * n; // Compile-time path\n    } else {\n        return n * n; // Runtime path (can call runtime helpers)\n    }\n}`,
      note: "C++23 `if consteval` detects whether the current call is executing in a constant-evaluated context at compile time vs. at runtime."
    },
    switch_fallthrough: {
      code: `switch (grade) {\n    case 'A':\n    case 'B':\n        std::cout << "Strong pass\\n";\n        break;\n    case 'C':\n        std::cout << "Warning: borderline\\n";\n        [[fallthrough]]; // Intentional!\n    default:\n        std::cout << "Review required\\n";\n        break;\n}`,
      note: "Stacked empty cases (`'A'`/`'B'`) share code cleanly. Non-empty fallthrough should be annotated with C++17 `[[fallthrough]];` to document intent and silence `-Wimplicit-fallthrough`."
    }
  };

  function showBranchPreset(key) {
    const item = branchCatalog[key];
    if (!item || !branchCode || !branchNotes) return;
    branchCode.textContent = item.code;
    branchNotes.textContent = item.note;
    branchBtns.forEach((b) => b.classList.toggle("active", b.dataset.branch === key));
  }

  branchBtns.forEach((btn) => {
    btn.addEventListener("click", () => showBranchPreset(btn.dataset.branch));
  });
  showBranchPreset("if_init");

  /* ------------------------------------------------------------------------
     7. COLLAPSIBLE PITFALL ACCORDION CARDS
     ------------------------------------------------------------------------ */
  document.querySelectorAll(".accordion-trigger").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const card = trigger.closest(".accordion-card");
      const content = card.querySelector(".accordion-content");
      const icon = trigger.querySelector(".accordion-icon");
      const isHidden = content.classList.contains("hidden");
      content.classList.toggle("hidden", !isHidden);
      icon.textContent = isHidden ? "−" : "+";
    });
  });

  byId("expand-all-btn")?.addEventListener("click", () => {
    document.querySelectorAll(".accordion-card").forEach((card) => {
      card.querySelector(".accordion-content").classList.remove("hidden");
      card.querySelector(".accordion-icon").textContent = "−";
    });
  });

  byId("collapse-all-btn")?.addEventListener("click", () => {
    document.querySelectorAll(".accordion-card").forEach((card) => {
      card.querySelector(".accordion-content").classList.add("hidden");
      card.querySelector(".accordion-icon").textContent = "+";
    });
  });

  /* ------------------------------------------------------------------------
     8. QUIZ EVALUATION (12 QUESTIONS)
     ------------------------------------------------------------------------ */
  const quizForm = byId("quizForm");
  const quizResult = byId("quizResult");
  const answers = {
    q1: "b",
    q2: "c",
    q3: "a",
    q4: "b",
    q5: "c",
    q6: "b",
    q7: "a",
    q8: "b",
    q9: "c",
    q10: "b",
    q11: "a",
    q12: "c"
  };

  if (quizForm && quizResult) {
    quizForm.addEventListener("submit", (event) => {
      event.preventDefault();
      let score = 0;
      let unanswered = 0;
      const total = Object.keys(answers).length;
      Object.entries(answers).forEach(([name, answer]) => {
        const selected = quizForm.querySelector(`input[name="${name}"]:checked`);
        if (!selected) unanswered++;
        else if (selected.value === answer) score++;
      });
      if (unanswered) {
        quizResult.className = "quiz-result error";
        quizResult.textContent = `Please answer all questions. ${unanswered} remaining.`;
        return;
      }
      const percent = Math.round((score / total) * 100);
      quizResult.className = `quiz-result ${score === total ? "success" : "error"}`;
      quizResult.textContent =
        score === total
          ? `Excellent! ${score}/${total} correct (${percent}%).`
          : `You scored ${score}/${total} (${percent}%). Review the chapter and try again.`;
    });
  }
});
